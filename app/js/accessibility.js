// Accessibility layer: roles/keys for clickable non-buttons, live regions, dialog roles + focus, labels, alt text.
(function() {
    var NATIVE = { BUTTON: 1, A: 1, INPUT: 1, SELECT: 1, TEXTAREA: 1, SUMMARY: 1 };
    var CLICK_SEL = '[onclick], .menu-card, .submenu-card, .portal-card, .gender-tab, .lang-option, .situation-card, #emotionMatchGrid > div, #emotionSadMatchGrid > div, #emotionAngryMatchGrid > div, #emotionScaredMatchGrid > div, #rcSvg [data-ring], [data-slot], img[data-correct][draggable="true"], svg circle[data-part], svg circle[id$="Sparkle"]';
    var LIVE_SEL = '[id$="Feedback"], #feedbackContainer, #feedbackPopup, #quizFeedback, #toothQuizFeedback, #showerQuizFeedback';
    var DLG_SEL = '.modal-overlay, #setupWizard, body > div[id*="Modal"], main > div[id*="Modal"]';
    var FOCUSABLE = 'input:not([type="hidden"]):not([disabled]), button:not([disabled]), select, textarea, [tabindex="0"]';
    var QUIZ_ALT = {
        draggableContainer: function(t, n) { return t['handWashingItem' + n]; },
        toothDraggableContainer: function(t, n) { return t['toothBrushingItem' + n]; },
        showerDraggableContainer: function(t, n) { return t['showerStep' + (+n + 1)]; }
    };
    function tr() { return (window.translations && translations[window.currentLang]) || (window.translations && translations.en) || {}; }
    function each(root, sel, fn) {
        if (!root || root.nodeType !== 1) return;
        if (root.matches(sel)) fn(root);
        [].forEach.call(root.querySelectorAll(sel), fn);
    }
    function nameOf(b) {
        var t = (b.getAttribute('aria-label') || b.getAttribute('title') || b.textContent || '').trim();
        if (!t) { var im = b.querySelector('img[alt]'); if (im) t = (im.getAttribute('alt') || '').trim(); }
        return t;
    }

    // (b) clickable non-buttons: role, tab stop, Enter/Space
    function enhanceClickable(el) {
        if (NATIVE[el.tagName] || el.matches('.modal-overlay') || String(el.tagName).toLowerCase() === 'svg') return;
        if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
        if (!el.hasAttribute('tabindex')) el.tabIndex = 0;
        el.setAttribute('data-msi-btn', '1');
        if (el.namespaceURI === 'http://www.w3.org/2000/svg') labelSpot(el);
        if (el.hasAttribute('data-slot')) labelSlot(el);
    }
    // a picture already placed in a box is not a control any more
    function unbtn(el) { el.removeAttribute('role'); el.removeAttribute('data-msi-btn'); if (el.getAttribute('tabindex') === '0') el.removeAttribute('tabindex'); }
    var SPOT = { en: 'Spot', my: 'Tempat', zh: '\u4f4d\u7f6e' };
    var BOX = { en: 'Box', my: 'Kotak', zh: '\u683c\u5b50' };
    function labelSlot(zone) {
        var n = (parseInt(zone.getAttribute('data-slot'), 10) || 0) + 1;
        var lbl = (BOX[window.currentLang] || BOX.en) + ' ' + n;
        var im = zone.querySelector('img[alt]');
        if (zone.classList.contains('filled') && im && im.getAttribute('alt')) {
            lbl += ': ' + im.getAttribute('alt').trim();
            zone.setAttribute('aria-disabled', 'true');
        } else {
            zone.removeAttribute('aria-disabled');
        }
        zone.setAttribute('aria-label', lbl);
        zone.setAttribute('data-msi-slot', '1');
    }
    function labelSpot(el) {
        var part = el.getAttribute('data-part');
        if (part) {
            var allParts = [].slice.call(el.ownerSVGElement.querySelectorAll('[data-part]'));
            var visParts = allParts.filter(function(c) { return c.getClientRects().length > 0; });
            var sibs = visParts.length ? visParts : allParts;
            el.setAttribute('aria-label', (SPOT[window.currentLang] || SPOT.en) + ' ' + (sibs.indexOf(el) + 1));
            el.setAttribute('data-msi-spot', '1');
            return;
        }
        if (/Sparkle$/.test(el.id || '')) {
            var rawKey = el.id.replace(/Sparkle$/, '').replace(/^(girl|boy)/i, '').toLowerCase();
            var st = window.sparklesTrans && (sparklesTrans[window.currentLang] || sparklesTrans.en);
            el.setAttribute('aria-label', (st && st[rawKey]) || rawKey || 'part');
            el.setAttribute('data-msi-spot', '1');
        }
    }
    document.addEventListener('keydown', function(e) {
        var el = e.target;
        if (!el || !el.hasAttribute || !el.hasAttribute('data-msi-btn') || e.repeat) return;
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); if (el.click) el.click(); else el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
            setTimeout(function() { if (!el.isConnected && (!document.activeElement || document.activeElement === document.body)) { var nx = [].filter.call(document.querySelectorAll('img[data-correct][data-msi-btn], main [data-msi-btn]'), visible)[0]; if (nx) nx.focus(); } }, 0); }
    });

    // (e) names for buttons, inputs and images
    function labelButton(b) {
        if (b.tagName === 'BUTTON' && !b.hasAttribute('type')) b.setAttribute('type', 'button');
        if (b.hasAttribute('data-slot')) { labelSlot(b); return; }
        if (b.tagName === 'IMG' && (b.getAttribute('alt') || '').trim()) { b.setAttribute('aria-label', b.getAttribute('alt').trim()); b.setAttribute('data-msi-lbl', '1'); return; }
        if (b.hasAttribute('data-msi-lbl')) { b.removeAttribute('aria-label'); }
        else if (nameOf(b)) return;
        var n = b.nextElementSibling || b.previousElementSibling, txt = n && (n.textContent || '').trim();
        if (!txt && /speak/.test(b.getAttribute('onclick') || '')) txt = tr().msiListen || 'Listen';
        if (txt) { b.setAttribute('aria-label', txt.slice(0, 100)); b.setAttribute('data-msi-lbl', '1'); }
    }
    function hasExplicitLabel(id) {
        if (!id) return false;
        try {
            var esc = (window.CSS && CSS.escape) ? CSS.escape(id) : id.replace(/[^a-zA-Z0-9_-]/g, '\\$&');
            return !!document.querySelector('label[for="' + esc + '"]');
        } catch (e) { return false; }
    }
    function labelInput(i) {
        if (i.type === 'hidden' || i.getAttribute('aria-label') || i.getAttribute('aria-labelledby') || hasExplicitLabel(i.id) || i.closest('label')) return;
        var v = i.type === 'file' ? tr().msiChoosePhoto : (i.getAttribute('placeholder') || i.getAttribute('title'));
        if (v) i.setAttribute('aria-label', v);
    }
    function labelImg(img) {
        var alt = img.getAttribute('alt');
        if (alt !== null && !img.hasAttribute('data-msi-alt')) return;
        var host = img.parentElement, text = '';
        var fn = host && QUIZ_ALT[host.id];
        if (fn && img.dataset.correct !== undefined) text = fn(tr(), img.dataset.correct) || '';
        if (img.hasAttribute('data-msi-alt') && !fn) return;
        img.setAttribute('alt', text);
        img.setAttribute('data-msi-alt', '1');
    }

    // (d) dialogs
    var dlgState = new WeakMap(), openStack = [];
    function removeFromStack(d) {
        var idx = openStack.indexOf(d);
        if (idx !== -1) openStack.splice(idx, 1);
    }
    function enhanceDialog(d) {
        if (!d.hasAttribute('role')) d.setAttribute('role', 'dialog');
        d.setAttribute('aria-modal', 'true');
        nameDialog(d);
        checkDialog(d);
    }
    function nameDialog(d) {
        if (!d.hasAttribute('aria-labelledby') && !d.hasAttribute('aria-label')) {
            var h = d.querySelector('h1, h2, h3, [id$="Title"]');
            if (h) { if (!h.id) h.id = (d.id || 'dlg' + Math.random().toString(36).slice(2, 7)) + 'Heading'; d.setAttribute('aria-labelledby', h.id); }
            else if ((d.textContent || '').trim()) d.setAttribute('aria-label', d.textContent.trim().replace(/\s+/g, ' ').slice(0, 80));
        }
    }
    function isOpen(d) { return d.isConnected && getComputedStyle(d).display !== 'none'; }
    function visible(el) { return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); }
    function checkDialog(d) {
        var was = dlgState.get(d) || { open: false }, now = isOpen(d);
        if (now && !was.open) {
            var op = document.activeElement;
            dlgState.set(d, { open: true, opener: op && op !== document.body && !d.contains(op) ? op : null });
            removeFromStack(d);
            openStack.push(d);
            d.setAttribute('data-msi-open', '1');
            nameDialog(d);
            setTimeout(function() {
                if (!isOpen(d) || d.contains(document.activeElement)) return;
                var f = [].filter.call(d.querySelectorAll(FOCUSABLE), visible)[0];
                if (!f) { d.tabIndex = -1; f = d; }
                f.focus();
            }, 80);
        } else if (!now && was.open) {
            dlgState.set(d, { open: false });
            removeFromStack(d);
            d.removeAttribute('data-msi-open');
            var o = was.opener;
            if (o && o.isConnected) setTimeout(function() { if (!document.querySelector('[data-msi-open]')) o.focus(); }, 0);
        }
    }
    document.addEventListener('keydown', function(e) {
        if (e.key !== 'Tab') return;
        openStack = openStack.filter(isOpen);
        var d = openStack[openStack.length - 1];
        if (!d) {
            var open = document.querySelectorAll('[data-msi-open]');
            d = open[open.length - 1];
        }
        if (!d) return;
        var f = [].filter.call(d.querySelectorAll(FOCUSABLE), visible);
        if (!f.length) { e.preventDefault(); return; }
        var first = f[0], last = f[f.length - 1];
        if (!d.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
        else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    function enhance(root) {
        each(root, CLICK_SEL, enhanceClickable);
        each(root, LIVE_SEL, function(el) { el.setAttribute('aria-live', 'polite'); el.setAttribute('role', 'status'); });
        each(root, DLG_SEL, enhanceDialog);
        each(root, 'button, [role="button"]', labelButton);
        each(root, 'input, select, textarea', labelInput);
        each(root, 'img', labelImg);
        each(root, '[data-slot]', labelSlot);
        each(root, '[data-slot] img[data-msi-btn], img[data-msi-btn][draggable="false"]', unbtn);
    }
    function refreshTexts() {
        var t = tr(), s = document.getElementById('msiSkip');
        if (s && t.msiSkip) s.textContent = t.msiSkip;
        var g = document.getElementById('feedbackGotIt');
        if (g && t.msiGotIt) g.textContent = t.msiGotIt;
        each(document.body, '[data-msi-lbl]', labelButton);
        each(document.body, 'img[data-msi-alt]', labelImg);
        each(document.body, '[data-msi-spot]', labelSpot);
        each(document.body, '[data-msi-slot]', labelSlot);
        each(document.body, 'input[type="file"]', function(i) { if (t.msiChoosePhoto) i.setAttribute('aria-label', t.msiChoosePhoto); });
    }
    document.getElementById('msiSkip').addEventListener('click', function(e) {
        e.preventDefault();
        var m = document.getElementById('main-content'); m.focus(); m.scrollIntoView();
    });

    var queue = [], scheduled = false;
    function flush() {
        scheduled = false;
        var q = queue; queue = [];
        q.forEach(function(n) { if (n.isConnected) enhance(n); });
    }
    new MutationObserver(function(recs) {
        recs.forEach(function(r) {
            if (r.type === 'childList') {
                [].forEach.call(r.addedNodes, function(n) { if (n.nodeType === 1) queue.push(n); });
                var slot = r.target.closest && r.target.closest('[data-slot]');
                if (slot) queue.push(slot);
            } else if (r.target.matches) {
                if (r.target.matches(DLG_SEL)) checkDialog(r.target);
                if (r.target.hasAttribute('data-slot')) labelSlot(r.target);
            }
        });
        if (queue.length && !scheduled) { scheduled = true; requestAnimationFrame(flush); }
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });

    var origLang = window.updateLanguage;
    window.updateLanguage = function() { var r = origLang.apply(this, arguments); refreshTexts(); return r; };
    enhance(document.body);
    refreshTexts();
})();
