// ===== Shared choice popup: one calm "what next?" card with 1-3 big choices =====
// API: msiChoicePopup.open/close/isOpen/dismiss, msiEndPopup(opts), msiNextTarget(id).
// Created synchronously, so callers (and tests) can click its buttons in the same tick.
(function() {
    var TXT = {
        en: { next: 'Next', again: 'Do it again', brk: 'Take a break', listen: 'Listen', well: 'Well done!', right: 'The right answer is:',
              done: 'You finished {t}!', chunk: 'Good work! Rest, or keep going?', saved: 'Your place is saved.' },
        my: { next: 'Seterusnya', again: 'Buat sekali lagi', brk: 'Rehat dahulu', listen: 'Dengar', well: 'Syabas!', right: 'Jawapan yang betul ialah:',
              done: 'Anda sudah habiskan {t}!', chunk: 'Bagus! Rehat, atau teruskan?', saved: 'Tempat anda sudah disimpan.' },
        zh: { next: '下一步', again: '再做一次', brk: '休息一下', listen: '朗读', well: '做得好！', right: '正确答案是：',
              done: '你完成了{t}！', chunk: '做得好！休息一下，还是继续？', saved: '已经帮你记住进度了。' }
    };
    function X() { return TXT[window.currentLang] || TXT.en; }
    function $(id) { return document.getElementById(id); }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function fire(n) { try { window.dispatchEvent(new CustomEvent(n)); } catch (e) {} }
    function ux() { try { return window.msiUxProfile ? msiUxProfile() : {}; } catch (e) { return {}; } }
    function speakNow(t) { try { if (t && typeof speak === 'function') speak(t); } catch (e) {} }
    function autoSpeak(t) { var u = ux(); if (u.silentMode || u.autoRead === false) return; speakNow(t); }
    function idleMs() { try { if (localStorage.getItem('msiIdleHints') === '0') return 0; return (parseInt(localStorage.getItem('msiIdleDelay'), 10) || 45) * 1000; } catch (e) { return 45000; } }
    var ICON = { ok: '✓', reveal: '💡', done: '★', break: '☾' };

    var cur = null, el = null, idleT = null;

    function say() { return cur ? [cur.title, cur.say].filter(Boolean).join('. ') : ''; }
    function paintText() {
        var r = $('msiPopResume'); if (r) r.textContent = X().next + ' ›';
        if (!el || !cur) return;
        var b = el.querySelector('#msiPopListen'); if (b) b.textContent = '🔊 ' + X().listen;
        if (cur.titleKey) { var h = el.querySelector('#msiPopTitle'); if (h) h.textContent = X()[cur.titleKey]; }
        cur.choices.forEach(function(c) { var b = c._b; if (c.key && b) b.textContent = (c.icon ? c.icon + ' ' : '') + X()[c.key]; });
    }
    function clearIdle() { clearTimeout(idleT); idleT = null; }
    function armIdle() {
        clearIdle();
        var ms = idleMs(); if (!ms || !el) return;
        idleT = setTimeout(function() {
            var p = el && el.querySelector('.msi-pop-primary');
            if (p) p.classList.add('g-pulse');
            autoSpeak(say());
        }, ms);
    }
    function removeEl(silent) {
        clearIdle();
        try { speechSynthesis.cancel(); } catch (e) {}
        if (el) { el.remove(); el = null; if (!silent) fire('msi:popupclose'); }
    }
    function removePill() { var r = $('msiPopResume'); if (r) r.remove(); }

    function open(o) {
        o = o || {};
        removePill();
        if (el) removeEl(true);
        var cs = (o.choices || []).slice(0, 3);
        if ((o.choices || []).length > 3 && window.console) console.warn('msiChoicePopup: more than 3 choices, extra ones dropped');
        cur = o; o.choices = cs;
        el = document.createElement('div');
        el.id = o.id || 'msiChoicePopup'; el.className = 'modal-overlay msi-pop msi-pop-' + (o.tone || 'ok');
        el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
        el.setAttribute('aria-labelledby', 'msiPopTitle'); el.setAttribute('aria-describedby', 'msiPopSay');
        el.setAttribute('data-msi-open', '1');
        el.innerHTML = '<div class="msi-pop-card">' +
            '<div class="msi-pop-badge" aria-hidden="true">' + (ICON[o.tone] || ICON.ok) + '</div>' +
            '<h2 id="msiPopTitle" class="msi-pop-title">' + esc(o.title) + '</h2>' +
            '<p id="msiPopSay" class="msi-pop-say">' + esc(o.say) + '</p>' +
            '<div class="msi-pop-media"></div>' +
            '<button type="button" id="msiPopListen" class="msi-pop-listen"></button>' +
            '<div class="msi-pop-choices"></div></div>';
        var media = el.querySelector('.msi-pop-media');
        if (o.media) { if (typeof o.media === 'string') media.innerHTML = o.media; else media.appendChild(o.media); } else media.remove();
        if (!o.say) el.querySelector('#msiPopSay').remove();
        var box = el.querySelector('.msi-pop-choices'), primary = null;
        cs.forEach(function(c, i) {
            var b = document.createElement('button'); b.type = 'button';
            if (c.id) b.id = c.id;
            b.className = 'msi-pop-btn' + (c.primary || (!primary && i === 0 && !cs.some(function(x) { return x.primary; })) ? ' msi-pop-primary' : '');
            if (b.classList.contains('msi-pop-primary') && !primary) primary = b;
            b.textContent = (c.icon ? c.icon + ' ' : '') + c.label;
            c._b = b;
            b.onclick = function() { var then = c.onPick; close(); if (then) then(); };
            box.appendChild(b);
        });
        el.querySelector('#msiPopListen').onclick = function() { speakNow(say()); };
        paintText();
        document.body.appendChild(el);
        if (primary) primary.focus({ preventScroll: true });
        fire('msi:popupopen');
        autoSpeak(say());
        armIdle();
        return { close: close };
    }
    function close() { cur = null; removePill(); removeEl(); }
    function isOpen() { return !!el; }
    // Esc / phone Back: hide the popup but leave a "Next" pill that brings it back, so nothing is ever stuck
    function dismiss() {
        if (!el) return;
        var o = cur; removeEl(); cur = null;
        if (o.onDismiss) o.onDismiss();
        var r = document.createElement('button'); r.type = 'button'; r.id = 'msiPopResume'; r.className = 'msi-pop-resume';
        r.onclick = function() { open(o); };
        document.body.appendChild(r); paintText();
    }
    window.msiPopText = function(k) { return X()[k] || ''; };
    window.msiChoicePopup = { open: open, close: close, isOpen: isOpen, dismiss: dismiss };

    // ---------- end popup: Next (primary), Do it again, Take a break ----------
    window.msiEndPopup = function(o) {
        o = o || {}; var ids = o.ids || {};
        function build(saved) {
            var T = X(), chunk = o.kind === 'chunk';
            var choices = [{ id: ids.next, key: 'next', label: T.next, icon: '›', primary: true, onPick: o.onNext }];
            if (o.onAgain) choices.push({ id: ids.again, key: 'again', label: T.again, icon: '↻', onPick: o.onAgain });
            choices.push({ id: ids.brk, key: 'brk', label: T.brk, icon: '☾', onPick: function() {
                if (o.onBreak) o.onBreak();
                if (window.msiOpenCalm) msiOpenCalm(function() { build(true); }); else build(true);
            } });
            return open({ tone: chunk ? 'break' : 'done', title: chunk ? T.chunk : (o.title || T.well), titleKey: chunk ? 'chunk' : (o.title ? null : 'well'),
                          say: saved ? T.saved : o.say, choices: choices });
        }
        return build();
    };

    // ---------- where "Next" goes ----------
    window.msiNextTarget = function(id) {
        id = String(id || '');
        return function() {
            var mod = parseInt(id, 10);
            if (/^\d+-\d+[a-z]?$/.test(id) && window.msiSubPages) {   // lesson topic
                var keys = Object.keys(msiSubPages).filter(function(k) { return parseInt(k, 10) === mod; });
                var after = keys.slice(keys.indexOf(id) + 1).filter(function(k) { return !window.msiTopicMode || msiTopicMode(k) !== 'hide'; });
                if (after.length) return openSubModule(after[0]);
                return renderSubModules(mod);
            }
            if (window.msiGames) {                                    // game id, e.g. '2-1-types'
                mod = parseInt(id, 10);
                var list = msiGames.listFor(mod), i = -1;
                list.forEach(function(g, k) { if (g.id === id) i = k; });
                if (i >= 0 && list[i + 1]) return msiGames.open(list[i + 1].id);
                return msiGames.showList(mod);
            }
        };
    };

    // ---------- language and page changes ----------
    msiGuardWrap('updateLanguage', function() { paintText(); });
    msiGuardWrap('showPage', function() { close(); }); // a popup never outlives its page
})();
