#!/usr/bin/env python3
"""Prototype/reference crawler for porashona.bd chapters.

Discovers every file a chapter needs (lesson pages, chapter assets, shared
assets, English voice clips) and reports sizes, missing files and external
URLs. Used during development to design the in-app Kotlin crawler and to
generate test fixtures. Not shipped in the APK.

Usage:
  probe.py <chapter-key> [<chapter-key> ...]
      chapter key: class-6/math/section-1/swabhabik-shongkhya-o-bhognangsho
      or class-6/math        (every ready chapter of the book)
  probe.py --covers          HEAD every cover in catalog.json
"""
import collections
import glob
import concurrent.futures
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36"}
SITE = "https://porashona.bd"
CDN = "https://cdn.porashona.bd"
OFFLINE_HOSTS = ("porashona.bd", "cdn.porashona.bd", "www.porashona.bd")

IMPORT_RE = re.compile(r"""(?:from\s*|import\s*\(\s*|import\s+)['"]([^'"]+)['"]""")
STR_ASSET_RE = re.compile(
    r"""['"`]([^'"`\s<>]+\.(?:mp3|m4a|ogg|wav|webm|mp4|png|jpe?g|webp|gif|svg|woff2?|json|glb|gltf|css|js|vtt))(?:\?[^'"`]*)?['"`]"""
)
ATTR_RE = re.compile(r"""(?:src|href|poster|data-src)=["']([^"']+)["']""")
URL_CSS = re.compile(r"""url\(\s*['"]?([^'")]+)['"]?\s*\)""")
CSS_IMPORT = re.compile(r"""@import\s+(?:url\()?['"]?([^'")\s;]+)""")
ASCII_MEDIA = re.compile(r"""['"]([A-Za-z0-9_][A-Za-z0-9_.-]*\.(?:m4a|mp3|ogg|wav))['"]""")
# scripts the offline reader never needs (analytics, PWA, website search, report button)
CHROME_SCRIPTS = re.compile(
    r"""<script\b[^>]*(?:googletagmanager\.com|/shared/js/search\.js|/shared/js/pwa\.js|/shared/js/site-header\.js|/shared/js/webmcp\.js|/account/[a-z-]+\.js)[^>]*>\s*</script>\s*?""",
    re.S,
)
GTM_INLINE = re.compile(r"""<script>\s*window\.dataLayer\s*=.*?</script>\s*""", re.S)
PRELOAD_HOSTS = (
    "/shared/js/search.js",
    "/shared/js/pwa.js",
    "/shared/js/site-header.js",
    "/shared/js/webmcp.js",
)

MEDIA_EXT = (".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".woff", ".woff2", ".mp3", ".m4a", ".ogg", ".wav", ".mp4", ".webm", ".glb", ".gltf")


def get(url, timeout=25, method="GET"):
    req = urllib.request.Request(url, headers=UA, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            data = r.read() if method == "GET" else b""
            return r.status, data, r.url, {k.lower(): v for k, v in r.headers.items()}
    except urllib.error.HTTPError as e:
        return e.code, b"", e.url, {k.lower(): v for k, v in (e.headers or {}).items()}
    except Exception:
        return 0, b"", url, {}


def fetch_path(path, prefer=None, timeout=25):
    """Fetch a site path (leading '/') trying the preferred host first."""
    order = []
    if prefer:
        order.append(prefer)
    order += [SITE, CDN]
    last = (0, b"", "", {})
    for host in order:
        if host in order[: order.index(host) if host in order else 0]:
            continue
        status, data, final, headers = get(host + path, timeout=timeout)
        last = (status, data, final, headers)
        if status == 200:
            return status, data, final, headers, host
    return last + (order[0] if order else SITE,)


def is_vocational(catalog, cls, book_slug):
    for c in catalog["classes"]:
        if c["n"] == cls:
            for b in c["books"]:
                if b["slug"] == book_slug:
                    return b.get("track") == "vocational"
    return False


def fetch_json(url):
    status, data, _final, _h = get(url)
    if status != 200:
        raise SystemExit(f"cannot fetch {url}: {status}")
    return json.loads(data.decode("utf-8"))


def crawl_chapter(catalog, parts, key, out_dir=None, max_files=6000, budget=240):
    m = re.match(r"class-(\d+)/([^/]+)/section-(\d+)/([^/]+)$", key)
    if not m:
        raise ValueError(f"bad chapter key: {key}")
    cls = int(m.group(1))
    book_slug = m.group(2)
    section = int(m.group(3))
    chap_slug = m.group(4)
    chapdir = f"/book/class-{cls}/{book_slug}/section-{section}/{chap_slug}"
    plist = parts.get(key, [])
    voc = is_vocational(catalog, cls, book_slug)
    t0 = time.time()

    seen = {}  # path -> dict(status,size,ctype,host,etag,lm)
    queue = [(chapdir + "/lesson/" + p) for p in plist]
    queue += [
        chapdir + "/assets/main.js",
        chapdir + "/assets/style.css",
        "/shared/css/base.css",
        "/shared/js/lesson-kit.js",
        "/shared/icons/icons.svg",
        "/shared/icons/favicon.svg",
        "/shared/js/pwa.js",
        "/shared/js/search.js",
        "/shared/js/site-header.js",
        "/sw.js",
    ]
    missing = collections.Counter()
    external = collections.Counter()
    rewritten_cdn = collections.Counter()
    kept = {}  # path -> bytes (only when out_dir)

    def host_pref(path):
        if path.endswith(".m4a") or path.endswith(".mp3"):
            return CDN
        return CDN if voc else SITE

    def enqueue_from(path, ctype, data):
        new = []
        low = path.lower()
        text = None
        try:
            text = data.decode("utf-8", "replace")
        except Exception:
            return new
        refs = set()
        if low.endswith(".js") or "javascript" in ctype:
            for mm in IMPORT_RE.finditer(text):
                refs.add(mm.group(1))
            for mm in STR_ASSET_RE.finditer(text):
                v = mm.group(1)
                if "/" not in v and low.endswith("voice.js") and v.endswith((".m4a", ".mp3", ".ogg", ".wav")):
                    refs.add("./voice/" + v)  # voice clips sit in assets/voice/
                else:
                    refs.add(v)
            if low.endswith("voice.js"):
                for mm in ASCII_MEDIA.finditer(text):
                    refs.add("./voice/" + mm.group(1))
        if "text/html" in ctype:
            for mm in ATTR_RE.finditer(text):
                refs.add(mm.group(1))
        if low.endswith(".css") or "text/css" in ctype:
            for mm in URL_CSS.finditer(text):
                refs.add(mm.group(1))
            for mm in CSS_IMPORT.finditer(text):
                refs.add(mm.group(1))
        base = path if path.endswith("/") else path.rsplit("/", 1)[0] + "/"
        for r in refs:
            r = r.strip()
            if not r or r.startswith(("data:", "mailto:", "javascript:", "#", "//", "blob:")):
                continue
            if r.startswith("http"):
                host = urllib.parse.urlparse(r).netloc
                if host not in OFFLINE_HOSTS:
                    external[host] += 1
                    continue
                np = urllib.parse.urlparse(r).path or "/"
            elif r.startswith("/"):
                np = urllib.parse.urlparse(r).path
            else:
                np = urllib.parse.urlparse(urllib.parse.urljoin("https://x" + base, r)).path
            if not np.startswith("/") or np.endswith("/"):
                continue
            if np.startswith("/book/") and "/lesson/" in np and not np.startswith(chapdir + "/lesson/"):
                continue  # link to another chapter
            if np in PRELOAD_HOSTS or np.startswith("/account/") or np.startswith("/api/"):
                continue
            if np.endswith("video-prompt.js") or np.endswith("claude-bridge-ui.js"):
                continue
            if np in seen:
                continue
            new.append(np)
        return new

    while queue and len(seen) < max_files and time.time() - t0 < budget:
        batch = queue[:16]
        queue = queue[16:]

        def job(path):
            path = path.split("#")[0]
            if path.startswith("http"):
                host = urllib.parse.urlparse(path).netloc
                if host not in OFFLINE_HOSTS:
                    return path, None
                path = urllib.parse.urlparse(path).path
            if not path.startswith("/"):
                return path, None
            st, data, final, headers, host = fetch_path(path, host_pref(path))
            return path, (st, data, final, headers, host)

        with concurrent.futures.ThreadPoolExecutor(8) as ex:
            for path, res in ex.map(job, batch):
                path = path.split("#")[0]
                if res is None:
                    continue
                if path in seen:
                    continue
                st, data, final, headers, host = res
                ctype = headers.get("content-type", "")
                seen[path] = {
                    "status": st,
                    "size": len(data),
                    "ctype": ctype.split(";")[0],
                    "host": host,
                    "etag": headers.get("etag", ""),
                    "lm": headers.get("last-modified", ""),
                }
                if st != 200:
                    missing[path] += 1
                    continue
                if out_dir and (len(data) <= 1_500_000 or path.endswith("search.json")):
                    kept[path] = data
                if any(path.lower().endswith(x) for x in MEDIA_EXT):
                    continue
                for nxt in enqueue_from(path, ctype, data):
                    if nxt not in seen:
                        queue.append(nxt)

    exts = collections.Counter()
    bytes_by = collections.Counter()
    for p, info in seen.items():
        if info["status"] == 200:
            e = os.path.splitext(p)[1].lower() or info["ctype"] or "noext"
            exts[e] += 1
            bytes_by[e] += info["size"]
    return {
        "chapter": key,
        "vocational": voc,
        "parts": plist,
        "fetched": len(seen),
        "remaining_queue": len(queue),
        "elapsed": round(time.time() - t0, 1),
        "total_bytes": sum(bytes_by.values()),
        "bytes_by_ext": dict(bytes_by.most_common()),
        "exts": dict(exts.most_common()),
        "missing": dict(missing),
        "external": dict(external.most_common(15)),
        "files": {p: {k: seen[p][k] for k in ("status", "size", "ctype", "host", "etag", "lm")} for p in sorted(seen)},
        "kept": kept,
        "queue_sample": queue[:20],
    }


def main():
    raw_args = sys.argv[1:]
    want_covers = "--covers" in raw_args
    want_save_covers = "--save-covers" in raw_args
    want_scan_scenes = "--scan-scenes" in raw_args
    want_scan_all = "--scan-all" in raw_args
    want_save_icons = "--save-icons" in raw_args
    want_gallery = "--gallery" in raw_args
    flags = {"--covers", "--save-covers", "--scan-scenes", "--scan-all", "--save-icons", "--gallery"}
    if raw_args and raw_args[0] == "--mainjs":
        # fetch only assets/main.js (+ sibling assets referenced by static imports) for listed chapter keys
        keys = raw_args[1:]
        out_dir = os.environ.get("PROBE_OUT", "probe-out")
        mdir = os.path.join(out_dir, "mainjs")
        os.makedirs(mdir, exist_ok=True)
        def one(k):
            m = re.match(r"class-(\d+)/([^/]+)/section-(\d+)/([^/]+)$", k)
            cls, book = int(m.group(1)), m.group(2)
            voc = is_vocational(catalog, cls, book)
            h = CDN if voc else SITE
            res = {}
            st, data, final, headers, host = fetch_path(f"/book/{k}/assets/main.js", h)
            res["main"] = (st, len(data))
            if st == 200:
                txt = data.decode("utf-8", "replace")
                head = txt[:1500]
                res["head"] = head
                opens = []
                for mm in re.finditer(r"whenVisible\(\s*\$\(['"]#([a-z0-9_-]+)['"]\)", txt):
                    opens.append(mm.group(1))
                res["whenVisible"] = opens
                res["dynamic"] = re.findall(r"import\((['"])([^'"]+)\1\)", txt)
                res["static"] = re.findall(r"^import\s+(?:[^'\"]+from\s+)?(['\"])([^'\"]+)\1", txt, re.M)
                res["timeout_callbacks"] = len(re.findall(r"import\(['"]\./", txt))
                for name in ("art.js", "draw.js", "geo.js", "scene3d.js", "cell3d.js", "pics.js", "data.js", "voice.js", "scene.js"):
                    if name in txt:
                        idx = txt.find(name)
                        res.setdefault("ctx_" + name, txt[max(0, idx - 120):idx + 60].replace("\n", " "))
            return k, res
        out = {}
        with concurrent.futures.ThreadPoolExecutor(8) as ex:
            for k, r in ex.map(one, keys):
                out[k] = r
        json.dump(out, open(os.path.join(mdir, "main.json"), "w"), ensure_ascii=False, indent=1)
        print("fetched", len(out))
        return
    if raw_args and raw_args[0] == "--page":
        # fetch a single page + its same-origin scripts/css/images into out_dir/page
        path = raw_args[1]
        out_dir = os.environ.get("PROBE_OUT", "probe-out")
        pdir = os.path.join(out_dir, "page")
        os.makedirs(pdir, exist_ok=True)
        st, data, final, headers, host = fetch_path(path)
        print("page", path, st, len(data), headers.get("content-type"))
        if st == 200:
            open(os.path.join(pdir, "index.html"), "wb").write(data)
            text = data.decode("utf-8", "replace")
            refs = set(re.findall(r"""(?:src|href)=["']([^"']+)["']""", text))
            refs |= set(re.findall(r"""(?:from\s*|import\s*\(\s*|import\s+)['"]([^'"]+)['"]""", text))
            refs |= set(re.findall(r"""fetch\(\s*['"]([^'"]+)['"]""", text))
            keep = []
            for r in sorted(refs):
                if r.startswith("#"):
                    continue
                if r.startswith(("http", "//", "data:", "mailto:")):
                    if "/shared/" in r or "porashona" in r:
                        keep.append(urllib.parse.urlparse(r).path)
                    continue
                if r.startswith("/") and not r.endswith("/"):
                    keep.append(r.split("?")[0])
                elif r.startswith(("./", "../")) and not r.endswith("/"):
                    keep.append(urllib.parse.urlparse(urllib.parse.urljoin("https://x" + path.rsplit("/", 1)[0] + "/", r)).path.split("#")[0])
            queue = list(dict.fromkeys(keep))
            seen = set()
            while queue:
                q = queue.pop(0)
                q = q.split("#")[0].split("?")[0]
                if not q.startswith("/") or q == "/" or q.endswith("/") or q in seen or ".." in q or len(seen) > 60:
                    continue
                seen.add(q)
                st2, d2, f2, h2, ho2 = fetch_path(q)
                print(" ", q, st2, len(d2))
                if st2 != 200 or len(d2) > 4_000_000:
                    continue
                rel = q.lstrip("/")
                dst = os.path.join(pdir, rel)
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                open(dst, "wb").write(d2)
                ct = h2.get("content-type", "")
                if q.endswith((".js", ".mjs")) or "javascript" in ct:
                    t2 = d2.decode("utf-8", "replace")
                    for mm in re.finditer(r"""(?:from\s*|import\s*\(\s*|import\s+)['"]([^'"]+)['"]""", t2):
                        v = mm.group(1)
                        if v.startswith(("http", "data:", "blob:")) or v.startswith("#"):
                            continue
                        if v.startswith("/"):
                            queue.append(v.split("?")[0])
                        elif v.startswith("."):
                            base = q.rsplit("/", 1)[0] + "/"
                            queue.append(urllib.parse.urlparse(urllib.parse.urljoin("https://x" + base, v)).path)
                    for mm in re.finditer(r"""fetch\(\s*['"`]([^'"`]+)['"`]""", t2):
                        v = mm.group(1)
                        if v.startswith("/") and "${" not in v:
                            queue.append(v.split("?")[0])
        print("page files:", len(glob.glob(pdir + "/**/*", recursive=True)))
        return
    args = [a for a in raw_args if a not in flags]
    out_dir = os.environ.get("PROBE_OUT", "probe-out")
    os.makedirs(out_dir, exist_ok=True)
    catalog = fetch_json(SITE + "/shared/data/catalog.json")
    parts = fetch_json(SITE + "/shared/data/parts.json")
    if want_save_icons:
        idir = out_dir + "/icons"
        os.makedirs(idir, exist_ok=True)
        for rel in ("shared/icons/pwa/icon-192.png", "shared/icons/pwa/icon-512.png",
                    "shared/icons/pwa/icon-maskable-512.png", "shared/icons/favicon.svg",
                    "shared/icons/pwa/apple-touch-icon.png", "manifest.webmanifest"):
            st, data, final, headers, host = fetch_path("/" + rel)
            if st == 200 and data:
                open(os.path.join(idir, os.path.basename(rel)), "wb").write(data)
                print("icon:", rel, len(data))
            else:
                print("icon MISSING:", rel, st)
        if not args and not want_covers and not want_save_covers and not want_scan_scenes and not want_scan_all and not want_gallery:
            return
    if want_gallery:
        base = "https://porashuna.sgp1.digitaloceanspaces.com/user-submitted-videos/"
        st, data, final, headers, host = get(base + "index.json")
        print("gallery index:", st, len(data))
        g = {}
        if st == 200:
            try:
                j = json.loads(data.decode("utf-8"))
                parts = j.get("parts") or {}
                print("gallery parts listed:", len(parts))
                sample = list(parts.items())[:3]
                print("sample entry:", json.dumps(sample, ensure_ascii=False)[:500])
                g["index_bytes"] = len(data)
                g["parts"] = len(parts)
                g["sample"] = sample
                # fetch one part's videos.json
                if sample:
                    pk = sample[0][0]
                    st2, data2, f2, h2, ho2 = get(base + pk + ".json")
                    print("part json:", st2, len(data2))
                    if st2 == 200:
                        pj = json.loads(data2.decode("utf-8"))
                        g["part_json"] = pj if len(data2) < 4000 else str(pj)[:3000]
                        print(json.dumps(pj, ensure_ascii=False)[:1200])
            except Exception as e:
                print("gallery parse error:", e)
            json.dump(g, open(out_dir + "/gallery.json", "w"), ensure_ascii=False, indent=1)
        if not args and not want_covers and not want_save_covers and not want_scan_scenes and not want_scan_all:
            return
    if want_scan_all:
        keys = list(parts.keys())
        FN_RE = re.compile(r"fonts\.googleapis\.com/css2?\?([^'\")]+)")
        EXT_RE = re.compile(r"""https?://[^\s'\"`)]+""")
        IMP_RE = re.compile(r"""(?:from\s*|import\s*\(\s*|import\s+)['\"]([^'\"]+)['\"]""")
        def scan_one(k):
            m = re.match(r"class-(\d+)/([^/]+)/section-(\d+)/([^/]+)$", k)
            cls, book = int(m.group(1)), m.group(2)
            voc = is_vocational(catalog, cls, book)
            h = CDN if voc else SITE
            out = {"parts": len(parts.get(k, []))}
            for name in ("main.js", "style.css", "scene.js", "voice.js", "data.js", "pics.js"):
                path = f"/book/{k}/assets/{name}"
                st, data, final, headers, host = fetch_path(path, CDN if (name.endswith(".m4a") or name == "voice.js") else h)
                out[name] = st
                if st == 200:
                    out[name + "_size"] = len(data)
                    if name in ("main.js", "style.css", "voice.js"):
                        txt = data.decode("utf-8", "replace")
                        if name == "style.css":
                            out["fonts"] = sorted(set(re.findall(r"fonts\.googleapis\.com/css2?\?([^'\")]+)", txt)))
                        if name == "main.js":
                            out["cdn"] = sorted(set(u for u in EXT_RE.findall(txt) if "jsdelivr" in u or "googleapis" in u or "gstatic" in u or "cloudflare" in u))
                            out["imports"] = sorted(set(IMP_RE.findall(txt)))
                        if name == "voice.js":
                            out["clips"] = len(re.findall(r"\.m4a", txt)) // 2 or len(re.findall(r'f:"', txt))
                            out["voice_size"] = len(data)
            return k, out
        scan = {}
        with concurrent.futures.ThreadPoolExecutor(32) as ex:
            for k, out in ex.map(scan_one, keys):
                scan[k] = out
        json.dump(scan, open(out_dir + "/scan.json", "w"), ensure_ascii=False)
        fonts = collections.Counter()
        voices = []
        cdn = collections.Counter()
        tot = collections.Counter()
        for k, o in scan.items():
            for f in o.get("fonts", []):
                fonts[f] += 1
            for c in o.get("cdn", []):
                cdn[c] += 1
            for n in ("main.js_size", "style.css_size", "scene.js_size", "voice.js_size"):
                tot[n] += o.get(n, 0)
            if o.get("voice.js") == 200:
                voices.append((k, o.get("voice.js_size"), o.get("clips")))
        print("scanned:", len(scan))
        print("fonts:", fonts.most_common(20))
        print("cdn:", cdn.most_common(20))
        print("totals:", dict(tot))
        print("voice chapters:", len(voices), voices[:5])
        print("scene chapters:", sum(1 for o in scan.values() if o.get("scene.js") == 200))
        print("imports:", collections.Counter(i for o in scan.values() for i in o.get("imports", [])).most_common(20))
        if not args and not want_covers and not want_save_covers and not want_scan_scenes:
            return
    if want_scan_scenes:
        # which chapters actually ship a built-in animated scene (assets/scene.js)?
        keys = list(parts.keys())
        def probe_one(k):
            m = re.match(r"class-(\d+)/([^/]+)/section-(\d+)/([^/]+)$", k)
            cls, book = int(m.group(1)), m.group(2)
            chapdir = f"/book/{k}"
            voc = is_vocational(catalog, cls, book)
            st, data, final, headers, host = fetch_path(chapdir + "/assets/scene.js", CDN if voc else SITE)
            return k, st, len(data), headers.get("etag", "")
        scenes = {}
        with concurrent.futures.ThreadPoolExecutor(24) as ex:
            for k, st, n, etag in ex.map(probe_one, keys):
                scenes[k] = {"status": st, "size": n, "etag": etag}
        json.dump(scenes, open(out_dir + "/scenes.json", "w"), indent=0)
        ok = {k: v for k, v in scenes.items() if v["status"] == 200 and v["size"] > 0}
        print("scenes found:", len(ok), "of", len(keys))
        print("by class:", collections.Counter(k.split("/")[0] for k in ok))
        print("size buckets:", collections.Counter(("lt10k" if v["size"] < 10000 else "10-50k" if v["size"] < 50000 else "gt50k") for v in ok.values()))
        print("sample:", list(ok.items())[:3])
        if not args and not want_covers and not want_save_covers:
            return
    if want_covers or args == []:
        # save the catalog + parts index themselves for local tooling
        json.dump(catalog, open(out_dir + "/catalog.json", "w"), ensure_ascii=False)
        json.dump(parts, open(out_dir + "/parts.json", "w"), ensure_ascii=False)
        icons = collections.Counter()
        nocover = []
        for c in catalog["classes"]:
            for b in c["books"]:
                icons[b.get("icon", "")] += 1
                if not b.get("cover"):
                    nocover.append(f"class-{c['n']}/{b['slug']}")
        json.dump({"icons": dict(icons), "no_cover": nocover}, open(out_dir + "/catalog-summary.json", "w"), ensure_ascii=False, indent=1)
        print("icons:", dict(icons))
        print("no cover:", nocover)
        if not want_covers:
            return
        covers = []
        for c in catalog["classes"]:
            for b in c["books"]:
                if b.get("cover"):
                    covers.append(b["cover"])
        if want_save_covers:
            cdir = out_dir + "/covers"
            os.makedirs(cdir, exist_ok=True)
            def save(rel):
                st, data, final, headers, host = fetch_path("/" + rel.lstrip("/"))
                if st == 200 and data:
                    open(os.path.join(cdir, os.path.basename(rel)), "wb").write(data)
                return rel, st, len(data)
            done = 0
            with concurrent.futures.ThreadPoolExecutor(16) as ex:
                for rel, st, n in ex.map(save, covers):
                    done += (st == 200)
            print("saved covers:", done, "of", len(covers))
            if not args:
                return
        res = {}

        def head(rel):
            st, data, final, headers, host = fetch_path("/" + rel.lstrip("/"))
            return rel, st, headers.get("content-length", ""), headers.get("content-type", "")

        with concurrent.futures.ThreadPoolExecutor(8) as ex:
            for rel, st, cl, ct in ex.map(head, covers):
                res[rel] = {"status": st, "length": cl, "ctype": ct}
        total = sum(int(v["length"] or 0) for v in res.values() if str(v["length"]).isdigit())
        json.dump({"covers": res, "total": total}, open(out_dir + "/covers.json", "w"), indent=1)
        print("covers:", len(res), "total bytes:", total, "avg:", total // max(1, len(res)))
        return
    report = []
    for key in args:
        mm = re.match(r"class-(\d+)/([^/]+)$", key)
        if mm:
            cls, bs = int(mm.group(1)), mm.group(2)
            book = next(b for c in catalog["classes"] if c["n"] == cls for b in c["books"] if b["slug"] == bs)
            keys = [
                f"class-{cls}/{bs}/section-{ch['n']}/{ch['slug']}"
                for ch in book["chapters"]
                if ch.get("ready")
            ]
            keys = keys[: int(os.environ.get("PROBE_LIMIT", "1"))]
        else:
            keys = [key]
        for k in keys:
            print("== crawling", k, flush=True)
            r = crawl_chapter(catalog, parts, k, out_dir=out_dir)
            kept = r.pop("kept")
            report.append(r)
            print(
                json.dumps({x: r[x] for x in ("chapter", "parts", "fetched", "remaining_queue", "elapsed", "total_bytes", "exts", "missing", "external")}, ensure_ascii=False)[:1600],
                flush=True,
            )
            if out_dir:
                safe = k.replace("/", "__")
                fdir = os.path.join(out_dir, "files", safe)
                os.makedirs(fdir, exist_ok=True)
                for p, data in kept.items():
                    rel = p.lstrip("/").replace("..", "_")
                    dst = os.path.join(fdir, rel)
                    os.makedirs(os.path.dirname(dst), exist_ok=True)
                    open(dst, "wb").write(data)
    json.dump(report, open(out_dir + "/report.json", "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
