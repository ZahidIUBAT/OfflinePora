// LaTeX maths for lesson pages (MathJax 3, loaded only when the page has an equation).
// Markup: inline `\( … \)`, display `\[ … \]` (or a `.tex` element holding either).
// Pages with no LaTeX never load MathJax. Pinned version; the CDN file is static.
const SRC = 'https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-chtml.js';
let pending = null;

const hasTex = () => /\\\(|\\\[|\$\$/.test(document.body?.textContent || '');

function loadMathJax() {
  if (window.MathJax?.typesetPromise) return Promise.resolve(window.MathJax);
  if (pending) return pending;
  window.MathJax = {
    tex: { inlineMath: [['\\(', '\\)']], displayMath: [['\\[', '\\]']], processEscapes: true },
    chtml: { mtextInheritFont: true, fontURL: 'https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/output/chtml/fonts/woff-v2' },
    options: { enableMenu: false },
    startup: { typeset: false },
  };
  pending = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = SRC;
    s.async = true;
    s.onload = () => { window.MathJax.startup.promise.then(() => resolve(window.MathJax)); };
    s.onerror = () => reject(new Error('MathJax load failed'));
    document.head.appendChild(s);
  });
  return pending;
}

/** Typeset LaTeX under `root` (default: the whole page). Safe to call again after DOM changes. */
export async function typeset(root = document.body) {
  try {
    const mj = await loadMathJax();
    await mj.typesetPromise([root]);
  } catch (e) {
    // Without MathJax the raw LaTeX source stays readable; never break the page for it.
    console.warn(e);
  }
}

if (hasTex()) typeset();
