/* S4 QA: in-page helpers. qa.mjs injects this with addInitScript, so it runs before the
 * page's own scripts in the top document (frames are skipped). Everything is exposed on
 * window.__qa and called from Node with page.evaluate. Plain browser JS, no dependencies. */
(() => {
  if (window.top !== window || window.__qa) return;
  const qa = (window.__qa = {});
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------------------------------------------------------------- selectors
  function sel(el) {
    if (!el || el.nodeType !== 1) return '';
    const parts = [];
    let n = el;
    for (let i = 0; n && n.nodeType === 1 && i < 5; i++) {
      let s = n.tagName.toLowerCase();
      if (n.id) { parts.unshift(s + '#' + CSS.escape(n.id)); break; }
      const cls = [...n.classList].filter((c) => !c.startsWith('qa-')).slice(0, 2);
      if (cls.length) s += '.' + cls.map((c) => CSS.escape(c)).join('.');
      const p = n.parentElement;
      if (p) {
        const same = [...p.children].filter((c) => c.tagName === n.tagName);
        if (same.length > 1) s += ':nth-of-type(' + (same.indexOf(n) + 1) + ')';
      }
      parts.unshift(s);
      if (n.tagName === 'BODY') break;
      n = p;
    }
    return parts.join(' > ');
  }
  function domPath(el) {
    const parts = [];
    for (let n = el; n && n.nodeType === 1 && n !== document.documentElement; n = n.parentElement) {
      const p = n.parentElement;
      parts.unshift(n.tagName.toLowerCase() + (p ? ':' + [...p.children].indexOf(n) : ''));
    }
    return parts.join('/');
  }
  const docTop = (el) => el.getBoundingClientRect().top + window.scrollY;
  qa.sel = sel;

  // ---------------------------------------------------------------- motion log
  // Every animation / transition the page starts is recorded (CSS events + polling
  // document.getAnimations(), which also catches element.animate()).
  const motion = [];
  const seenAnims = new WeakSet();
  function recAnim(a, how) {
    if (!a || seenAnims.has(a)) return;
    seenAnims.add(a);
    let t = {};
    try { t = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : {}; } catch (e) {}
    const target = a.effect && a.effect.target;
    let y = null;
    try { if (target) y = docTop(target); } catch (e) {}
    motion.push({
      kind: a.constructor && a.constructor.name,
      name: a.animationName || a.transitionProperty || a.id || '',
      duration: typeof t.duration === 'number' ? t.duration : null,
      delay: typeof t.delay === 'number' ? t.delay : 0,
      iterations: t.iterations,
      target: target ? sel(target) + (a.effect.pseudoElement ? a.effect.pseudoElement : '') : '',
      y,
      at: Math.round(performance.now()),
      how,
    });
  }
  const pollAnims = () => { try { document.getAnimations().forEach((a) => recAnim(a, 'poll')); } catch (e) {} };
  ['transitionrun', 'animationstart'].forEach((type) =>
    document.addEventListener(type, (e) => {
      try { (e.target.getAnimations ? e.target.getAnimations() : []).forEach((a) => recAnim(a, type)); } catch (err) {}
    }, true));
  setInterval(pollAnims, 50);
  qa.motionLog = () => { pollAnims(); return motion.slice(); };

  // Script-driven animation (requestAnimationFrame writing inline styles) shows up as
  // many style-attribute mutations on one element.
  const styleMut = new Map();
  try {
    new MutationObserver((ms) => { for (const m of ms) styleMut.set(m.target, (styleMut.get(m.target) || 0) + 1); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['style'], subtree: true });
  } catch (e) {}
  qa.styleMutations = () => [...styleMut].filter(([, n]) => n > 5).map(([el, n]) => ({ target: sel(el), count: n }));

  // ---------------------------------------------------------------- performance
  const perf = { shifts: [], lcp: null, errors: [] };
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) {
        if (e.hadRecentInput) continue;
        perf.shifts.push({
          value: e.value, t: e.startTime,
          sources: (e.sources || []).slice(0, 3).map((s) => (s.node && s.node.nodeType === 1 ? sel(s.node) : s.node ? '#text' : '?')),
        });
      }
    }).observe({ type: 'layout-shift', buffered: true });
  } catch (e) { perf.errors.push('layout-shift: ' + e); }
  try {
    new PerformanceObserver((l) => {
      const es = l.getEntries();
      const e = es[es.length - 1];
      if (e && !qa.lcpFrozen) perf.lcp = { t: e.startTime, size: e.size, el: e.element ? sel(e.element) : '', url: e.url || '' };
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  } catch (e) { perf.errors.push('lcp: ' + e); }
  qa.perf = () => JSON.parse(JSON.stringify(perf));

  // ---------------------------------------------------------------- settling
  qa.scrollThrough = async () => {
    const H = () => document.documentElement.scrollHeight;
    const step = Math.max(200, Math.round(innerHeight * 0.7));
    for (let y = 0, i = 0; y < H() && i < 80; y += step, i++) {
      window.scrollTo({ top: y, left: 0, behavior: 'instant' });
      await sleep(120);
    }
    window.scrollTo({ top: H(), left: 0, behavior: 'instant' });
    await sleep(400);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    await sleep(400);
  };
  qa.imagesPending = () => [...document.images]
    .filter((img) => !img.complete && img.getClientRects().length > 0)
    .map((img) => ({ selector: sel(img), src: (img.currentSrc || img.src || '').slice(0, 160) }));
  qa.runningAnimations = () => document.getAnimations()
    .filter((a) => a.playState === 'running')
    .map((a) => {
      let t = {};
      try { t = a.effect.getComputedTiming(); } catch (e) {}
      return {
        kind: a.constructor && a.constructor.name,
        name: a.animationName || a.transitionProperty || a.id || '',
        target: a.effect && a.effect.target ? sel(a.effect.target) : '',
        duration: t.duration, iterations: t.iterations,
      };
    });

  // ---------------------------------------------------------------- colour maths
  let cctx = null;
  function parseColor(s) {
    if (!s || s === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
    const m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(s);
    if (m) {
      const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
      return { r: +m[1], g: +m[2], b: +m[3], a };
    }
    // Any other syntax (oklch, color(), lab...) is resolved by the canvas into sRGB.
    if (!cctx) { const c = document.createElement('canvas'); c.width = c.height = 1; cctx = c.getContext('2d', { willReadFrequently: true }); }
    cctx.clearRect(0, 0, 1, 1);
    cctx.fillStyle = '#000';
    cctx.fillStyle = s;
    cctx.fillRect(0, 0, 1, 1);
    const d = cctx.getImageData(0, 0, 1, 1).data;
    return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 };
  }
  const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const lum = (c) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const over = (top, a, base) => ({ r: top.r * a + base.r * (1 - a), g: top.g * a + base.g * (1 - a), b: top.b * a + base.b * (1 - a) });
  const hex = (c) => '#' + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();

  // ---------------------------------------------------------------- visibility
  const cs = (el, pseudo) => getComputedStyle(el, pseudo);
  function effOpacity(el) {
    let o = 1;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) o *= parseFloat(cs(n).opacity);
    return o;
  }
  function ownText(el) {
    let s = '';
    for (const c of el.childNodes) if (c.nodeType === 3) s += c.nodeValue;
    return s.replace(/\s+/g, ' ').trim();
  }
  function textRects(el) {
    const r = document.createRange();
    const rects = [];
    for (const c of el.childNodes) {
      if (c.nodeType === 3 && c.nodeValue.trim()) {
        r.selectNodeContents(c);
        for (const x of r.getClientRects()) if (x.width > 0 && x.height > 0) rects.push(x);
      }
    }
    return rects;
  }
  function union(rects) {
    if (!rects.length) return null;
    const u = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
    for (const r of rects) { u.left = Math.min(u.left, r.left); u.top = Math.min(u.top, r.top); u.right = Math.max(u.right, r.right); u.bottom = Math.max(u.bottom, r.bottom); }
    u.width = u.right - u.left; u.height = u.bottom - u.top;
    return u;
  }
  // Visually-hidden patterns (sr-only: 1px box with overflow hidden / clip).
  function clippedAway(el) {
    for (let n = el; n && n.nodeType === 1 && n !== document.body; n = n.parentElement) {
      const s = cs(n);
      const r = n.getBoundingClientRect();
      if ((s.overflow !== 'visible' || s.clip !== 'auto' || s.clipPath !== 'none') && (r.width <= 1 || r.height <= 1)) return true;
    }
    return false;
  }
  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'OPTION', 'TITLE', 'HEAD']);
  // Elements that own at least one non-blank text node and are really painted.
  function textElements(root) {
    const set = new Set();
    const w = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const t = w.currentNode;
      if (!t.nodeValue.trim()) continue;
      const el = t.parentElement;
      if (!el || SKIP_TAGS.has(el.tagName) || el.closest('svg')) continue;
      set.add(el);
    }
    const out = [];
    for (const el of set) {
      const s = cs(el);
      if (s.visibility !== 'visible' || s.display === 'none') continue;
      const rects = textRects(el);
      const u = union(rects);
      if (!u || u.width <= 1 || u.height <= 1) continue;
      const op = effOpacity(el);
      if (op < 0.1) continue;
      if (clippedAway(el)) continue;
      out.push({ el, s, rects, u, op });
    }
    return out;
  }
  const isAbsFixed = (el) => { for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const p = cs(n).position; if (p === 'absolute' || p === 'fixed') return true; } return false; };

  // ---------------------------------------------------------------- contrast
  const MEDIA = new Set(['IMG', 'VIDEO', 'CANVAS', 'IFRAME', 'OBJECT', 'EMBED', 'PICTURE', 'svg', 'SVG']);
  // Approximate box of an absolutely positioned ::before/::after whose containing block is `host`.
  function pseudoOverlay(host, pseudo, x, y) {
    const p = cs(host, pseudo);
    if (!p || p.content === 'none' || p.content === 'normal' || p.display === 'none') return null;
    const bgImg = p.backgroundImage !== 'none';
    const bg = parseColor(p.backgroundColor);
    if (!bgImg && bg.a === 0) return null;
    if (p.position !== 'absolute' && p.position !== 'fixed') return null;
    const hs = cs(host);
    if (hs.position === 'static' && p.position === 'absolute') return { unknown: true, bgImg, bg };
    const hr = host.getBoundingClientRect();
    const left = (p.position === 'fixed' ? 0 : hr.left + parseFloat(hs.borderLeftWidth)) + (parseFloat(p.left) || 0);
    const top = (p.position === 'fixed' ? 0 : hr.top + parseFloat(hs.borderTopWidth)) + (parseFloat(p.top) || 0);
    const w = parseFloat(p.width), h = parseFloat(p.height);
    if (!(w > 0 && h > 0)) return { unknown: true, bgImg, bg };
    if (x < left || x > left + w || y < top || y > top + h) return null;
    return { bgImg, bg };
  }
  function measureOne(t) {
    const { el, s } = t;
    // Bring the first line of text into the viewport (elementsFromPoint needs it there).
    let line = t.rects[0];
    let fresh = textRects(el);
    line = fresh[0] || line;
    let cy = line.top + line.height / 2;
    if (cy < 0 || cy > innerHeight - 1) {
      window.scrollTo({ top: Math.max(0, window.scrollY + cy - innerHeight / 2), left: 0, behavior: 'instant' });
      fresh = textRects(el);
      line = fresh[0] || line;
      cy = line.top + line.height / 2;
    }
    const cx = Math.min(innerWidth - 1, Math.max(0, line.left + Math.min(line.width / 2, 40)));
    const res = {
      selector: sel(el), text: ownText(el).slice(0, 60),
      size: parseFloat(s.fontSize), weight: parseInt(s.fontWeight, 10) || 400,
    };
    res.large = res.size >= 24 || (res.size >= 18.66 && res.weight >= 700);
    // A decorative glyph (aria-hidden, no letters or digits, e.g. a ★ beside "5.0") is a non-text graphic:
    // WCAG 1.4.11 asks 3:1, the house rule for decorative glyphs. Real words never get this allowance.
    const hidden = el.closest('[aria-hidden="true"]');
    res.decorative = !!hidden && !/[\p{L}\p{N}]/u.test(ownText(el));
    res.required = res.large || res.decorative ? 3 : 4.5;
    let fg = parseColor(s.webkitTextFillColor && s.webkitTextFillColor !== s.color ? s.webkitTextFillColor : s.color);
    if (fg.a === 0) { res.status = 'unverified'; res.reason = 'transparent text colour (gradient / clipped background text)'; return res; }
    // Layers under the text, top to bottom: own chain (pointer-events:none safe) + what is painted below.
    let stack = [];
    if (cy >= 0 && cy <= innerHeight - 1) stack = document.elementsFromPoint(cx, cy);
    let i = stack.indexOf(el);
    let chain = [];
    if (i < 0) {
      let a = el;
      while (a && stack.indexOf(a) < 0) { chain.push(a); a = a.parentElement; }
      if (a) i = stack.indexOf(a);
      else { chain = []; for (let n = el; n; n = n.parentElement) chain.push(n); i = stack.length; }
    }
    const layers = chain.concat(stack.slice(i));
    const found = [];
    let opaque = false;
    for (const L of layers) {
      const isAncestor = L === el || L.contains(el);
      if (!isAncestor && MEDIA.has(L.tagName)) { res.status = 'unverified'; res.reason = 'text over <' + L.tagName.toLowerCase() + '> ' + sel(L); return res; }
      for (const pseudo of ['::after', '::before']) {
        const ov = pseudoOverlay(L, pseudo, cx, cy);
        if (!ov) continue;
        if (ov.bgImg || ov.unknown) { res.status = 'unverified'; res.reason = 'possible overlay ' + sel(L) + pseudo + (ov.bgImg ? ' (background-image)' : ''); return res; }
        found.push(ov.bg);
      }
      const ls = cs(L);
      if (ls.backgroundImage && ls.backgroundImage !== 'none') { res.status = 'unverified'; res.reason = 'background-image/gradient on ' + sel(L); return res; }
      const bg = parseColor(ls.backgroundColor);
      if (bg.a > 0) { found.push(bg); if (bg.a >= 0.999) { opaque = true; break; } }
    }
    let base = { r: 255, g: 255, b: 255 };
    for (let k = found.length - 1; k >= 0; k--) base = over(found[k], found[k].a, base);
    const textCol = over(fg, fg.a * t.op, base);
    res.fg = hex(fg) + (fg.a < 1 || t.op < 1 ? ' @' + (fg.a * t.op).toFixed(2) : '');
    res.bg = hex(base) + (opaque ? '' : ' (no opaque layer; white canvas assumed)');
    res.ratio = Math.round(ratio(textCol, base) * 100) / 100;
    res.status = res.ratio + 1e-9 < res.required ? 'fail' : 'pass';
    return res;
  }
  qa.contrastOf = (root) => textElements(root).map((t) => measureOne(t));

  // ---------------------------------------------------------------- fonts
  const GENERIC = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'emoji', 'math', 'fangsong', '-webkit-body', 'inherit', 'initial']);
  // Names that exist only on some platforms; when absent the stack legitimately moves on.
  const PLATFORM = new Set(['-apple-system', 'blinkmacsystemfont', 'segoe ui', 'segoe ui emoji', 'segoe ui symbol', 'roboto', 'helvetica neue', 'helvetica', 'arial', 'noto sans', 'noto color emoji', 'apple color emoji', 'ubuntu', 'cantarell', 'oxygen', 'fira sans', 'droid sans', 'liberation sans', 'sf pro text', 'sf pro display', 'sf mono', 'menlo', 'monaco', 'consolas', 'liberation mono', 'courier new', 'courier', 'times new roman', 'times', 'georgia', 'cambria', 'avenir', 'avenir next', 'tahoma', 'verdana', 'trebuchet ms', 'lucida grande', 'optima', 'iowan old style', 'palatino', 'palatino linotype', 'book antiqua', 'garamond', 'baskerville', 'charter', 'bitstream charter', 'dejavu sans', 'dejavu serif', 'sitka text', 'source sans pro']);
  function splitStack(stack) {
    const out = [];
    let cur = '', q = null;
    for (const ch of stack) {
      if (q) { if (ch === q) q = null; else cur += ch; continue; }
      if (ch === '"' || ch === "'") { q = ch; continue; }
      if (ch === ',') { out.push(cur.trim()); cur = ''; continue; }
      cur += ch;
    }
    if (cur.trim()) out.push(cur.trim());
    return out.filter(Boolean);
  }
  let mctx = null;
  function installed(fam) {
    if (!mctx) mctx = document.createElement('canvas').getContext('2d');
    const t = 'mmmmmmmmmmlli WQ@#gy 0123';
    for (const base of ['monospace', 'serif', 'sans-serif']) {
      mctx.font = '72px ' + base;
      const w0 = mctx.measureText(t).width;
      mctx.font = '72px "' + fam.replace(/"/g, '') + '", ' + base;
      if (mctx.measureText(t).width !== w0) return true;
    }
    return false;
  }
  const faceWeightOk = (f, w) => {
    const parts = String(f.weight).split(/\s+/).map((x) => (x === 'normal' ? 400 : x === 'bold' ? 700 : parseInt(x, 10)));
    return parts.length > 1 ? w >= parts[0] && w <= parts[1] : parts[0] === w;
  };
  function resolveFonts(texts) {
    const faces = [...document.fonts].map((f) => ({ family: f.family.replace(/^["']|["']$/g, ''), weight: f.weight, style: f.style, status: f.status, f }));
    const groups = new Map();
    for (const t of texts) {
      const key = t.s.fontFamily + '|' + t.s.fontWeight + '|' + t.s.fontStyle;
      if (!groups.has(key)) groups.set(key, { stack: t.s.fontFamily, weight: parseInt(t.s.fontWeight, 10) || 400, style: t.s.fontStyle, count: 0, sample: sel(t.el) });
      groups.get(key).count++;
    }
    const used = [];
    for (const g of groups.values()) {
      const fams = splitStack(g.stack);
      const r = { stack: g.stack, weight: g.weight, style: g.style, count: g.count, sample: g.sample, rendered: null, status: 'ok', notes: [] };
      for (const fam of fams) {
        const lower = fam.toLowerCase();
        if (GENERIC.has(lower)) { r.rendered = fam + ' (generic)'; break; }
        const declared = faces.filter((f) => f.family.toLowerCase() === lower);
        if (declared.length) {
          const loaded = declared.filter((f) => f.status === 'loaded');
          if (loaded.length) {
            r.rendered = fam + ' (webfont)';
            if (!loaded.some((f) => faceWeightOk(f, g.weight))) r.notes.push('weight ' + g.weight + ' not loaded for ' + fam + ' (loaded: ' + [...new Set(loaded.map((f) => f.weight))].join(', ') + '); nearest weight or synthetic bold is drawn');
            break;
          }
          r.status = 'fail';
          r.notes.push('webfont "' + fam + '" is declared but did not load (face status: ' + [...new Set(declared.map((f) => f.status))].join(', ') + ')');
          break;
        }
        if (installed(fam)) { r.rendered = fam + ' (installed)'; break; }
        if (PLATFORM.has(lower)) { r.notes.push('"' + fam + '" not on this machine (platform font, stack moves on)'); continue; }
        r.status = 'fail';
        r.notes.push('"' + fam + '" is neither a loaded webfont nor installed; the browser falls back');
        break;
      }
      if (!r.rendered && r.status === 'ok') { r.status = 'fail'; r.notes.push('no family in the stack resolved'); }
      used.push(r);
    }
    return { used, faces: faces.map(({ family, weight, style, status }) => ({ family, weight, style, status })) };
  }

  // ---------------------------------------------------------------- images
  function images(opts) {
    const out = [];
    for (const img of document.images) {
      const s = cs(img);
      const r = img.getBoundingClientRect();
      const src = img.currentSrc || img.src || '';
      const item = { selector: sel(img), src: src.slice(0, 160), alt: img.getAttribute('alt') };
      const visible = r.width > 0 && r.height > 0 && s.visibility === 'visible' && s.display !== 'none';
      item.visible = visible;
      item.top = Math.round(r.top + window.scrollY);
      const isSvg = /\.svg(\?|#|$)/i.test(src) || src.startsWith('data:image/svg');
      if (!src) { item.status = 'no-src'; out.push(item); continue; }
      if (!img.complete) { item.status = visible ? 'not-loaded' : 'hidden-not-loaded'; out.push(item); continue; }
      if (img.naturalWidth === 0) { item.status = isSvg ? 'svg-no-intrinsic-size' : 'broken'; out.push(item); continue; }
      if (!visible) { item.status = 'hidden'; out.push(item); continue; }
      const bw = r.width - parseFloat(s.borderLeftWidth) - parseFloat(s.borderRightWidth) - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      const bh = r.height - parseFloat(s.borderTopWidth) - parseFloat(s.borderBottomWidth) - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom);
      const nw = img.naturalWidth, nh = img.naturalHeight;
      const fit = s.objectFit;
      let scale;
      if (fit === 'cover') scale = Math.max(bw / nw, bh / nh);
      else if (fit === 'contain') scale = Math.min(bw / nw, bh / nh);
      else if (fit === 'none') scale = 1;
      else if (fit === 'scale-down') scale = Math.min(1, Math.min(bw / nw, bh / nh));
      else scale = Math.max(bw / nw, bh / nh);
      const hasSrcset = img.hasAttribute('srcset') || (img.parentElement && img.parentElement.tagName === 'PICTURE');
      const dpr = hasSrcset ? 1 : opts.dprNeed;
      Object.assign(item, {
        natural: nw + 'x' + nh, rendered: Math.round(bw) + 'x' + Math.round(bh), fit, svg: isSvg, srcset: hasSrcset, dprAssumed: dpr,
        need: Math.round(scale * dpr * 100) / 100,
        distortion: fit === 'fill' && bh > 0 && nh > 0 ? Math.round(Math.abs((bw / bh) / (nw / nh) - 1) * 1000) / 1000 : 0,
      });
      item.status = 'ok';
      if (item.distortion > 0.03) item.status = 'distorted';
      else if (!isSvg && item.need > 1.5) item.status = 'upscaled';
      else if (!isSvg && item.need > 1.0) item.status = 'soft';
      out.push(item);
    }
    return out;
  }

  // ---------------------------------------------------------------- overflow
  function clipsX(n) { const o = cs(n).overflowX; return o !== 'visible'; }
  function overflow() {
    const de = document.documentElement;
    const vw = de.clientWidth;
    const res = { viewport: vw, innerWidth: innerWidth, scrollWidth: de.scrollWidth, bodyScrollWidth: document.body.scrollWidth, offenders: [] };
    const off = [];
    for (const el of document.body.querySelectorAll('*')) {
      const s = cs(el);
      if (s.position === 'fixed' || s.display === 'none') continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      const over = Math.max(r.right - vw, -r.left);
      if (over <= 1) continue;
      let clipped = false;
      for (let p = el.parentElement; p && p !== document.body && p !== de; p = p.parentElement) if (clipsX(p)) { clipped = true; break; }
      if (clipped) continue;
      off.push({ el, over });
    }
    const set = new Set(off.map((o) => o.el));
    for (const o of off) {
      const p = o.el.parentElement;
      if (p && set.has(p) && off.find((x) => x.el === p).over >= o.over - 0.5) continue; // keep the outermost
      const r = o.el.getBoundingClientRect();
      res.offenders.push({ selector: sel(o.el), left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width), overshoot: Math.round(o.over) });
    }
    res.offenders.sort((a, b) => b.overshoot - a.overshoot);
    res.offenders = res.offenders.slice(0, 8);
    res.rootClipsX = clipsX(de) || clipsX(document.body);
    return res;
  }

  // ---------------------------------------------------------------- clipped text
  function textOverflow(texts, inScope) {
    const vw = document.documentElement.clientWidth;
    const out = [];
    for (const el of document.body.querySelectorAll('*')) {
      const s = cs(el);
      if (!(s.overflowX === 'hidden' || s.overflowX === 'clip' || s.textOverflow === 'ellipsis')) continue;
      if (el.clientWidth <= 1 || el.scrollWidth <= el.clientWidth + 1) continue;
      if (!inScope(el)) continue;
      const er = el.getBoundingClientRect();
      const inner = textElements(el);
      const cut = inner.find((t) => t.u.right > er.right + 1 || t.u.left < er.left - 1);
      if (!cut) continue;
      out.push({ kind: 'clipped-by-container', selector: sel(el), text: ownText(cut.el).slice(0, 60), scrollWidth: el.scrollWidth, clientWidth: el.clientWidth, textOverflow: s.textOverflow });
    }
    for (const t of texts) {
      if (!inScope(t.el)) continue;
      const u = t.u;
      if (u.right <= vw + 1 && u.left >= -1) continue;
      const fullyOut = u.right <= 0 || u.left >= vw;
      if (fullyOut && isAbsFixed(t.el)) continue; // skip links and similar off-screen patterns
      let scrollable = false;
      for (let p = t.el.parentElement; p && p !== document.body; p = p.parentElement) { const o = cs(p).overflowX; if (o === 'auto' || o === 'scroll') { scrollable = true; break; } }
      if (scrollable) continue;
      out.push({ kind: 'beyond-viewport', selector: sel(t.el), text: ownText(t.el).slice(0, 60), left: Math.round(u.left), right: Math.round(u.right), viewport: vw });
    }
    return out;
  }

  // ---------------------------------------------------------------- type scale
  function typeScale(texts, inScope) {
    const weights = new Map();
    const running = [];
    const BLOCK = 'p,li,dd,blockquote,td';
    const SECONDARY = 'footer,figcaption,nav,small,cite,[role=contentinfo]';
    for (const t of texts) {
      if (!inScope(t.el)) continue;
      const block = t.el.closest(BLOCK);
      if (!block || t.el.closest(SECONDARY)) continue;
      const size = Math.round(parseFloat(t.s.fontSize) * 10) / 10;
      weights.set(size, (weights.get(size) || 0) + ownText(t.el).length);
    }
    let main = null, best = -1;
    for (const [size, n] of weights) if (n > best) { best = n; main = size; }
    const seen = new Set();
    for (const b of document.body.querySelectorAll(BLOCK)) {
      if (b.closest(SECONDARY) || seen.has(b) || !inScope(b)) continue;
      if (b.tagName === 'BLOCKQUOTE' && b.querySelector('p')) continue;
      const s = cs(b);
      if (s.display === 'none' || s.visibility !== 'visible' || effOpacity(b) < 0.1 || b.getClientRects().length === 0) continue;
      const text = (b.innerText || '').replace(/\s+/g, ' ').trim();
      if (text.length < 40) continue;
      seen.add(b);
      const size = parseFloat(s.fontSize);
      if (size < 15.95) running.push({ selector: sel(b), size: Math.round(size * 100) / 100, text: text.slice(0, 60) });
    }
    // A heading's size is the largest text actually drawn inside it (an h1 may wrap giant spans).
    const heads = (tag) => [...document.querySelectorAll(tag)].filter((h) => inScope(h) && h.getClientRects().length && cs(h).visibility === 'visible' && cs(h).display !== 'none')
      .map((h) => {
        const inner = texts.filter((t) => h.contains(t.el)).map((t) => parseFloat(t.s.fontSize));
        const size = inner.length ? Math.max(...inner) : parseFloat(cs(h).fontSize);
        return { selector: sel(h), size: Math.round(size * 100) / 100, text: (h.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 50) };
      })
      .filter((h) => h.text);
    return { bodySize: parseFloat(cs(document.body).fontSize), mainTextSize: main, mainTextChars: best, sizes: [...weights].sort((a, b) => b[1] - a[1]).slice(0, 6), smallRunningText: running, h1: heads('h1'), h2: heads('h2') };
  }

  // ---------------------------------------------------------------- tap targets
  function inlineInText(a) {
    const s = cs(a);
    if (!s.display.startsWith('inline') || s.display === 'inline-block' || s.display === 'inline-flex' || s.display === 'inline-grid') return false;
    let block = a.parentElement;
    while (block && cs(block).display.startsWith('inline')) block = block.parentElement;
    if (!block) return false;
    const all = (block.innerText || '').replace(/\s+/g, ' ').trim();
    const own = (a.innerText || '').replace(/\s+/g, ' ').trim();
    return all.length > own.length + 1;
  }
  function tapTargets(inScope) {
    const vw = document.documentElement.clientWidth;
    const fails = [];
    let checked = 0, inline = 0;
    const q = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[tabindex]:not([tabindex="-1"])';
    for (const el of document.body.querySelectorAll(q)) {
      const s = cs(el);
      if (s.visibility !== 'visible' || s.display === 'none' || effOpacity(el) < 0.1 || clippedAway(el)) continue;
      let r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (!inScope(el)) continue;
      if ((r.right <= 0 || r.left >= vw || r.bottom <= 0) && isAbsFixed(el)) continue;
      if (el.tagName === 'A' && inlineInText(el)) { inline++; continue; }
      if (el.tagName === 'INPUT' && /^(checkbox|radio)$/i.test(el.type)) { const l = el.closest('label'); if (l) r = l.getBoundingClientRect(); }
      checked++;
      if (r.width < 44 - 0.01 || r.height < 44 - 0.01) fails.push({ selector: sel(el), width: Math.round(r.width * 10) / 10, height: Math.round(r.height * 10) / 10, text: ((el.innerText || el.value || el.getAttribute('aria-label') || '') + '').trim().slice(0, 40) });
    }
    return { checked, inlineExcluded: inline, fails };
  }

  // ---------------------------------------------------------------- links
  function anchors(inScope) {
    const out = [];
    for (const a of document.querySelectorAll('a[href]')) {
      if (!inScope(a)) continue;
      const raw = a.getAttribute('href').trim();
      const item = { selector: sel(a), href: raw.slice(0, 200), text: (a.innerText || a.getAttribute('aria-label') || '').trim().slice(0, 40) };
      let u = null;
      try { u = new URL(a.href); } catch (e) { item.kind = 'invalid'; out.push(item); continue; }
      const samePage = u.origin === location.origin && u.pathname === location.pathname && u.search === location.search;
      if (raw === '#' || (samePage && u.hash === '' && raw.startsWith('#'))) item.kind = 'hash-empty';
      else if (samePage && u.hash) {
        item.kind = 'hash';
        const id = decodeURIComponent(u.hash.slice(1));
        item.ok = id === 'top' || !!document.getElementById(id) || document.getElementsByName(id).length > 0;
        item.target = id;
      } else if (u.protocol === 'tel:') { item.kind = 'tel'; item.ok = /\d{6,}/.test(u.pathname.replace(/[^\d]/g, '')); }
      else if (u.protocol === 'mailto:' || u.protocol === 'sms:') { item.kind = u.protocol.slice(0, -1); item.ok = u.pathname.length > 3; }
      else if (u.protocol === 'javascript:') item.kind = 'javascript';
      else if (u.protocol === 'http:' || u.protocol === 'https:') { item.kind = u.origin === location.origin ? 'local' : 'external'; item.url = u.href; }
      else item.kind = 'other';
      out.push(item);
    }
    return out;
  }

  // ---------------------------------------------------------------- motion snapshot
  function snapshot(inScope) {
    const map = {};
    const els = new Set();
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const p = w.currentNode.parentElement; if (w.currentNode.nodeValue.trim() && p && !SKIP_TAGS.has(p.tagName) && !p.closest('svg')) els.add(p); }
    for (const img of document.querySelectorAll('img,video,picture,canvas,svg')) els.add(img);
    for (const el of els) {
      const s = cs(el);
      if (s.display === 'none' || s.visibility !== 'visible') continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      if (!inScope(el)) continue;
      map[domPath(el)] = { sel: sel(el), o: Math.round(effOpacity(el) * 1000) / 1000, x: Math.round(r.left + window.scrollX), y: Math.round(r.top + window.scrollY), fixed: isAbsFixed(el) && s.position === 'fixed' };
    }
    return map;
  }
  qa.snapshot = (opts) => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    const heroH = innerHeight;
    return snapshot(opts && opts.hero ? (el) => docTop(el) < heroH : () => true);
  };

  // ---------------------------------------------------------------- hover / focus helpers
  qa.hoverCandidates = (maxDocY, limit) => {
    const out = [];
    let i = 0;
    for (const el of document.querySelectorAll('a[href],button,[role=button],input[type=submit],input[type=button]')) {
      const s = cs(el);
      if (s.visibility !== 'visible' || s.display === 'none' || effOpacity(el) < 0.1 || clippedAway(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const top = r.top + window.scrollY;
      if (top >= maxDocY || r.right <= 0 || r.left >= innerWidth) continue;
      el.setAttribute('data-qa-hover', String(i));
      out.push({ i, selector: sel(el) });
      i++;
      if (out.length >= limit) break;
    }
    return out;
  };
  qa.waitStill = async (cap) => {
    const end = performance.now() + cap;
    await sleep(60);
    while (performance.now() < end) {
      if (!document.getAnimations().some((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity)) return true;
      await sleep(50);
    }
    return false;
  };

  // ---------------------------------------------------------------- one-shot collection
  qa.collect = (opts) => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    const heroH = innerHeight;
    const inScope = opts.hero ? (el) => docTop(el) < heroH : () => true;
    const out = { errors: {} };
    const texts = textElements();
    const run = (k, fn) => { try { out[k] = fn(); } catch (e) { out.errors[k] = String(e && e.stack || e); } };
    run('overflow', overflow);
    run('images', () => images(opts).filter((x) => !opts.hero || x.top < heroH));
    run('fonts', () => resolveFonts(texts.filter((t) => inScope(t.el))));
    run('typeScale', () => typeScale(texts, inScope));
    if (opts.tap) run('tap', () => tapTargets(inScope));
    run('anchors', () => anchors(inScope));
    run('textOverflow', () => textOverflow(texts, inScope));
    run('contrast', () => {
      const list = texts.filter((t) => inScope(t.el)).sort((a, b) => (a.u.top - b.u.top));
      const res = list.map((t) => measureOne(t));
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      return res;
    });
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    return out;
  };
})();
