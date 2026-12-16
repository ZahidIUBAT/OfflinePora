# OfflinePora — পড়াশোনা অফলাইন

An Android app that downloads chapters of [porashona.bd](https://porashona.bd) — the animated Bengali
school-textbook lessons — so they can be studied **without internet**. The original lesson pages are
rendered in a WebView straight from files on the phone; the site's own CSS, MathJax/KaTeX, Chart.js
and GSAP animations keep working offline.

- **Android 16+** (minSdk 36)
- Distributed as a signed APK on [GitHub Releases](../../releases); the app checks for updates itself
  (Settings → অ্যাপের আপডেট) and installs the new APK through Android's package installer.
- **195 books · 1,390 ready chapters** in the bundled catalog, searchable natively (Bangla-aware
  folding, so ভুল বানান like ি/ী or শ/ষ/স still finds the lesson).
- Two download modes per chapter or whole book: **ভিডিও সহ** (with animated scenes + narration
  clips) and **ভিডিও ছাড়া** (smaller, faster).

## Install

1. Open the [latest release](../../releases/latest) and download `OfflinePora-<version>-release.apk`.
2. On the phone, allow "install unknown apps" for the browser/files app when Android asks.
3. Open the app → pick a class → open a book → **নামাও** (a chapter, or the whole book).
4. Downloaded chapters appear under **নামানো অধ্যায়** and open fully offline.

In-app updates: Android asks once to allow this app to install updates; after that, new releases
download inside the app and open the system installer.

## How it works

- `app/src/main/assets/site/` — the catalog (`catalog.tsv`), size estimates (`meta.tsv`) and the
  site's search index (`search.tsv`), converted from porashona.bd's `catalog.json` /
  `search.json` at build time.
- `app/src/main/assets/` also bundles the site's shared files (`web/`), its webfonts (`fonts/`),
  cover art (`covers/`) and the CDN libraries the lessons reference (`lib/`: GSAP, Chart.js,
  Three.js, KaTeX, MathJax).
- **Downloader** (`data/ChapterDownloader.kt`) walks each chapter's reference graph from the
  catalog's part list: lesson HTML → chapter `main.js`/`style.css` → imported modules, images,
  audio and voice clips. Files are stored under `filesDir/chapters/<chapter>/…` with a manifest.
- **Offline server** (`data/ReaderServer.kt`) intercepts every WebView request (`shouldInterceptRequest`)
  and answers it from those files, the bundled shared files or the bundled libs. Any request that
  would leave the device (analytics, Google Fonts, video gallery) is blocked, so reading never
  touches the network.
- **UI** is native Jetpack Compose (shelf by class, book page with chapter list and size estimates,
  reader with native part chips, search, downloads, settings). The lesson body itself is the site's
  original HTML.

## Build

```
./gradlew testDebugUnitTest assembleDebug     # debug build, applicationId …offlinepora.debug
./gradlew assembleRelease                     # signed with signing/offlinepora.p12
```

CI (`.github/workflows/build.yml`) runs on every push:

- JVM unit tests (`core/Fold`, `SitePaths`, `RefExtractor`, `Version`, `Search`, `Site`)
- debug APK uploaded as an artifact
- on a `vX.Y.Z` tag (or a manual dispatch with "release"): builds the release APK, verifies with
  `apksigner` that it is signed with the project key (not the debug cert) and with `aapt2` that
  minSdk/targetSdk are 36, then publishes a GitHub Release with the APK attached.
- failures are mirrored into issue #1 with the compiler error lines and log tail.

### Publishing a release

```
git tag v0.2.0 <commit> && git push origin v0.2.0
```

The workflow resolves `versionName = 0.2.0` and `versionCode = 200`, names the APK
`OfflinePora-0.2.0-release.apk`, and creates the release. The in-app updater reads
`/repos/ZahidIUBAT/OfflinePora/releases/latest` and compares the tag with the installed version.

### Signing key

`signing/offlinepora.p12` is this project's own self-signed release key, committed on purpose so
any build (local or CI) produces an APK that can update an installed one — Android refuses updates
signed with a different key. CI can override the credentials with the repository secrets
`OFFLINEPORA_KEYSTORE_PASSWORD`, `OFFLINEPORA_KEY_ALIAS`, `OFFLINEPORA_KEY_PASSWORD`; the
defaults are `offlinepora-release` / `offlinepora` / `offlinepora-release`.

## Credits

Lesson text, cover art, icons, fonts and animations belong to porashona.bd and their authors
(NCTB curriculum content). OfflinePora is an unofficial reader and is not affiliated with NCTB or
the site. Bundled open-source libraries: GSAP, Chart.js, Three.js, KaTeX, MathJax, Noto Serif
Bengali (SIL OFL).
