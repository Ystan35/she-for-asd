// Password fields: hidden by default, with an eye button inside the field to show or hide what was typed.
// Fields that only had a placeholder ("Enter password") get a floating hint instead: it starts inside the
// field and moves to the upper left when the parent starts typing, so they still see what to enter.
// Works for fields that exist at load and for fields drawn later (setup wizard re-renders).
(function() {
    var L = {
        en: { show: 'Show password', hide: 'Hide password',
              enter: 'Type the parent password', create: 'Create a password', again: 'Confirm password' },
        my: { show: 'Tunjuk kata laluan', hide: 'Sembunyi kata laluan',
              enter: 'Taip kata laluan ibu bapa', create: 'Cipta kata laluan', again: 'Sahkan kata laluan' },
        zh: { show: '显示密码', hide: '隐藏密码',
              enter: '输入家长密码', create: '设置密码', again: '确认密码' }
    };
    // Hint shown above fields that had only a placeholder
    var HINT = { enterPassword: 'enter', guidedPass: 'enter', voiceNextPassword: 'enter', girlPassword: 'enter',
                 newPassword: 'create', confirmPassword: 'again' };
    var EYE_OPEN = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
    var EYE_SHUT = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2 10c2.5 3.5 6 5.5 10 5.5s7.5-2 10-5.5"/><path d="M5.5 13.6 3.8 16"/><path d="M9.4 15.2 8.8 18"/><path d="M14.6 15.2l.6 2.8"/><path d="M18.5 13.6l1.7 2.4"/></svg>';

    function lang() {
        var c = typeof currentLang !== 'undefined' ? currentLang : (document.documentElement.lang === 'ms' ? 'my' : document.documentElement.lang);
        return L[c] ? c : 'en';
    }
    function t(k) { return L[lang()][k]; }

    function paint(btn, input) {
        var shown = input.type === 'text';
        btn.innerHTML = shown ? EYE_OPEN : EYE_SHUT;
        btn.setAttribute('aria-pressed', shown ? 'true' : 'false');
        btn.setAttribute('aria-label', shown ? t('hide') : t('show'));
        btn.title = shown ? t('hide') : t('show');
    }
    function setShown(input, shown) {
        input.type = shown ? 'text' : 'password';
        var btn = input.parentNode && input.parentNode.querySelector('.pw-eye');
        if (btn) paint(btn, input);
    }

    function enhance(input) {
        if (input.getAttribute('data-pw-eye')) return;
        input.setAttribute('data-pw-eye', '1');
        if (!input.id) input.id = 'pw' + Math.random().toString(36).slice(2, 8);
        var wrap = document.createElement('span');
        wrap.className = 'pw-wrap';
        input.parentNode.insertBefore(wrap, input);
        wrap.appendChild(input);
        // Fields that only had a placeholder get a floating hint: it sits inside the field and
        // moves to the upper left once the parent taps or types, so it never disappears
        var key = HINT[input.id];
        if (key && !input.closest('label') && !document.querySelector('label[for="' + input.id + '"]')) {
            var hint = document.createElement('label');
            hint.className = 'pw-hint';
            hint.htmlFor = input.id;
            hint.setAttribute('data-pw-hint', key);
            hint.textContent = t(key);
            wrap.insertBefore(hint, input);
            wrap.classList.add('pw-float');
            input.removeAttribute('placeholder');
            var mark = function() { wrap.classList.toggle('has-value', !!input.value); };
            input.addEventListener('input', mark);
            input.addEventListener('change', mark);
            input.addEventListener('blur', mark);
            mark();
        }
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pw-eye';
        btn.setAttribute('aria-controls', input.id);
        btn.addEventListener('mousedown', function(e) { e.preventDefault(); }); // keep the keyboard open on phones
        btn.addEventListener('click', function(e) {
            e.preventDefault(); e.stopPropagation();
            var pos = input.selectionStart;
            setShown(input, input.type === 'password');
            if (document.activeElement === input && pos !== null) { try { input.setSelectionRange(pos, pos); } catch (err) {} }
        });
        wrap.appendChild(btn);
        paint(btn, input);
    }

    function scan(root) {
        (root || document).querySelectorAll('input[type="password"]:not([data-pw-eye])').forEach(enhance);
    }
    function relabel() {
        document.querySelectorAll('.pw-wrap').forEach(function(w) {
            var i = w.querySelector('input'), b = w.querySelector('.pw-eye');
            if (i && b) paint(b, i);
        });
        document.querySelectorAll('[data-pw-hint]').forEach(function(h) { h.textContent = t(h.getAttribute('data-pw-hint')); });
    }
    // A password dialog that closes or opens again starts hidden
    function hideAllIn(el) {
        el.querySelectorAll('input[data-pw-eye]').forEach(function(i) {
            if (i.type === 'text') setShown(i, false);
            i.parentNode.classList.toggle('has-value', !!i.value); // the dialog clears the field when it opens
        });
    }

    function start() {
        scan();
        if (!window.MutationObserver) return;
        new MutationObserver(function(list) {
            var again = false;
            list.forEach(function(m) {
                if (m.type === 'childList') { if (m.addedNodes.length) again = true; }
                else if (m.target.classList && m.target.classList.contains('modal-overlay')) hideAllIn(m.target);
            });
            if (again) scan();
        }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    }
    if (typeof window.updateLanguage === 'function') {
        var origLang = window.updateLanguage;
        window.updateLanguage = function() { var r = origLang.apply(this, arguments); relabel(); return r; };
    }
    window.msiPwEyeScan = scan;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
