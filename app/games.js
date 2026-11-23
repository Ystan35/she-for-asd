// Mini-game engine for My Safety Island. A game is a data entry; a template draws it.
// Rules: tap only, no timers, no fail state. 1st wrong tap = hint, 2nd wrong tap = reveal the right answer.
// Design: docs/superpowers/specs/2026-11-23-more-games-design.md
(function() {
    var games = [], templates = {}, play = null, listModule = 2;

    var STR = {
        en: { gamesCard: 'Games', gamesCardSub: 'Practise with fun games', gamesListTitle: 'Games', gamesBack: 'Back', gamesAgain: 'Play again', gamesDone: 'Well done!', gamesHint: 'Try again. Look at the picture.', gamesOf: 'of' },
        my: { gamesCard: 'Permainan', gamesCardSub: 'Berlatih dengan permainan yang menyeronokkan', gamesListTitle: 'Permainan', gamesBack: 'Kembali', gamesAgain: 'Main lagi', gamesDone: 'Bagus!', gamesHint: 'Cuba lagi. Lihat gambar itu.', gamesOf: 'daripada' },
        zh: { gamesCard: '游戏', gamesCardSub: '用有趣的游戏来练习', gamesListTitle: '游戏', gamesBack: '返回', gamesAgain: '再玩一次', gamesDone: '做得好！', gamesHint: '再试一次。看看图片。', gamesOf: '共' }
    };
    window.msiGamesAddStrings = function(s) { Object.keys(s).forEach(function(l) { Object.assign(translations[l], s[l]); }); };
    msiGamesAddStrings(STR);

    function t(k) { var T = translations[currentLang] || translations.en; return T[k] || translations.en[k] || k; }
    function el(id) { return document.getElementById(id); }

    function nextStep(wrongSoFar, correct) { return correct ? 'correct' : (wrongSoFar >= 1 ? 'reveal' : 'hint'); }
    function register(g) { games.push(g); }
    function listFor(m) { return games.filter(function(g) { return g.module === m; }); }
    function find(id) { return games.filter(function(g) { return g.id === id; })[0]; }

    function speakBtn(text) {
        var b = document.createElement('button');
        b.textContent = '🔊'; b.setAttribute('aria-label', t('msiListen'));
        b.style.cssText = 'min-width:48px;min-height:48px;border:none;border-radius:50%;background:white;font-size:20px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.15);';
        b.onclick = function(e) { e.stopPropagation(); speak(text); };
        return b;
    }

    function renderList() {
        var host = el('gamesList'), md = subModulesData[listModule];
        host.innerHTML = '';
        el('gamesListTitle').textContent = '🎮 ' + t('gamesListTitle') + ' · ' + (t(md.titleKey) || md.title);
        el('gamesBackText').textContent = t('gamesBack');
        listFor(listModule).forEach(function(g) {
            var b = document.createElement('button');
            b.className = 'game-card'; b.setAttribute('aria-label', t(g.titleKey));
            b.style.cssText = 'display:flex;align-items:center;gap:12px;min-height:64px;padding:14px 18px;border:none;border-radius:14px;background:white;font-size:16px;font-weight:700;color:#1565C0;text-align:left;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.1);';
            var i = document.createElement('span'); i.style.fontSize = '30px'; i.textContent = g.icon;
            var s = document.createElement('span'); s.textContent = t(g.titleKey);
            b.appendChild(i); b.appendChild(s);
            b.onclick = function() { open(g.id); };
            host.appendChild(b);
        });
    }

    function updateDots() {
        var n = play.round.items.length, d = Object.keys(play.done).length;
        el('gameDots').textContent = Math.min(d + 1, n) + ' ' + t('gamesOf') + ' ' + n;
    }

    function finish() {
        var r = el('gameResult');
        r.innerHTML = '';
        var h = document.createElement('div'); h.textContent = '⭐ ' + t('gamesDone'); h.style.cssText = 'font-size:24px;font-weight:800;color:#2E7D32;margin:16px 0;';
        var again = document.createElement('button'); again.textContent = t('gamesAgain');
        again.style.cssText = 'min-height:48px;padding:12px 28px;border:none;border-radius:30px;background:#1976D2;color:white;font-size:16px;font-weight:700;cursor:pointer;';
        var g = play.g; again.onclick = function() { open(g.id); };
        r.appendChild(h); r.appendChild(again);
        speak(t('gamesDone'));
    }

    function api(p) {
        return {
            isDone: function(id) { return !!p.done[id]; },
            answer: function(id, correct) {
                if (p.done[id]) return null; // double taps on a finished item count once
                var w = p.wrong[id] || 0, step = nextStep(w, correct);
                if (!correct) p.wrong[id] = w + 1;
                if (window.msiRecord) msiRecord('g:' + p.g.id, id, correct);
                el('gameHint').textContent = step === 'hint' ? t('gamesHint') : '';
                if (step !== 'hint') {
                    p.done[id] = 1; updateDots();
                    if (Object.keys(p.done).length >= p.round.items.length) finish();
                }
                return step;
            }
        };
    }

    function renderPlay() {
        var p = play, host = el('gamePlayHost');
        host.innerHTML = '';
        el('gamePlayBackText').textContent = t('gamesBack');
        el('gameHint').textContent = ''; el('gameResult').innerHTML = '';
        if (!p) { el('gamePlayTitle').textContent = '🎮 ' + t('gamesListTitle'); el('gameDots').textContent = ''; el('gamePrompt').innerHTML = ''; return; }
        el('gamePlayTitle').textContent = p.g.icon + ' ' + t(p.g.titleKey);
        var pr = el('gamePrompt'); pr.innerHTML = '';
        var txt = document.createElement('span'); txt.textContent = t(p.round.promptKey);
        pr.appendChild(txt); pr.appendChild(speakBtn(t(p.round.promptKey)));
        updateDots();
        templates[p.g.type](host, p.round, api(p));
        if (Object.keys(p.done).length >= p.round.items.length) finish();
    }

    function open(id) {
        var g = find(id);
        play = { g: g, round: g.build(), wrong: {}, done: {} };
        showPage('gamePlay');
    }

    // Keep language switches live on the games pages.
    var origLang = window.updateLanguage;
    window.updateLanguage = function() {
        var r = origLang.apply(this, arguments);
        if (currentPage === 'gamesList') renderList(); else if (currentPage === 'gamePlay') renderPlay();
        return r;
    };

    window.msiGames = {
        games: games, templates: templates, nextStep: nextStep, register: register, listFor: listFor, open: open,
        title: function(id) { var g = find(id); return g ? g.icon + ' ' + t(g.titleKey) : id; },
        showList: function(m) { listModule = m; showPage('gamesList'); },
        renderList: renderList, renderPlay: renderPlay,
        backFromList: function() { renderSubModules(listModule); },
        backFromPlay: function() { play ? msiGames.showList(play.g.module) : msiGames.showList(listModule); },
        addCard: function(listEl, moduleId) {
            if (!listFor(moduleId).length) return;
            var c = document.createElement('div');
            c.id = 'gamesCard'; c.className = 'submenu-card';
            c.style.cssText = 'background:linear-gradient(145deg,#FFB300,#FFA000);padding:18px 20px;border-radius:14px;cursor:pointer;box-shadow:0 4px 15px rgba(255,160,0,.4);display:flex;align-items:center;gap:15px;';
            c.innerHTML = '<div style="font-size:30px;">🎮</div><div><span style="font-size:14px;font-weight:700;color:white;">' + t('gamesCard') + '</span><div style="font-size:12px;color:white;opacity:.9;">' + t('gamesCardSub') + '</div></div>';
            c.onclick = function() { msiGames.showList(moduleId); };
            listEl.appendChild(c);
        }
    };

    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
    var st = document.createElement('style');
    st.textContent = '@keyframes gshake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}' +
        '@keyframes gpulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}.g-shake{animation:gshake .35s}.g-pulse{animation:gpulse .8s 2}' +
        '.sort-card.selected{outline:4px solid #1976D2}.sort-card.done{opacity:.35;pointer-events:none}';
    document.head.appendChild(st);

    // ---- Sort: tap a picture, then tap its bucket ----
    msiGamesAddStrings({
        en: { sortPrompt: 'Is it Green, Yellow or Red? Tap the picture, then tap the colour.', sortGreen: 'Green', sortYellow: 'Yellow', sortRed: 'Red', gamesPicture: 'Picture', game21Title: 'Green, Yellow or Red?' },
        my: { sortPrompt: 'Hijau, Kuning atau Merah? Sentuh gambar, kemudian sentuh warna.', sortGreen: 'Hijau', sortYellow: 'Kuning', sortRed: 'Merah', gamesPicture: 'Gambar', game21Title: 'Hijau, Kuning atau Merah?' },
        zh: { sortPrompt: '是绿灯、黄灯还是红灯？先点图片，再点颜色。', sortGreen: '绿灯', sortYellow: '黄灯', sortRed: '红灯', gamesPicture: '图片', game21Title: '绿灯、黄灯还是红灯？' }
    });
    var BUCKET = { green: ['🟢', '#43A047', 'sortGreen'], yellow: ['🟡', '#F9A825', 'sortYellow'], red: ['🔴', '#E53935', 'sortRed'] };
    templates.sort = function(host, round, api) {
        var selected = null, cardEls = {};
        var grid = document.createElement('div');
        grid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px;';
        round.cards.forEach(function(c) {
            var b = document.createElement('button');
            b.className = 'sort-card' + (api.isDone(c.image) ? ' done' : '');
            b.dataset.id = c.image; b.dataset.answer = c.answer; b.setAttribute('aria-label', t('gamesPicture'));
            b.style.cssText = 'min-height:120px;padding:6px;border:none;border-radius:12px;background:white;cursor:pointer;';
            b.innerHTML = '<img src="' + c.image + '" alt="" style="width:100%;height:110px;object-fit:contain;">';
            b.onclick = function() {
                if (api.isDone(c.image)) return;
                Object.keys(cardEls).forEach(function(k) { cardEls[k].classList.remove('selected'); });
                selected = c; b.classList.add('selected');
            };
            cardEls[c.image] = b; grid.appendChild(b);
        });
        var row = document.createElement('div');
        row.style.cssText = 'display:flex;gap:8px;';
        round.buckets.forEach(function(k) {
            var d = BUCKET[k], b = document.createElement('button');
            b.className = 'sort-bucket'; b.dataset.bucket = k; b.setAttribute('aria-label', t(d[2]));
            b.style.cssText = 'flex:1;min-height:64px;border:none;border-radius:12px;background:' + d[1] + ';color:white;font-size:16px;font-weight:800;cursor:pointer;';
            b.textContent = d[0] + ' ' + t(d[2]);
            b.onclick = function() {
                if (!selected) return;
                var c = selected, step = api.answer(c.image, c.answer === k), el0 = cardEls[c.image];
                if (step === 'hint') { el0.classList.remove('g-shake'); void el0.offsetWidth; el0.classList.add('g-shake'); return; }
                if (!step) return;
                el0.classList.remove('selected'); el0.classList.add('done'); selected = null;
                if (step === 'reveal') { var rb = row.querySelector('[data-bucket="' + c.answer + '"]'); rb.classList.add('g-pulse'); }
            };
            row.appendChild(b);
        });
        host.appendChild(grid); host.appendChild(row);
    };
    register({
        id: '2-1-sort', module: 2, type: 'sort', titleKey: 'game21Title', icon: '🚦',
        build: function() {
            // 2 of each colour, minus one at random: 5 cards, every colour appears
            var pool = [];
            ['green', 'yellow', 'red'].forEach(function(k) { pool = pool.concat(shuffle(scenarioData.filter(function(s) { return s.answer === k; })).slice(0, 2)); });
            pool.splice(Math.floor(Math.random() * pool.length), 1);
            return { promptKey: 'sortPrompt', items: pool.map(function(s) { return s.image; }), cards: shuffle(pool), buckets: ['green', 'yellow', 'red'] };
        }
    });
})();
