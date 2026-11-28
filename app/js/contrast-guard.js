/* Contrast guard: WCAG AA (4.5:1 text, 3:1 large). Fixes text whose colour is too close to its background, on every page. */
(function() {
  var INK = { r: 27, g: 42, b: 38 };
  function parse(c) {
    var i = c && c.indexOf('('); if (!(i > 0)) return null;
    var p = c.slice(i + 1, c.lastIndexOf(')')).split(',').map(parseFloat);
    if (p.length < 3 || p.some(isNaN)) return null;
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  function lum(c) { function f(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); } return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function over(t, b) { return { r: t.r * t.a + b.r * (1 - t.a), g: t.g * t.a + b.g * (1 - t.a), b: t.b * t.a + b.b * (1 - t.a), a: 1 }; }
  function scale(c, f) { return { r: c.r * f, g: c.g * f, b: c.b * f, a: 1 }; }
  function css(c) { return 'rgb(' + Math.round(c.r) + ',' + Math.round(c.g) + ',' + Math.round(c.b) + ')'; }
  function stops(img) { var out = [], m, re = /rgba?\([^)]*\)/g; while ((m = re.exec(img))) { var c = parse(m[0]); if (c) out.push(c); } return out; }
  function comp(c, layers) { for (var k = layers.length - 1; k >= 0; k--) c = over(layers[k], c); return c; }
  // nearest ancestor that paints a background: its colours (one per gradient stop) and the element
  function bgOf(el) {
    var layers = [];
    for (var e = el; e; e = e.parentElement) {
      if (e.classList && e.classList.contains('ic')) continue;
      var cs = getComputedStyle(e), img = cs.backgroundImage;
      if (img && img !== 'none') { if (img.indexOf('gradient') < 0) return null; var g = stops(img); if (g.length) return { base: g, cols: g.map(function(c) { return comp(c, layers); }), src: e, grad: true }; }
      var bg = parse(cs.backgroundColor);
      if (bg && bg.a > 0) { if (bg.a >= 0.99) return { base: [bg], cols: [comp(bg, layers)], src: e, grad: false }; layers.push(bg); }
    }
    var pg = { r: 250, g: 251, b: 247, a: 1 };
    return { base: [pg], cols: [comp(pg, layers)], src: null };
  }
  function worst(fg, cols) { var w = 99; cols.forEach(function(b) { w = Math.min(w, ratio(fg.a < 1 ? over(fg, b) : fg, b)); }); return w; }
  function fix(root) {
    root = root || document.body;
    var els = [root].concat([].slice.call(root.querySelectorAll('*')));
    els.forEach(function(el) {
      if (!el.getClientRects().length) return;
      if (el.classList && el.classList.contains('ic')) return;
      var own = ''; for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) own += n.textContent;
      if (/^[\p{Extended_Pictographic}\s️]+$/u.test(own)) return;   // emoji carry their own colour
      var cs = getComputedStyle(el); if (cs.visibility === 'hidden' || parseFloat(cs.textIndent) < -50) return;
      var fg = parse(cs.color), bgi = fg && bgOf(el); if (!bgi) return;
      var size = parseFloat(cs.fontSize), need = (size >= 24 || (size >= 18.66 && parseInt(cs.fontWeight) >= 700)) ? 3 : 4.5;
      if (worst(fg, bgi.cols) >= need) return;
      var c2, f;
      if (lum(fg) > 0.4) {                                  // light text
        if (worst(INK, bgi.cols) >= need) el.style.setProperty('color', css(INK), 'important');   // light fill: dark ink
        else if (bgi.src && (bgi.src.tagName === 'BUTTON' || bgi.src.getBoundingClientRect().width * bgi.src.getBoundingClientRect().height < 60000)) {   // mid-tone fill of a small control: deepen it, keep the hue
          var lay = []; // overlays between the text and the fill are re-applied on top of the deepened fill
          for (var q = el; q && q !== bgi.src; q = q.parentElement) { var bq = parse(getComputedStyle(q).backgroundColor); if (bq && bq.a > 0 && bq.a < 0.99) lay.push(bq); }
          for (f = 0.92; f >= 0.4; f -= 0.04) { c2 = bgi.base.map(function(c) { return scale(c, f); }); if (worst(fg, c2.map(function(c) { return comp(c, lay); })) >= need) break; }
          if (bgi.grad) {
            var i = 0, img = getComputedStyle(bgi.src).backgroundImage.replace(/rgba?\([^)]*\)/g, function() { return css(c2[i++] || c2[c2.length - 1]); });
            bgi.src.style.setProperty('background-image', img, 'important');
          } else bgi.src.style.setProperty('background-color', css(c2[0]), 'important');
        }
      } else if (lum(fg) < 0.4) {                           // dark/mid text: darken it, keep the hue
        for (f = 0.9; f >= 0.2; f -= 0.05) { c2 = scale(fg, f); if (worst(c2, bgi.cols) >= need) break; }
        if (worst(c2, bgi.cols) >= need) el.style.setProperty('color', css(c2), 'important');
        else if (worst({ r: 255, g: 255, b: 255, a: 1 }, bgi.cols) >= need) el.style.setProperty('color', '#fff', 'important');
      }
    });
  }
  window.msiFixContrast = fix;
  var t = null;
  function later() { clearTimeout(t); t = setTimeout(function() { [].slice.call(document.querySelectorAll('main > div[id], body > div[id], body > nav')).forEach(function(e) { if (e.getClientRects().length) fix(e); }); }, 120); }
  var origShow = window.showPage;
  if (origShow) window.showPage = function() { var r = origShow.apply(this, arguments); later(); return r; };
  new MutationObserver(later).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  later();
})();
