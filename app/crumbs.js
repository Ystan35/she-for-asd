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
    st.textContent = '#msiCrumbs{display:flex;align-items:center;gap:6px;padding:14px 16px 0;max-width:1040px;margin:0 auto;font-size:15px;color:#4A5568;min-height:34px}' +
        '#msiCrumbs ol{display:flex;align-items:center;gap:6px;list-style:none;margin:0;padding:0;min-width:0;flex-wrap:nowrap}#msiCrumbs li{display:flex;align-items:center;gap:6px;min-width:0;white-space:nowrap}' +
        '#msiCrumbs li+li::before{content:"\\203A";color:#718096;font-weight:700}#msiCrumbs li:last-child{overflow:hidden;text-overflow:ellipsis;font-weight:800;color:#1A202C}' +
        '#msiCrumbs button{border:none;background:none;padding:6px 4px;min-height:32px;font:inherit;color:#1565C0;text-decoration:underline;cursor:pointer;border-radius:6px}' +
        '#main-content>div[id]:not(#feedbackPopup):not(#recBar):not(#setupWizard):not([id*="Modal"]):not([id*="opup"]){min-height:calc(100vh - 48px)!important}' + // pages are one screen tall; the bar above them must not push them past it
        '@media(max-width:600px){#msiCrumbs{padding-right:150px;font-size:13px}#msiCrumbs ol{flex-wrap:wrap;row-gap:0}#msiCrumbs li{white-space:normal}#msiCrumbs li:last-child{white-space:normal;overflow:visible}}';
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
        var crumbs = [{ label: '🏠 ' + T('home'), go: function() { showPage('welcome'); } }], mod = Number(currentModuleId) || 0;
        function moduleCrumb(m) { return { label: T('module' + m), go: function() { renderSubModules(m); } }; }
        if (pageId === 'welcome') crumbs = [{ label: '🏠 ' + T('home') }];
        else if (pageId === 'contents') crumbs.push({ label: T('contents') });
        else if (pageId === 'subModule') { if (mod) crumbs.push({ label: T('module' + mod) }); }
        else if (pageId === 'gamesList') { crumbs.push(moduleCrumb(mod)); crumbs.push({ label: W().games }); }
        else if (pageId === 'gamePlay') {
            var g = window.msiGames && msiGames.current();
            if (g) { crumbs.push(moduleCrumb(g.module)); crumbs.push({ label: W().games, go: function() { msiGames.showList(g.module); } }); crumbs.push({ label: g.icon + ' ' + T(g.titleKey) }); }
        } else if (PAGE_SUB[pageId] !== undefined) {
            var sub = PAGE_SUB[pageId], m = Number(sub.split('-')[0]), n = (window.msiSubPages[sub] || []).length;
            crumbs.push(moduleCrumb(m)); crumbs.push({ label: T('sub' + sub.replace('-', '_')) });
            if (n > 1) crumbs.push({ label: W().page + ' ' + (PAGE_IDX[pageId] + 1) + ' ' + W().of + ' ' + n });
        } else { var h = heading(pageId); if (h) crumbs.push({ label: h }); }
        var ol = document.createElement('ol');
        crumbs.forEach(function(c, i) {
            var li = document.createElement('li'), last = i === crumbs.length - 1;
            if (c.go && !last) { var b = document.createElement('button'); b.type = 'button'; b.textContent = c.label; b.onclick = c.go; li.appendChild(b); }
            else { li.textContent = c.label; if (last) li.setAttribute('aria-current', 'page'); }
            ol.appendChild(li);
        });
        nav.innerHTML = ''; nav.appendChild(ol); nav.setAttribute('aria-label', W().label);
    }
    var origShow = window.showPage;
    window.showPage = function(id) { var r = origShow.apply(this, arguments); render(id); return r; };
    var origLang = window.updateLanguage;
    window.updateLanguage = function() { var r = origLang.apply(this, arguments); render(currentPage); return r; };
    render(currentPage);
})();
