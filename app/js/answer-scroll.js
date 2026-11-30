// ===== After an answer: bring the explanation and the Next button into view, and focus Next =====
// Pages are laid out to fit one screen. When the feedback panel opens and the page is still taller than the screen,
// this scrolls just enough to show the explanation and the Next button together (explanation first if both cannot fit).
(function() {
    var main = document.querySelector('main') || document.body;
    var FB = /feedback|explanation|congrat/i, WRONG = /wrong|incorrect|try/i;
    var NEXT = /next|continue|finish|done|seterusnya|teruskan|selesai|下一|继续|完成|→/i, BACK = /back|kembali|返回|←/i;
    var seen = new WeakMap(), timer = null, last = null;
    function clsOf(el) { return typeof el.className === 'string' ? el.className : (el.getAttribute && el.getAttribute('class') || ''); }
    function visible(el) { return !!el && el.offsetParent !== null && el.getBoundingClientRect().height > 0; }
    function isPanel(el) { return el.nodeType === 1 && main.contains(el) && FB.test((el.id || '') + ' ' + clsOf(el)) && !/btn|button|text|image|content|label/i.test(el.id || '') && el.tagName !== 'BUTTON'; }
    function panelOf(el) {
        var cur = el && el.nodeType === 3 ? el.parentElement : el;
        while (cur && cur !== document.body) {
            if (isPanel(cur)) return cur;
            cur = cur.parentElement;
        }
        return null;
    }
    function nextButton(panel) {
        var page = panel.closest('main > div[id]') || main;
        var list = [].slice.call(page.querySelectorAll('button')).filter(function(b) {
            var t = (b.id + ' ' + b.textContent).trim();
            return visible(b) && !b.disabled && NEXT.test(t) && !BACK.test(b.textContent) && !/speak|listen/i.test(b.id);
        });
        var after = list.filter(function(b) { return panel.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING; });
        return after[0] || list[list.length - 1] || null;
    }
    // 'ok' only when we are sure: a flag set by the answer handler, or a dedicated "...Feedback" panel that has its own "...WrongFeedback" twin
    function outcome(p) {
        if (p.dataset.result) return p.dataset.result;
        if (WRONG.test((p.id || '') + ' ' + clsOf(p))) return 'wrong';
        return document.getElementById(p.id.replace(/Feedback$/, 'WrongFeedback')) && /Feedback$/.test(p.id) ? 'ok' : 'unknown';
    }
    function scroller(el) {
        for (var p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
            var o = getComputedStyle(p).overflowY;
            if ((o === 'auto' || o === 'scroll') && p.scrollHeight > p.clientHeight + 2) return p;
        }
        return null;
    }
    function reveal(panel) {
        if (!visible(panel) || !panel.textContent.trim()) return;
        var ok = outcome(panel) === 'ok', next = ok ? nextButton(panel) : null;
        if (!panel.hasAttribute('role')) panel.setAttribute('role', 'status');
        var sc = scroller(panel), box = sc ? sc.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
        var lo = box.top + 12, hi = box.bottom - (sc ? 16 : 76), f = panel.getBoundingClientRect(), n = next && next.getBoundingClientRect(), dy = 0;
        if (n && n.bottom - f.top <= hi - lo) { if (n.bottom > hi) dy = n.bottom - hi; if (f.top - dy < lo) dy = f.top - lo; }
        else if (f.top < lo || f.bottom > hi) dy = f.top - lo;
        if (Math.abs(dy) > 2) (sc || window).scrollBy({ top: dy, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        if (next) try { next.focus({ preventScroll: true }); } catch (e) {}
    }
    new MutationObserver(function(list) {
        list.forEach(function(m) {
            var el = panelOf(m.target);
            if (!el) return;
            var now = visible(el) && el.textContent.trim().length > 0, was = seen.get(el) === true;
            seen.set(el, now);
            if (now && !was) last = el;
        });
        if (last) { clearTimeout(timer); timer = setTimeout(function() { var p = last; last = null; reveal(p); }, 220); }
    }).observe(document.body, { attributes: true, attributeFilter: ['style', 'class', 'hidden'], childList: true, characterData: true, subtree: true });
})();
