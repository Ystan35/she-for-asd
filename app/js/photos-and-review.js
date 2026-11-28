(function() {
    // Only everyday, fully clothed, non-abuse scenes can be replaced. Body, toilet, shower, puberty and red/yellow-light pictures stay as drawings.
    var OK = [
        /^1\.2 (bedroom|classtoom|eating|living room|telling)\./,
        /^2\.1 (dentist|handshake|hug)\./, /^2\.2 (doctor|haircut|highfive|standup|suncream|teacher)\./,
        /^2\.4 (run|say no|tell mom|tell police)\./,
        /^3\.1 /, /^3\.2 /, /^3\.3 /,
        /^4\.1 (acne|eat|height|irritated|mood|sleep|strength)\./,
        /^4\.2 (b\d|brush teeth|comb hair|cream|h\d|wash face|wash hand)/,
        /^5\.1 /, /^5\.2 (ask|back|candy|hold hands|reject)\./
    ];
    function allowed(name) { return !!name && OK.some(function(r) { return r.test(name); }); }
    var TX = {
        en: { card: 'My photos', title: 'Use your own photos', desc: 'Replace the drawings with photos of your child’s real home, school and family, so lessons feel familiar.',
              safety: 'For safety and privacy, pictures about bodies, the toilet, showering, puberty and unsafe touch cannot be replaced. Photos stay on this device only. Please ask before photographing other people (teachers, classmates).',
              start: '📷 Start Photo Mode', steps: ['Tap “Start Photo Mode”. The lessons open.', 'Pictures you can replace have a dashed border.', 'Tap one, then take a photo or choose one from your gallery.', 'Tap “Finish” when you are done.'],
              barText: 'Photo Mode: tap a picture with a dashed border to use your own photo.', finish: 'Finish', locked: 'This picture can’t be replaced, to keep your child safe and private.',
              saved: 'Photo saved', reverted: 'Original picture restored', list: 'Your photos', none: 'No photos yet.', original: 'Use original', removeAll: 'Remove all photos', removeAllConfirm: 'Remove all your photos from this device?' },
        my: { card: 'Foto saya', title: 'Guna foto anda sendiri', desc: 'Gantikan lukisan dengan foto rumah, sekolah dan keluarga sebenar anak anda supaya pelajaran terasa biasa.',
              safety: 'Demi keselamatan dan privasi, gambar tentang badan, tandas, mandi, akil baligh dan sentuhan tidak selamat tidak boleh diganti. Foto disimpan pada peranti ini sahaja. Sila minta izin sebelum mengambil foto orang lain (guru, rakan sekelas).',
              start: '📷 Mula Mod Foto', steps: ['Tekan “Mula Mod Foto”. Pelajaran akan dibuka.', 'Gambar yang boleh diganti mempunyai bingkai putus-putus.', 'Tekan satu, kemudian ambil foto atau pilih dari galeri.', 'Tekan “Selesai” apabila siap.'],
              barText: 'Mod Foto: tekan gambar berbingkai putus-putus untuk guna foto anda.', finish: 'Selesai', locked: 'Gambar ini tidak boleh diganti, demi keselamatan dan privasi anak anda.',
              saved: 'Foto disimpan', reverted: 'Gambar asal dikembalikan', list: 'Foto anda', none: 'Belum ada foto.', original: 'Guna asal', removeAll: 'Buang semua foto', removeAllConfirm: 'Buang semua foto anda dari peranti ini?' },
        zh: { card: '我的照片', title: '使用您自己的照片', desc: '用孩子真实的家、学校和家人的照片替换插图，让课程更熟悉、更安心。',
              safety: '为了安全和隐私，涉及身体、厕所、洗澡、青春期和不安全触碰的图片不能替换。照片只保存在此设备上。拍摄他人（老师、同学）前请先征得同意。',
              start: '📷 开始照片模式', steps: ['点击“开始照片模式”，课程会打开。', '可以替换的图片有虚线框。', '点击图片，然后拍照或从相册选择。', '完成后点击“完成”。'],
              barText: '照片模式：点击带虚线框的图片，换成您自己的照片。', finish: '完成', locked: '为了孩子的安全和隐私，这张图片不能替换。',
              saved: '照片已保存', reverted: '已恢复原图', list: '您的照片', none: '还没有照片。', original: '用回原图', removeAll: '删除所有照片', removeAllConfirm: '从此设备删除您所有的照片？' }
    };
    function X() { return TX[currentLang] || TX.en; }

    // ---- storage (IndexedDB) ----
    var db = null, urls = {};
    function store(mode) { return db.transaction('p', mode).objectStore('p'); }
    try {
        var req = indexedDB.open('msiPhotos', 1);
        req.onupgradeneeded = function() { req.result.createObjectStore('p'); };
        req.onsuccess = function() {
            db = req.result;
            var c = store('readonly').openCursor();
            c.onsuccess = function() { var cur = c.result; if (!cur) { applyAll(); return; } urls[cur.key] = URL.createObjectURL(cur.value); cur.continue(); };
        };
    } catch (e) {}
    function put(name, blob) { if (urls[name]) URL.revokeObjectURL(urls[name]); urls[name] = URL.createObjectURL(blob); if (db) store('readwrite').put(blob, name); applyAll(); }
    function del(name) { if (urls[name]) URL.revokeObjectURL(urls[name]); delete urls[name]; if (db) store('readwrite').delete(name); applyAll(); }
    window.msiPhotoFor = function(name) { return urls[name] || null; };

    // ---- swap pictures wherever they appear (also ones the lessons add later) ----
    // Names are the boy/default filename; a girl/ prefix is the child-gender version of the same picture
    function origOf(img) { var s = img.getAttribute('src') || ''; return (s.indexOf('blob:') === 0 ? (img.dataset.orig || '') : s).replace(/^girl\//, ''); }
    function apply(img) {
        var name = origOf(img);
        if (!name) return;
        if (allowed(name)) img.setAttribute('data-photo-ok', ''); else img.removeAttribute('data-photo-ok');
        if (urls[name]) { if (img.getAttribute('src') !== urls[name]) { img.dataset.orig = name; img.setAttribute('src', urls[name]); img.style.objectFit = 'cover'; } }
        else { var want = window.msiGenderSrc ? msiGenderSrc(name) : name; if (img.getAttribute('src') !== want) img.setAttribute('src', want); }
    }
    function applyAll() { document.querySelectorAll('img').forEach(apply); renderList(); }
    window.msiRefreshImages = function() { document.querySelectorAll('img').forEach(apply); };
    msiRefreshImages();
    new MutationObserver(function(muts) {
        muts.forEach(function(m) {
            if (m.type === 'attributes' && m.target.tagName === 'IMG') { var s = m.target.getAttribute('src') || ''; if (s.indexOf('blob:') !== 0) { delete m.target.dataset.orig; apply(m.target); } }
            else m.addedNodes && m.addedNodes.forEach(function(n) { if (n.tagName === 'IMG') apply(n); else if (n.querySelectorAll) n.querySelectorAll('img').forEach(apply); });
        });
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] });

    // ---- resize a picked photo (max 1000px) ----
    function resize(file, cb) {
        var img = new Image(), u = URL.createObjectURL(file);
        img.onload = function() {
            var k = Math.min(1, 1000 / Math.max(img.width, img.height)), c = document.createElement('canvas');
            c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            URL.revokeObjectURL(u);
            c.toBlob(cb, 'image/jpeg', 0.85);
        };
        img.src = u;
    }
    var picker = document.createElement('input'); picker.type = 'file'; picker.accept = 'image/*'; picker.style.display = 'none'; document.body.appendChild(picker);
    var target = null;
    picker.onchange = function() {
        var f = picker.files && picker.files[0], name = target; picker.value = '';
        if (!f || !name) return;
        var hadBefore = urls[name] ? true : false;
        resize(f, function(blob) {
            if (!blob) return;
            put(name, blob);
            msiToast(X().saved, hadBefore ? null : function() { del(name); });
        });
    };

    // ---- Photo Mode ----
    var photoMode = false;
    var bar = document.createElement('div'); bar.id = 'photoBar'; bar.style.display = 'none'; document.body.appendChild(bar);
    function renderBar() {
        bar.innerHTML = '<span></span><button>✓ ' + X().finish + '</button>';
        bar.querySelector('span').textContent = '📷 ' + X().barText;
        bar.querySelector('button').onclick = stopPhotoMode;
    }
    function startPhotoMode() { photoMode = true; document.body.classList.add('photo-mode'); renderBar(); bar.style.display = 'flex'; showPage('contents'); }
    function stopPhotoMode() { photoMode = false; document.body.classList.remove('photo-mode'); bar.style.display = 'none'; showPage('parentPhotos'); }
    document.addEventListener('click', function(e) {
        if (!photoMode || !e.target.closest) return;
        if (e.target.closest('#photoBar, nav, #langBox, .msi-toast')) return;
        var img = e.target.tagName === 'IMG' ? e.target : null;
        if (!img) return;
        e.preventDefault(); e.stopImmediatePropagation();
        var name = origOf(img);
        if (!allowed(name)) { msiToast('🔒 ' + X().locked, null, 4); return; }
        target = name; picker.click();
    }, true);

    // ---- Parent Portal page ----
    var page = document.createElement('div'); page.id = 'parentPhotosPage';
    page.style.cssText = 'display:none;min-height:100vh;padding:20px 20px 110px;background:linear-gradient(180deg,#FFF3E0 0%,#FFE0B2 100%);';
    page.innerHTML = '<div id="parentPhotosBody" style="max-width:520px;margin:0 auto;"></div>';
    document.getElementById('parentVoicePage').insertAdjacentElement('afterend', page);
    function renderPage() {
        var x = X(), t = translations[currentLang];
        var body = document.getElementById('parentPhotosBody');
        body.innerHTML = '<button class="pr-back" onclick="showPage(\'parentPortal\')">← ' + (t.back || 'Back') + '</button>' +
            '<h1 class="pr-h1">📷 ' + x.title + '</h1><p class="pr-sub">' + x.desc + '</p>' +
            '<div class="pr-card"><ol class="v-steps">' + x.steps.map(function(s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' +
            '<button class="v-btn" id="phStart" style="width:100%;margin:4px 0 10px;">' + x.start + '</button>' +
            '<div class="v-warn">🔒 ' + x.safety + '</div></div>' +
            '<div class="pr-card"><h2 class="pr-h2">' + x.list + '</h2><div id="phList" class="ph-grid"></div></div>';
        document.getElementById('phStart').onclick = startPhotoMode;
        renderList();
    }
    function renderList() {
        var list = document.getElementById('phList'); if (!list) return;
        var x = X(), names = Object.keys(urls);
        list.innerHTML = names.length ? '' : '<p class="pr-muted">' + x.none + '</p>';
        names.forEach(function(n) {
            var cell = document.createElement('div'); cell.className = 'ph-cell';
            cell.innerHTML = '<div class="ph-pair"><img alt=""><span>→</span><img alt=""></div><button></button>';
            var imgs = cell.querySelectorAll('img');
            imgs[0].src = n; imgs[0].setAttribute('data-keep', '');
            imgs[1].src = urls[n];
            cell.querySelector('button').textContent = '↺ ' + x.original;
            cell.querySelector('button').onclick = function() { del(n); msiToast(x.reverted, null, 3); };
            list.appendChild(cell);
        });
        if (names.length) {
            var all = document.createElement('button'); all.className = 'pr-reset'; all.textContent = x.removeAll;
            all.onclick = function() { msiConfirm(x.removeAllConfirm, function() { Object.keys(urls).forEach(del); }); };
            list.appendChild(all);
        }
    }
    // keep the "original" thumbnails in the list showing the drawing
    var origApply = apply;
    apply = function(img) { if (img.hasAttribute('data-keep')) return; origApply(img); };

    // Portal card
    var voiceCard = document.querySelector('.portal-card[data-portal="voice"]');
    var card = document.createElement('div');
    card.className = 'portal-card'; card.setAttribute('data-portal', 'photos');
    card.style.cssText = 'background:linear-gradient(145deg,#FFA726,#FB8C00);padding:25px;border-radius:16px;cursor:pointer;box-shadow:0 4px 15px rgba(0,0,0,0.15);display:flex;align-items:center;gap:15px;';
    card.innerHTML = '<div class="msi-badge-slot" aria-hidden="true">' + ((window.msiBadgeIcon && window.msiBadgeIcon('portal-photos', 56)) || '📷') + '</div><div><span class="portal-label" style="font-size:16px;font-weight:700;color:white;"></span></div>';
    card.onclick = function() { showPage('parentPhotos'); };
    voiceCard.insertAdjacentElement('afterend', card);

    var origShow = window.showPage;
    window.showPage = function(pageId) {
        page.style.display = 'none';
        var r = origShow.apply(this, arguments);
        if (pageId === 'parentPhotos') {
            ['parentPortal'].forEach(function(id) { document.getElementById(id).style.display = 'none'; });
            page.style.display = 'block'; document.getElementById('parentBtn').style.background = '#E3F2FD';
            renderPage(); window.scrollTo(0, 0);
        }
        return r;
    };
    var origLang = window.updateLanguage;
    window.updateLanguage = function() {
        var r = origLang.apply(this, arguments);
        card.querySelector('.portal-label').textContent = X().card;
        if (page.style.display === 'block') renderPage();
        if (photoMode) renderBar();
        return r;
    };
    card.querySelector('.portal-label').textContent = X().card;
})();

// ===== Parent feedback: general form, page-by-page Review Mode, offline queue (team inbox is team.html) =====
(function() {
    var API = '/api/feedback', QKEY = 'msiFeedbackQueue';
    var TX = {
        en: { card: 'Feedback', title: 'Send feedback', desc: 'Tell us what works and what to improve. We use it to update the lessons.',
              cats: ['General feedback', 'Complaint', 'Bug (something is not working)', 'Idea', 'Lesson content', 'Other'], catLbl: 'About', comment: 'Your message', contact: 'Email (optional, only if you want a reply)',
              send: 'Send', sent: 'Thank you! Feedback sent.', queued: 'Saved. It will be sent when you are online.', empty: 'Please write a message first.',
              privacy: 'We receive your message, the page and language. No child information or photos are sent.',
              review: 'Review lessons page by page', reviewDesc: 'Turn on Review Mode, then go through the lessons. A bar at the bottom asks if each page is clear.',
              reviewStart: '🔎 Start Review Mode', clear: 'Was this page clear?', commentPh: 'What could be better? (optional)', finish: 'Finish',
              inbox: 'Team inbox', inboxDesc: 'For the app team only.', key: 'Team key', open: 'Open', wrongKey: 'Team key not accepted.', notConnected: 'Feedback storage is not connected yet.', check: 'Check setup & test Telegram', chkStorage: 'Storage', chkTelegram: 'Telegram', chkOk: 'working', chkNo: 'not working',
              total: 'messages', noItems: 'No feedback yet.', all: 'All', pageOnly: 'Page reviews', generalOnly: 'General' },
        my: { card: 'Maklum balas', title: 'Hantar maklum balas', desc: 'Beritahu kami apa yang berkesan dan apa yang perlu diperbaiki. Kami gunakannya untuk mengemas kini pelajaran.',
              cats: ['Maklum balas umum', 'Aduan', 'Pepijat (sesuatu tidak berfungsi)', 'Idea', 'Kandungan pelajaran', 'Lain-lain'], catLbl: 'Tentang', comment: 'Mesej anda', contact: 'E-mel (pilihan, jika mahu balasan)',
              send: 'Hantar', sent: 'Terima kasih! Maklum balas dihantar.', queued: 'Disimpan. Akan dihantar apabila dalam talian.', empty: 'Sila tulis mesej dahulu.',
              privacy: 'Kami menerima mesej anda, halaman dan bahasa. Tiada maklumat anak atau foto dihantar.',
              review: 'Semak pelajaran halaman demi halaman', reviewDesc: 'Hidupkan Mod Semakan, kemudian lalui pelajaran. Bar di bawah akan bertanya sama ada setiap halaman jelas.',
              reviewStart: '🔎 Mula Mod Semakan', clear: 'Adakah halaman ini jelas?', commentPh: 'Apa yang boleh diperbaiki? (pilihan)', finish: 'Selesai',
              inbox: 'Peti masuk pasukan', inboxDesc: 'Untuk pasukan aplikasi sahaja.', key: 'Kunci pasukan', open: 'Buka', wrongKey: 'Kunci pasukan tidak diterima.', notConnected: 'Storan maklum balas belum disambungkan.', check: 'Semak tetapan & uji Telegram', chkStorage: 'Storan', chkTelegram: 'Telegram', chkOk: 'berfungsi', chkNo: 'tidak berfungsi',
              total: 'mesej', noItems: 'Belum ada maklum balas.', all: 'Semua', pageOnly: 'Semakan halaman', generalOnly: 'Umum' },
        zh: { card: '意见反馈', title: '发送反馈', desc: '告诉我们哪些有用、哪些需要改进。我们会据此更新课程。',
              cats: ['一般反馈', '投诉', '错误（某些功能无法使用）', '建议', '课程内容', '其他'], catLbl: '关于', comment: '您的留言', contact: '电子邮件（可选，需要回复时填写）',
              send: '发送', sent: '谢谢！反馈已发送。', queued: '已保存，联网后会自动发送。', empty: '请先写下留言。',
              privacy: '我们会收到您的留言、页面和语言。不会发送任何孩子信息或照片。',
              review: '逐页检查课程', reviewDesc: '开启检查模式，然后浏览课程。底部会询问每一页是否清楚。',
              reviewStart: '🔎 开始检查模式', clear: '这一页清楚吗？', commentPh: '哪里可以更好？（可选）', finish: '完成',
              inbox: '团队收件箱', inboxDesc: '仅供应用团队使用。', key: '团队密钥', open: '打开', wrongKey: '团队密钥无效。', notConnected: '反馈存储尚未连接。', check: '检查设置并测试 Telegram', chkStorage: '存储', chkTelegram: 'Telegram', chkOk: '正常', chkNo: '无法使用',
              total: '条留言', noItems: '还没有反馈。', all: '全部', pageOnly: '页面检查', generalOnly: '一般' }
    };
    function X() { return TX[currentLang] || TX.en; }
    function version() { var v = document.getElementById('appVersion'); return v ? v.textContent.replace(/^.*·\s*/, '') : ''; }
    function device() { var w = innerWidth; return (w < 600 ? 'phone' : w < 1024 ? 'tablet' : 'desktop') + ' ' + w + 'x' + innerHeight; }

    // ---- sending with an offline queue ----
    function queue() { try { return JSON.parse(localStorage.getItem(QKEY)) || []; } catch (e) { return []; } }
    function saveQueue(q) { try { localStorage.setItem(QKEY, JSON.stringify(q.slice(-50))); } catch (e) {} }
    function post(item) {
        return fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(item) })
            .then(function(r) { if (!r.ok && r.status !== 400) throw new Error(r.status); return r.ok; });
    }
    function send(item, done) {
        item.lang = currentLang; item.version = version(); item.device = device();
        post(item).then(function() { done(true); flush(); }).catch(function() { var q = queue(); q.push(item); saveQueue(q); done(false); });
    }
    function flush() {
        var q = queue(); if (!q.length) return;
        var item = q.shift();
        post(item).then(function() { saveQueue(q); flush(); }).catch(function() {});
    }
    window.addEventListener('online', flush);
    setTimeout(flush, 3000);

    // ---- current page name for reviews ----
    function currentPageInfo() {
        var kids = (document.querySelector('main') || document.body).children;
        for (var i = 0; i < kids.length; i++) {
            var el = kids[i];
            if (el.tagName === 'DIV' && el.id && el.style.display && el.style.display !== 'none' && el.offsetHeight > 0 && !/Modal|Popup|popup|recBar|setupWizard|photoBar|reviewBar/.test(el.id)) {
                var h = el.querySelector('h1');
                return { id: el.id, title: h ? h.textContent.trim().slice(0, 60) : el.id };
            }
        }
        return null;
    }

    // ---- Review Mode bar ----
    var reviewMode = false, lastPage = null, rating = '';
    var bar = document.createElement('div'); bar.id = 'reviewBar'; bar.style.display = 'none'; document.body.appendChild(bar);
    function renderBar() {
        var x = X(), info = currentPageInfo();
        if (!info || /^parent|progressReport/.test(info.id)) { bar.style.display = 'none'; return; }
        bar.style.display = 'block';
        if (info.id !== lastPage) { rating = ''; lastPage = info.id; }
        bar.innerHTML = '<div class="rv-top"><b>🔎 ' + x.clear + '</b><button class="rv-fin">✓ ' + x.finish + '</button></div>' +
            '<div class="rv-page"></div>' +
            '<div class="rv-row"><button class="rv-up' + (rating === 'up' ? ' on' : '') + '" aria-label="Yes">👍</button><button class="rv-down' + (rating === 'down' ? ' on' : '') + '" aria-label="No">👎</button>' +
            '<input class="rv-comment" type="text" maxlength="500"><button class="rv-send">' + x.send + '</button></div>';
        bar.querySelector('.rv-page').textContent = info.title;
        bar.querySelector('.rv-comment').placeholder = x.commentPh;
        bar.querySelector('.rv-up').onclick = function() { rating = 'up'; renderBar(); };
        bar.querySelector('.rv-down').onclick = function() { rating = 'down'; renderBar(); bar.querySelector('.rv-comment').focus(); };
        bar.querySelector('.rv-fin').onclick = stopReview;
        bar.querySelector('.rv-send').onclick = function() {
            var c = bar.querySelector('.rv-comment').value.trim();
            if (!rating && !c) { msiToast(x.empty, null, 3); return; }
            send({ kind: 'page', page: info.id + ' | ' + info.title, rating: rating, comment: c }, function(ok) { msiToast(ok ? x.sent : x.queued, null, 3); });
            rating = ''; renderBar();
        };
    }
    function startReview() { reviewMode = true; lastPage = null; showPage('contents'); }
    function stopReview() { reviewMode = false; bar.style.display = 'none'; showPage('parentFeedback'); }
    // follow page changes while reviewing
    new MutationObserver(function(muts) {
        if (!reviewMode || !muts.some(function(m) { return msiIsPage(m.target); })) return;
        var info = currentPageInfo();
        if (!info || info.id !== lastPage) renderBar();
    }).observe(document.body, { attributes: true, attributeFilter: ['style'], subtree: true });

    // ---- Parent Portal page ----
    var page = document.createElement('div'); page.id = 'parentFeedbackPage';
    page.style.cssText = 'display:none;min-height:100vh;padding:20px 20px 110px;background:linear-gradient(180deg,#E8F5E9 0%,#C8E6C9 100%);';
    page.innerHTML = '<div id="parentFeedbackBody" style="max-width:520px;margin:0 auto;"></div>';
    document.getElementById('parentVoicePage').insertAdjacentElement('afterend', page);
    function renderPage() {
        var x = X(), t = translations[currentLang], body = document.getElementById('parentFeedbackBody');
        body.innerHTML = '<button class="pr-back" onclick="showPage(\'parentPortal\')">← ' + (t.back || 'Back') + '</button>' +
            '<h1 class="pr-h1">💬 ' + x.title + '</h1><p class="pr-sub">' + x.desc + '</p>' +
            '<div class="pr-card"><label class="fb-lbl">' + x.catLbl + '<select id="fbCat" class="v-sel">' + x.cats.map(function(c, i) { return '<option value="' + ['general', 'complaint', 'bug', 'idea', 'content', 'other'][i] + '">' + c + '</option>'; }).join('') + '</select></label>' +
            '<label class="fb-lbl">' + x.comment + '<textarea id="fbText" class="fb-text" maxlength="2000" rows="4"></textarea></label>' +
            '<label class="fb-lbl">' + x.contact + '<input id="fbContact" class="fb-input" type="email" maxlength="120" autocomplete="email"></label>' +
            '<input id="fbWebsite" name="msi_hp_field" type="text" tabindex="-1" autocomplete="off" style="display:none" aria-hidden="true">' +
            '<button class="v-btn" id="fbSend" style="width:100%;margin-top:6px;">' + x.send + '</button>' +
            '<p class="pr-muted" style="font-size:14px;margin-top:8px;">🔒 ' + x.privacy + '</p></div>' +
            '<div class="pr-card"><h2 class="pr-h2">🔎 ' + x.review + '</h2><p class="pr-muted" style="font-size:14px;line-height:1.5;">' + x.reviewDesc + '</p>' +
            '<button class="v-btn" id="fbReview" style="width:100%;margin-top:8px;">' + x.reviewStart + '</button></div>' +
            '';
        document.getElementById('fbSend').onclick = function() {
            var txt = document.getElementById('fbText').value.trim();
            if (!txt) { msiToast(x.empty, null, 3); document.getElementById('fbText').focus(); return; }
            send({ kind: 'general', category: document.getElementById('fbCat').value, comment: txt, contact: document.getElementById('fbContact').value.trim(), website: document.getElementById('fbWebsite').value },
                function(ok) { msiToast(ok ? x.sent : x.queued, null, 4); });
            document.getElementById('fbText').value = '';
        };
        document.getElementById('fbReview').onclick = startReview;
    }

    // Portal card
    var after = document.querySelector('.portal-card[data-portal="photos"]') || document.querySelector('.portal-card[data-portal="voice"]');
    var card = document.createElement('div');
    card.className = 'portal-card'; card.setAttribute('data-portal', 'feedback');
    card.style.cssText = 'background:linear-gradient(145deg,#3a833e,#37833a);padding:25px;border-radius:16px;cursor:pointer;box-shadow:0 4px 15px rgba(0,0,0,0.15);display:flex;align-items:center;gap:15px;';
    card.innerHTML = '<div class="msi-badge-slot" aria-hidden="true">' + ((window.msiBadgeIcon && window.msiBadgeIcon('portal-feedback', 56)) || '💬') + '</div><div><span class="portal-label" style="font-size:16px;font-weight:700;color:white;"></span></div>';
    card.onclick = function() { showPage('parentFeedback'); };
    after.insertAdjacentElement('afterend', card);

    var origShow = window.showPage;
    window.showPage = function(pageId) {
        page.style.display = 'none';
        var r = origShow.apply(this, arguments);
        if (pageId === 'parentFeedback') {
            document.getElementById('parentPortal').style.display = 'none';
            page.style.display = 'block'; document.getElementById('parentBtn').style.background = '#E3F2FD';
            renderPage(); window.scrollTo(0, 0);
        }
        if (reviewMode) setTimeout(renderBar, 0);
        return r;
    };
    var origLang = window.updateLanguage;
    window.updateLanguage = function() {
        var r = origLang.apply(this, arguments);
        card.querySelector('.portal-label').textContent = X().card;
        if (page.style.display === 'block') renderPage();
        if (reviewMode) renderBar();
        return r;
    };
    card.querySelector('.portal-label').textContent = X().card;
})();

// Keep page content clear of the Photo Mode / Review Mode bar
(function() {
    var ids = ['photoBar', 'reviewBar'];
    function sync() {
        var h = 0;
        ids.forEach(function(id) {
            var el = document.getElementById(id);
            if (el && el.style.display !== 'none' && el.offsetHeight) h = Math.max(h, el.offsetHeight);
        });
        document.documentElement.style.setProperty('--bottom-bar-h', h + 'px');
        document.body.classList.toggle('bottom-bar-on', h > 0);
    }
    var mo = new MutationObserver(sync);
    ids.forEach(function(id) {
        var el = document.getElementById(id);
        if (el) mo.observe(el, { attributes: true, attributeFilter: ['style'], childList: true, subtree: true, characterData: true });
    });
    window.addEventListener('resize', sync);
    sync();
})();

// Initialize (in the language the parent chose, if any)
// ===== Private body parts practice: answer every tap, count what is found, finish when all are found =====
