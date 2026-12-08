// Password fields: hidden by default, with an eye button inside the field to show or hide what was typed.
// Fields that only had a placeholder ("Enter password") get a clear hint label above the field instead,
// because a placeholder disappears as soon as the parent starts typing.
// Works for fields that exist at load and for fields drawn later (setup wizard re-renders).
(function() {
    var L = {
        en: { show: 'Show password', hide: 'Hide password',
              enter: 'Type the parent password', create: 'Create a password', again: 'Type the same password again' },
        my: { show: 'Tunjuk kata laluan', hide: 'Sembunyi kata laluan',
              enter: 'Taip kata laluan ibu bapa', create: 'Cipta kata laluan', again: 'Taip kata laluan yang sama sekali lagi' },
        zh: { show: '显示密码', hide: '隐藏密码',
              enter: '输入家长密码', create: '设置密码', again: '再输入一次同样的密码' }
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
        // Clear hint above the field when the field had no visible label
        var key = HINT[input.id];
        if (key && !input.closest('label') && !document.querySelector('label[for="' + input.id + '"]')) {
            var hint = document.createElement('label');
            hint.className = 'pw-hint';
            hint.htmlFor = input.id;
            hint.setAttribute('data-pw-hint', key);
            hint.textContent = t(key);
            input.parentNode.insertBefore(hint, input);
            input.removeAttribute('placeholder');
        }
        var wrap = document.createElement('span');
        wrap.className = 'pw-wrap';
        input.parentNode.insertBefore(wrap, input);
        wrap.appendChild(input);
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
        el.querySelectorAll('input[data-pw-eye]').forEach(function(i) { if (i.type === 'text') setShown(i, false); });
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
