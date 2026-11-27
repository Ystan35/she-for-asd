// Breadcrumbs: one line at the top of every page, "Home > Module > Topic > Page 2 of 5", so a child (or helper) always sees where they are.
(function() {
    var main = document.getElementById('main-content');
    if (!main || !window.showPage) return;
    var WORDS = {
        en: { page: 'Page', of: 'of', games: 'Games', label: 'You are here' },
        my: { page: 'Halaman', of: 'daripada', games: 'Permainan', label: 'Anda berada di sini' },
        zh: { page: '第', of: '/', games: '游戏', label: '你在这里' }
    };
    function W() { return WORDS[currentLang] || WORDS.en; }
    function T(k) { var t = translations[currentLang] || translations.en; return t[k] || translations.en[k] || ''; }
    var nav = document.createElement('nav');
    nav.id = 'msiCrumbs'; nav.setAttribute('aria-label', 'Breadcrumb');
    var st = document.createElement('style');
    st.textContent = '#msiCrumbs{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;padding:10px 20px;max-width:1080px;margin:0 auto;background:var(--nu-surface,#fff);border-bottom:1px solid var(--nu-line,#e3e7df);min-height:52px;box-sizing:border-box}' +
        '#msiCrumbs ol{display:flex;align-items:center;gap:6px;list-style:none;margin:0;padding:0;min-width:0;flex-wrap:nowrap}#msiCrumbs li{display:flex;align-items:center;gap:6px;min-width:0;white-space:nowrap}' +
        '#msiCrumbs li+li::before{content:"\\203A";color:#718096;font-weight:700}#msiCrumbs li:last-child{overflow:hidden;text-overflow:ellipsis;font-weight:800;color:#1A202C}' +
        '#msiCrumbs button{border:none;background:none;padding:4px 6px;min-height:32px;font:inherit;color:#1565C0;text-decoration:underline;cursor:pointer;border-radius:6px}' +
        '#msiCrumbs li.crumb-here{background:#f7e8d4;border:1.5px solid #8a4f12;border-radius:10px;padding:2px 8px;color:#6b3e0d;font-weight:700}' +
        '#msiCrumbs li.crumb-here button{color:#6b3e0d;text-decoration:none;font-weight:700}' +
        '#msiCrumbs li.crumb-mod{position:relative}' +
        '.crumb-drop{display:none;position:absolute;top:100%;left:0;margin-top:6px;min-width:220px;background:#fff;border:1px solid var(--nu-line,#e3e7df);border-radius:12px;box-shadow:0 12px 32px rgba(41,62,56,.18);padding:6px;z-index:1100;flex-direction:column;gap:2px}' +
        '#msiCrumbs li.crumb-mod:hover .crumb-drop,#msiCrumbs li.crumb-mod:focus-within .crumb-drop{display:flex}' +
        '.crumb-drop-item{display:block;width:100%;text-align:left;border:none;background:none;padding:10px 12px;min-height:44px;font:inherit;font-size:14px;font-weight:600;color:#293e38;cursor:pointer;border-radius:8px}' +
        '.crumb-drop-item:hover{background:var(--nu-soft,#edf3e9)}' +
        '.crumb-drop-item.cur{background:#f7e8d4;color:#6b3e0d;font-weight:800;border:1.5px solid #8a4f12}' +
        '#main-content>div[id]:not(#feedbackPopup):not(#recBar):not(#setupWizard):not([id*="Modal"]):not([id*="opup"]){min-height:calc(100vh - 52px)!important}' +
        '@media(max-width:600px){#msiCrumbs{padding:8px 12px;font-size:13px}#msiCrumbs ol{flex-wrap:wrap;row-gap:0}#msiCrumbs li{white-space:normal}#msiCrumbs li:last-child{white-space:normal;overflow:visible}}';
    document.head.appendChild(st);
    main.insertBefore(nav, main.firstChild);

    var PAGE_SUB = {}, PAGE_IDX = {};
    function index() {
        var sp = window.msiSubPages || {};
        Object.keys(sp).forEach(function(sub) { sp[sub].forEach(function(p, i) { [p, p.replace(/Page(\d*)$/, '$1')].forEach(function(k) { PAGE_SUB[k] = sub; PAGE_IDX[k] = i; }); }); });
    }
    function heading(pageId) {
        var el = document.getElementById(pageId) || document.getElementById(pageId + 'Page');
        var h = el && el.querySelector('h1,h2');
        return h ? h.textContent.replace(/\s+/g, ' ').trim() : '';
    }
    function render(pageId) {
        if (!PAGE_SUB.__done) { index(); PAGE_SUB.__done = 1; }
        // Two-level bar: Home › Module. The current submodule lives in the module crumb's
        // hover dropdown (highlighted), not as a third crumb. Deeper pages still show a
        // trailing crumb for where they are (games, page numbers) but the module crumb
        // is always the dropdown into its submodules.
        var crumbs = [{ label: '🏠 ' + T('home'), go: function() { showPage('welcome'); } }], mod = Number(currentModuleId) || 0;
        function moduleCrumb(m) { return { label: T('module' + m), mod: m, go: function() { renderSubModules(m); } }; }
        if (pageId === 'welcome') crumbs = [{ label: '🏠 ' + T('home') }];
        else if (pageId === 'contents') crumbs.push({ label: T('contents') });
        else if (pageId === 'subModule') { if (mod) crumbs.push({ label: T('module' + mod), mod: mod }); }
        else if (pageId === 'gamesList') { crumbs.push(moduleCrumb(mod)); crumbs.push({ label: W().games }); }
        else if (pageId === 'gamePlay') {
            var g = window.msiGames && msiGames.current();
            if (g) { crumbs.push(moduleCrumb(g.module)); crumbs.push({ label: W().games, go: function() { msiGames.showList(g.module); } }); crumbs.push({ label: g.icon + ' ' + T(g.titleKey) }); }
        } else if (PAGE_SUB[pageId] !== undefined) {
            var sub = PAGE_SUB[pageId], m = Number(sub.split('-')[0]), n = (window.msiSubPages[sub] || []).length;
            crumbs.push(moduleCrumb(m));
            if (n > 1) crumbs.push({ label: W().page + ' ' + (PAGE_IDX[pageId] + 1) + ' ' + W().of + ' ' + n });
        } else { var h = heading(pageId); if (h) crumbs.push({ label: h }); }
        var curMod = Number(currentModuleId) || (PAGE_SUB[pageId] ? Number(PAGE_SUB[pageId].split('-')[0]) : 0) || 0;
        var curSub = PAGE_SUB[pageId] || '';
        var ol = document.createElement('ol');
        crumbs.forEach(function(c, i) {
            var li = document.createElement('li'), last = i === crumbs.length - 1;
            if (c.go && !last) { var b = document.createElement('button'); b.type = 'button'; b.textContent = c.label; b.onclick = c.go; li.appendChild(b); }
            else { li.textContent = c.label; if (last) li.setAttribute('aria-current', 'page'); }
            // the module crumb gets the here-marker and a hover dropdown of its submodules
            if (c.mod !== undefined) {
                li.classList.add('crumb-mod');
                if (c.mod === curMod) li.classList.add('crumb-here');
                li.appendChild(buildSubDropdown(c.mod, curSub));
            }
            ol.appendChild(li);
        });
        var existingBar = nav.querySelector('#msiAssistBar');
        if (existingBar) {
            var stales = existingBar.querySelectorAll('#msiPrevStep, #msiNextStep, .msi-assist-steps, .msi-step-btns');
            for (var s = 0; s < stales.length; s++) stales[s].remove();
        }
        nav.innerHTML = '';
        nav.appendChild(ol);
        if (existingBar) nav.appendChild(existingBar);
        nav.setAttribute('aria-label', W().label);
    }

    // Dropdown listing one module's submodules; the one in use is highlighted.
    // Shown on hover/focus of the module crumb, hidden on leave; keyboard users tab into it.
    function buildSubDropdown(mod, curSub) {
        var wrap = document.createElement('div');
        wrap.className = 'crumb-drop';
        var items = (window.subModulesData && subModulesData[mod] && subModulesData[mod].items) || [];
        items.forEach(function(it) {
            var mode = typeof msiTopicMode === 'function' ? msiTopicMode(it.id) : 'show';
            if (mode === 'hide') return;
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'crumb-drop-item' + (it.id === curSub ? ' cur' : '');
            if (it.id === curSub) b.setAttribute('aria-current', 'page');
            b.textContent = T(it.titleKey) || (it.title || it.id).replace(/^\S+\s/, '');
            b.onclick = function() { openSubModule(it.id); };
            wrap.appendChild(b);
        });
        if (!wrap.children.length) { var e = document.createElement('span'); e.className = 'crumb-drop-item'; e.textContent = '—'; wrap.appendChild(e); }
        return wrap;
    }
    var origShow = window.showPage;
    window.showPage = function(id) { var r = origShow.apply(this, arguments); render(id); return r; };
    var origLang = window.updateLanguage;
    window.updateLanguage = function() { var r = origLang.apply(this, arguments); render(currentPage); return r; };
    render(currentPage);
})();
