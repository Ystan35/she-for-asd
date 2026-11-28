// Breadcrumbs: desktop-first navigation bar ("Home > Module [v] > Page 2 of 5") with split module link + dropdown toggle, hover & keyboard support.
(function() {
    var main = document.getElementById('main-content');
    if (!main || !window.showPage) return;
    var WORDS = {
        en: { page: 'Page', of: 'of', games: 'Games', label: 'You are here', topicsMenu: 'Topics in' },
        my: { page: 'Halaman', of: 'daripada', games: 'Permainan', label: 'Anda berada di sini', topicsMenu: 'Topik dalam' },
        zh: { page: '第', of: '/', games: '游戏', label: '你在这里', topicsMenu: '课程目录：' }
    };
    function W() { return WORDS[currentLang] || WORDS.en; }
    function T(k) { var t = translations[currentLang] || translations.en; return t[k] || translations.en[k] || ''; }

    var nav = document.createElement('nav');
    nav.id = 'msiCrumbs';
    nav.setAttribute('aria-label', 'Breadcrumb');

    var st = document.createElement('style');
    st.textContent =
        '#msiCrumbs{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px 16px;padding:6px max(20px,calc((100vw - 1040px) / 2));width:100%;max-width:none;margin:0;background:rgba(255,253,249,.96);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border-bottom:1px solid var(--nu-line,#e7dac8);box-shadow:0 1px 0 var(--nu-line,#e7dac8),0 4px 14px rgba(60,42,30,.05);min-height:56px;box-sizing:border-box;position:sticky;top:0;z-index:920;overflow:visible}' +
        '#msiCrumbs.has-open-drop,#msiCrumbs:has(li.crumb-mod.is-open,li.crumb-mod:not(.hover-dismiss):hover){z-index:1200}' +
        '#msiCrumbs ol{display:flex;align-items:center;gap:6px;list-style:none;margin:0;padding:0;min-width:0;flex:1 1 auto;flex-wrap:nowrap;overflow:visible}' +
        '#msiCrumbs li{display:flex;align-items:center;gap:6px;min-width:0;white-space:nowrap}' +
        '#msiCrumbs li+li::before{content:"\\203A";color:var(--nu-muted,#6f5846);font-weight:700;flex:none}' +
        '#msiCrumbs li:last-child{font-weight:800;color:var(--nu-ink,#3c2a1e)}' +
        '#msiCrumbs .crumb-label{display:inline-block;max-width:280px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:bottom}' +
        '#msiCrumbs .crumb-link{border:none;background:none;padding:6px 8px;min-height:36px;font:inherit;font-weight:600;color:var(--nu-green,#b5532c);text-decoration:underline;text-underline-offset:3px;cursor:pointer;border-radius:8px;max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;transition:background .15s}' +
        '#msiCrumbs .crumb-link:hover{background:var(--nu-soft,#f6ead9)}' +
        '#msiCrumbs .crumb-link:focus-visible,#msiCrumbs .crumb-toggle:focus-visible,#msiCrumbs .crumb-drop-item:focus-visible{outline:3px solid #8a4f12;outline-offset:2px}' +
        '#msiCrumbs li.crumb-mod{position:relative;overflow:visible}' +
        '#msiCrumbs .crumb-mod-wrap{display:inline-flex;align-items:center;gap:2px;border-radius:10px;border:1.5px solid transparent;padding:1px 2px;overflow:visible;transition:background .15s,border-color .15s}' +
        '#msiCrumbs li.crumb-here .crumb-mod-wrap{background:#f7e8d4;border-color:#8a4f12;color:#6b3e0d;padding:2px 4px 2px 8px}' +
        '#msiCrumbs li.crumb-here .crumb-link{color:#6b3e0d;text-decoration:none;font-weight:700;padding:4px 6px}' +
        '#msiCrumbs li.crumb-here .crumb-link:hover{background:rgba(138,79,18,.1);text-decoration:underline}' +
        '#msiCrumbs li.crumb-here .crumb-label{color:#6b3e0d;font-weight:800;padding:4px 4px 4px 2px}' +
        '#msiCrumbs .crumb-toggle{display:inline-flex;align-items:center;justify-content:center;width:32px;min-width:32px;height:32px;min-height:32px;padding:0;border:none;background:transparent;color:var(--nu-muted,#6f5846);border-radius:8px;cursor:pointer;flex:none;transition:background .15s,color .15s,transform .15s}' +
        '#msiCrumbs li.crumb-here .crumb-toggle{color:#6b3e0d}' +
        '#msiCrumbs .crumb-toggle:hover{background:rgba(181,83,44,.12);color:var(--nu-ink,#3c2a1e)}' +
        '#msiCrumbs li.crumb-here .crumb-toggle:hover{background:rgba(138,79,18,.14);color:#6b3e0d}' +
        '#msiCrumbs .crumb-toggle svg{display:block;transition:transform .15s ease}' +
        '#msiCrumbs li.crumb-mod.is-open .crumb-toggle svg{transform:rotate(180deg)}' +
        '#msiCrumbs li.crumb-step .crumb-label{background:var(--nu-soft,#f6ead9);color:var(--nu-green-dark,#933f1e);border:1px solid #e5d2ba;border-radius:8px;padding:3px 9px;font-size:13px;font-weight:700}' +
        '.crumb-drop{display:none;position:absolute;top:100%;left:0;margin-top:6px;min-width:240px;max-width:min(320px,calc(100vw - 24px));background:var(--nu-surface,#fffdf9);border:1px solid var(--nu-line,#e7dac8);border-radius:12px;box-shadow:0 4px 16px rgba(60,42,30,.1),0 1px 4px rgba(60,42,30,.06);padding:6px;z-index:1200;flex-direction:column;gap:2px;box-sizing:border-box;overflow:visible}' +
        '.crumb-drop::before{content:"";position:absolute;left:0;right:0;top:-10px;height:10px}' +
        '.crumb-drop.align-right{left:auto;right:0}' +
        '@media (hover:hover) and (pointer:fine){#msiCrumbs li.crumb-mod:not(.hover-dismiss):hover>.crumb-drop{display:flex}#msiCrumbs li.crumb-mod:not(.hover-dismiss):hover .crumb-toggle svg{transform:rotate(180deg)}}' +
        '#msiCrumbs li.crumb-mod.is-open>.crumb-drop{display:flex}' +
        '.crumb-drop-item{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;text-align:left;border:1.5px solid transparent;background:transparent;padding:10px 12px;min-height:44px;font:inherit;font-size:14px;font-weight:600;color:var(--nu-ink,#3c2a1e);cursor:pointer;border-radius:8px;white-space:normal;line-height:1.3;box-sizing:border-box;transition:background .12s}' +
        '.crumb-drop-item:hover{background:var(--nu-soft,#f6ead9)}' +
        '.crumb-drop-item.cur{background:#f7e8d4;color:#6b3e0d;font-weight:800;border-color:#8a4f12}' +
        '.crumb-drop-item.cur::after{content:"✓";font-weight:800;flex:none}' +
        '.crumb-drop-sep{height:1px;background:var(--nu-line,#e7dac8);margin:4px 6px}' +
        '.crumb-drop-games{color:var(--nu-green,#b5532c);font-weight:700}' +
        '#main-content>div[id]:not(#feedbackPopup):not(#recBar):not(#setupWizard):not([id*="Modal"]):not([id*="opup"]){min-height:calc(100vh - 56px)!important}' +
        '@media(max-width:600px){#msiCrumbs{padding:8px 12px;font-size:13px;gap:6px}#msiCrumbs ol{flex-wrap:wrap;row-gap:6px}#msiCrumbs li{white-space:normal}#msiCrumbs .crumb-label,#msiCrumbs .crumb-link{max-width:200px}#msiCrumbs li.crumb-step .crumb-label{font-size:12px;padding:2px 8px}}';
    document.head.appendChild(st);
    main.insertBefore(nav, main.firstChild);

    var PAGE_SUB = {}, PAGE_IDX = {};
    function index() {
        var sp = window.msiSubPages || {};
        Object.keys(sp).forEach(function(sub) {
            sp[sub].forEach(function(p, i) {
                [p, p.replace(/Page(\d*)$/, '$1')].forEach(function(k) { PAGE_SUB[k] = sub; PAGE_IDX[k] = i; });
            });
        });
    }
    function heading(pageId) {
        var el = document.getElementById(pageId) || document.getElementById(pageId + 'Page');
        var h = el && el.querySelector('h1,h2');
        return h ? h.textContent.replace(/\s+/g, ' ').trim() : '';
    }
    function syncDropLayer() {
        var active = nav.querySelector('li.crumb-mod.is-open') || nav.querySelector('li.crumb-mod:not(.hover-dismiss):hover');
        nav.classList.toggle('has-open-drop', !!active);
    }
    function closeAllDrops() {
        nav.querySelectorAll('li.crumb-mod.is-open').forEach(function(li) {
            li.classList.remove('is-open');
            var t = li.querySelector('.crumb-toggle');
            if (t) t.setAttribute('aria-expanded', 'false');
        });
        syncDropLayer();
    }
    window.msiCloseCrumbDrops = closeAllDrops;

    function alignDrop(li, drop) {
        if (!drop) return;
        drop.classList.remove('align-right');
        var rect = drop.getBoundingClientRect();
        if (rect.width && rect.right > window.innerWidth - 12) {
            drop.classList.add('align-right');
        }
    }

    function openDrop(li, focusIndex) {
        if (typeof window.msiCloseLangDrop === 'function') window.msiCloseLangDrop();
        closeAllDrops();
        li.classList.remove('hover-dismiss');
        li.classList.add('is-open');
        syncDropLayer();
        var toggle = li.querySelector('.crumb-toggle');
        if (toggle) toggle.setAttribute('aria-expanded', 'true');
        var drop = li.querySelector('.crumb-drop');
        alignDrop(li, drop);
        if (typeof focusIndex === 'number' && drop) {
            var items = drop.querySelectorAll('button.crumb-drop-item');
            if (items.length) {
                var idx = ((focusIndex % items.length) + items.length) % items.length;
                items[idx].focus();
            }
        }
    }

    function closeDrop(li, dismissHover) {
        li.classList.remove('is-open');
        if (dismissHover) li.classList.add('hover-dismiss');
        syncDropLayer();
        var toggle = li.querySelector('.crumb-toggle');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
    }

    function chevronSvg() {
        return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    }

    function subLabel(m, sub) {
        var items = (window.subModulesData && subModulesData[m] && subModulesData[m].items) || [];
        for (var k = 0; k < items.length; k++) {
            if (items[k].id === sub) return T(items[k].titleKey) || (items[k].title || items[k].id).replace(/^\S+\s/, '');
        }
        return '';
    }

    function render(pageId) {
        if (!PAGE_SUB.__done) { index(); PAGE_SUB.__done = 1; }
        var crumbs = [{ label: '🏠 ' + T('home'), go: function() { showPage('welcome'); } }], mod = Number(currentModuleId) || 0;
        function moduleCrumb(m) { return { label: T('module' + m), mod: m, go: function() { renderSubModules(m); } }; }
        if (pageId === 'welcome') crumbs = [{ label: '🏠 ' + T('home') }];
        else if (pageId === 'contents') crumbs.push({ label: T('contents') });
        else if (pageId === 'subModule') { if (mod) crumbs.push({ label: T('module' + mod), mod: mod }); }
        else if (pageId === 'gamesList') { crumbs.push(moduleCrumb(mod)); crumbs.push({ label: T('gamesCard') || W().games }); }
        else if (pageId === 'gamePlay') {
            var g = window.msiGames && msiGames.current();
            if (g) { crumbs.push(moduleCrumb(g.module)); crumbs.push({ label: T('gamesCard') || W().games, go: function() { msiGames.showList(g.module); } }); crumbs.push({ label: g.icon + ' ' + T(g.titleKey) }); }
        } else if (PAGE_SUB[pageId] !== undefined) {
            var sub = PAGE_SUB[pageId], m = Number(sub.split('-')[0]);
            crumbs.push(moduleCrumb(m));
            var subName = subLabel(m, sub);
            if (subName) crumbs.push({ label: subName });
        } else { var h = heading(pageId); if (h) crumbs.push({ label: h }); }

        var curMod = Number(currentModuleId) || (PAGE_SUB[pageId] ? Number(PAGE_SUB[pageId].split('-')[0]) : 0) || 0;
        var curSub = PAGE_SUB[pageId] || '';
        var inGames = pageId === 'gamesList' || pageId === 'gamePlay';
        var ol = document.createElement('ol');

        crumbs.forEach(function(c, i) {
            var li = document.createElement('li'), last = i === crumbs.length - 1;
            if (c.isStep) li.classList.add('crumb-step');

            if (c.mod !== undefined) {
                li.classList.add('crumb-mod');
                if (c.mod === curMod) li.classList.add('crumb-here');
                var wrap = document.createElement('span');
                wrap.className = 'crumb-mod-wrap';

                if (c.go && !last) {
                    var link = document.createElement('button');
                    link.type = 'button';
                    link.className = 'crumb-link';
                    link.textContent = c.label;
                    link.onclick = function() { closeAllDrops(); c.go(); };
                    wrap.appendChild(link);
                } else {
                    var lbl = document.createElement('span');
                    lbl.className = 'crumb-label';
                    lbl.textContent = c.label;
                    if (last) lbl.setAttribute('aria-current', 'page');
                    wrap.appendChild(lbl);
                }

                var dropId = 'msiCrumbDrop-' + c.mod + '-' + i;
                var toggle = document.createElement('button');
                toggle.type = 'button';
                toggle.className = 'crumb-toggle';
                toggle.setAttribute('aria-haspopup', 'menu');
                toggle.setAttribute('aria-expanded', 'false');
                toggle.setAttribute('aria-controls', dropId);
                toggle.setAttribute('aria-label', W().topicsMenu + ' ' + c.label);
                toggle.innerHTML = chevronSvg();
                wrap.appendChild(toggle);

                li.appendChild(wrap);
                var drop = buildSubDropdown(c.mod, curSub, inGames && curMod === c.mod, dropId, c.label);
                li.appendChild(drop);

                toggle.addEventListener('click', function(e) {
                    e.stopPropagation();
                    if (li.classList.contains('is-open')) closeDrop(li, false);
                    else openDrop(li);
                });
                toggle.addEventListener('keydown', function(e) {
                    if (e.key === 'ArrowDown') { e.preventDefault(); openDrop(li, 0); }
                    else if (e.key === 'ArrowUp') { e.preventDefault(); openDrop(li, -1); }
                    else if (e.key === 'Escape') { e.preventDefault(); closeDrop(li, true); }
                });
                drop.addEventListener('keydown', function(e) {
                    var items = Array.prototype.slice.call(drop.querySelectorAll('button.crumb-drop-item'));
                    var idx = items.indexOf(document.activeElement);
                    if (!items.length) return;
                    if (e.key === 'ArrowDown') { e.preventDefault(); items[(idx + 1) % items.length].focus(); }
                    else if (e.key === 'ArrowUp') { e.preventDefault(); items[(idx - 1 + items.length) % items.length].focus(); }
                    else if (e.key === 'Home') { e.preventDefault(); items[0].focus(); }
                    else if (e.key === 'End') { e.preventDefault(); items[items.length - 1].focus(); }
                    else if (e.key === 'Escape') { e.preventDefault(); closeDrop(li, true); toggle.focus(); }
                    else if (e.key === 'Tab') { closeDrop(li, false); }
                });
                li.addEventListener('mouseenter', function() { alignDrop(li, drop); syncDropLayer(); });
                li.addEventListener('mouseleave', function() { li.classList.remove('hover-dismiss'); syncDropLayer(); });
            } else if (c.go && !last) {
                var b = document.createElement('button');
                b.type = 'button';
                b.className = 'crumb-link';
                b.textContent = c.label;
                b.onclick = function() { closeAllDrops(); c.go(); };
                li.appendChild(b);
            } else {
                var span = document.createElement('span');
                span.className = 'crumb-label';
                span.textContent = c.label;
                if (last) span.setAttribute('aria-current', 'page');
                li.appendChild(span);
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
        syncCrumbsHeight();
    }

    function syncCrumbsHeight() {
        var h = nav.offsetHeight || 56;
        document.documentElement.style.setProperty('--crumbs-h', h + 'px');
    }

    // Alternative navigation menu for a module: clean list of visible topics + module Games entry.
    function buildSubDropdown(mod, curSub, isGamesActive, dropId, modLabel) {
        var wrap = document.createElement('div');
        wrap.id = dropId;
        wrap.className = 'crumb-drop';
        wrap.setAttribute('role', 'menu');
        wrap.setAttribute('aria-label', W().topicsMenu + ' ' + modLabel);
        var items = (window.subModulesData && subModulesData[mod] && subModulesData[mod].items) || [];
        items.forEach(function(it) {
            var mode = typeof msiTopicMode === 'function' ? msiTopicMode(it.id) : 'show';
            if (mode === 'hide') return;
            var b = document.createElement('button');
            b.type = 'button';
            b.setAttribute('role', 'menuitem');
            b.className = 'crumb-drop-item' + (it.id === curSub ? ' cur' : '');
            if (it.id === curSub) b.setAttribute('aria-current', 'page');
            b.textContent = T(it.titleKey) || (it.title || it.id).replace(/^\S+\s/, '');
            b.onclick = function() { closeAllDrops(); openSubModule(it.id); };
            wrap.appendChild(b);
        });

        var hasGames = window.msiGames && typeof msiGames.listFor === 'function' && msiGames.listFor(mod).length > 0;
        if (hasGames) {
            if (wrap.children.length) {
                var sep = document.createElement('div');
                sep.className = 'crumb-drop-sep';
                sep.setAttribute('role', 'separator');
                wrap.appendChild(sep);
            }
            var gb = document.createElement('button');
            gb.type = 'button';
            gb.setAttribute('role', 'menuitem');
            gb.className = 'crumb-drop-item crumb-drop-games' + (isGamesActive ? ' cur' : '');
            if (isGamesActive) gb.setAttribute('aria-current', 'page');
            gb.textContent = T('gamesCard') || W().games;
            gb.onclick = function() { closeAllDrops(); msiGames.showList(mod); };
            wrap.appendChild(gb);
        }

        if (!wrap.children.length) {
            var e = document.createElement('span');
            e.className = 'crumb-drop-item';
            e.textContent = '—';
            wrap.appendChild(e);
        }
        return wrap;
    }

    document.addEventListener('click', function(e) {
        if (!e.target.closest || !e.target.closest('#msiCrumbs li.crumb-mod')) closeAllDrops();
    });
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') closeAllDrops();
    });

    var origShow = window.showPage;
    window.showPage = function(id) { var r = origShow.apply(this, arguments); render(id); return r; };
    var origLang = window.updateLanguage;
    window.updateLanguage = function() { var r = origLang.apply(this, arguments); render(currentPage); return r; };
    window.addEventListener('resize', syncCrumbsHeight);
    if (window.ResizeObserver) { try { new ResizeObserver(syncCrumbsHeight).observe(nav); } catch (e) {} }
    render(currentPage);
})();
