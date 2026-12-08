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
        en: {
            card: 'My photos', title: 'Use your own photos',
            desc: 'Replace the drawings with photos of your child’s real home, school and family, so lessons feel familiar.',
            safety: 'For safety and privacy, pictures about bodies, the toilet, showering, puberty and unsafe touch cannot be replaced. Photos stay on this device only. Please ask before photographing other people (teachers, classmates).',
            start: '📷 Start Photo Mode',
            steps: ['Choose any everyday scene below, or tap “Start Photo Mode” to pick pictures right inside the lessons.', 'Preview your photo in Square Crop or Fit mode before saving.', 'Tap “Use original” anytime to bring back the illustration.'],
            barText: 'Photo Mode: tap any dashed picture to replace it.',
            barCount: '{n} replaced',
            finish: 'Finish',
            locked: 'This picture can’t be replaced, to keep your child safe and private.',
            saved: 'Photo saved', reverted: 'Original picture restored',
            list: 'Everyday scenes gallery',
            none: 'No photos in this view yet.',
            noneReplaced: 'No replaced photos yet. Pick any scene under “All” or start Photo Mode.',
            original: 'Use original',
            replace: 'Replace',
            change: 'Change',
            removeAll: 'Remove all photos',
            removeAllConfirm: 'Remove all your photos from this device?',
            summaryCount: '{n} of {t} everyday scenes customized',
            filterAll: 'All',
            filterReplaced: 'Replaced',
            modAll: 'All topics',
            mods: { '1': '1 · Home & School', '2': '2 · Safe People', '3': '3 · Feelings & Moments', '4': '4 · Daily Habits', '5': '5 · My Circles' },
            statusOrig: 'Original',
            statusCustom: 'Custom photo',
            previewTitle: 'Preview & frame photo',
            previewSub: 'Choose how this photo fits inside lesson cards.',
            modeCrop: 'Square Crop',
            modeFit: 'Fit Whole Photo',
            savePhoto: 'Save photo',
            chooseAnother: 'Choose another',
            cancel: 'Cancel',
            loadErr: 'Could not open that photo. Please try another image.',
            saveErr: 'Could not save photo on this device.'
        },
        my: {
            card: 'Foto saya', title: 'Guna foto anda sendiri',
            desc: 'Gantikan lukisan dengan foto rumah, sekolah dan keluarga sebenar anak anda supaya pelajaran terasa biasa.',
            safety: 'Demi keselamatan dan privasi, gambar tentang badan, tandas, mandi, akil baligh dan sentuhan tidak selamat tidak boleh diganti. Foto disimpan pada peranti ini sahaja. Sila minta izin sebelum mengambil foto orang lain (guru, rakan sekelas).',
            start: '📷 Mula Mod Foto',
            steps: ['Pilih mana-mana gambar harian di bawah, atau tekan “Mula Mod Foto” untuk memilih terus di dalam pelajaran.', 'Pratonton foto dalam mod Potong Segi Empat atau Muat Penuh sebelum simpan.', 'Tekan “Guna asal” bila-bila masa untuk kembalikan lukisan asal.'],
            barText: 'Mod Foto: tekan mana-mana gambar berbingkai putus-putus untuk ganti.',
            barCount: '{n} diganti',
            finish: 'Selesai',
            locked: 'Gambar ini tidak boleh diganti, demi keselamatan dan privasi anak anda.',
            saved: 'Foto disimpan', reverted: 'Gambar asal dikembalikan',
            list: 'Galeri gambar harian',
            none: 'Tiada foto dalam paparan ini.',
            noneReplaced: 'Belum ada foto diganti. Pilih mana-mana gambar di bawah “Semua” atau mula Mod Foto.',
            original: 'Guna asal',
            replace: 'Ganti',
            change: 'Tukar',
            removeAll: 'Buang semua foto',
            removeAllConfirm: 'Buang semua foto anda dari peranti ini?',
            summaryCount: '{n} daripada {t} gambar harian diganti',
            filterAll: 'Semua',
            filterReplaced: 'Diganti',
            modAll: 'Semua topik',
            mods: { '1': '1 · Rumah & Sekolah', '2': '2 · Orang Selamat', '3': '3 · Emosi & Situasi', '4': '4 · Tabiat Harian', '5': '5 · Bulatan Saya' },
            statusOrig: 'Asal',
            statusCustom: 'Foto sendiri',
            previewTitle: 'Pratonton & bingkai foto',
            previewSub: 'Pilih cara foto ini dipaparkan dalam kad pelajaran.',
            modeCrop: 'Potong Segi Empat',
            modeFit: 'Muat Penuh',
            savePhoto: 'Simpan foto',
            chooseAnother: 'Pilih lain',
            cancel: 'Batal',
            loadErr: 'Tidak dapat membuka foto itu. Sila cuba gambar lain.',
            saveErr: 'Tidak dapat menyimpan foto pada peranti ini.'
        },
        zh: {
            card: '我的照片', title: '使用您自己的照片',
            desc: '用孩子真实的家、学校和家人的照片替换插图，让课程更熟悉、更安心。',
            safety: '为了安全和隐私，涉及身体、厕所、洗澡、青春期和不安全触碰的图片不能替换。照片只保存在此设备上。拍摄他人（老师、同学）前请先征得同意。',
            start: '📷 开始照片模式',
            steps: ['直接在下方选择日常场景替换，或点击“开始照片模式”在课程中点选图片。', '保存前可在“方形裁剪”或“完整显示”之间切换预览效果。', '随时点击“用回原图”即可恢复原来的插图。'],
            barText: '照片模式：点击任意虚线框图片，换成您自己的照片。',
            barCount: '已替换 {n} 张',
            finish: '完成',
            locked: '为了孩子的安全和隐私，这张图片不能替换。',
            saved: '照片已保存', reverted: '已恢复原图',
            list: '日常场景照片库',
            none: '当前筛选下没有图片。',
            noneReplaced: '还没有替换的照片。请在“全部”中选择图片或开启照片模式。',
            original: '用回原图',
            replace: '替换',
            change: '更换',
            removeAll: '删除所有照片',
            removeAllConfirm: '从此设备删除您所有的照片？',
            summaryCount: '已自定义 {n} / {t} 张日常场景图片',
            filterAll: '全部',
            filterReplaced: '已替换',
            modAll: '全部主题',
            mods: { '1': '1 · 家与学校', '2': '2 · 安全的人与求助', '3': '3 · 情绪与日常场景', '4': '4 · 成长与卫生习惯', '5': '5 · 人际与界限' },
            statusOrig: '原图',
            statusCustom: '已替换照片',
            previewTitle: '预览与裁剪照片',
            previewSub: '选择照片在课程卡片中的显示方式。',
            modeCrop: '方形裁剪',
            modeFit: '完整显示',
            savePhoto: '保存照片',
            chooseAnother: '重选照片',
            cancel: '取消',
            loadErr: '无法打开该照片，请换一张图片重试。',
            saveErr: '无法在此设备上保存该照片。'
        }
    };
    function X() { return TX[currentLang] || TX.en; }

    // Readable scene names for key everyday pictures (fallback derives clean title from filename)
    var SCENE_NAMES = {
        '1.2 bedroom.jpg': { en: 'Bedroom', my: 'Bilik tidur', zh: '卧室' },
        '1.2 classtoom.jpg': { en: 'Classroom', my: 'Bilik darjah', zh: '教室' },
        '1.2 eating.jpg': { en: 'Eating together', my: 'Makan bersama', zh: '一起吃饭' },
        '1.2 living room.jpg': { en: 'Living room', my: 'Ruang tamu', zh: '客厅' },
        '1.2 telling.jpg': { en: 'Talking with family', my: 'Bercakap dengan keluarga', zh: '和家人说话' },
        '2.1 dentist.jpg': { en: 'Dentist check-up', my: 'Pemeriksaan gigi', zh: '看牙医' },
        '2.1 handshake.jpg': { en: 'Friendly handshake', my: 'Berjabat tangan', zh: '友好握手' },
        '2.1 hug.jpg': { en: 'Warm family hug', my: 'Pelukan mesra', zh: '温暖拥抱' },
        '2.2 doctor.jpg': { en: 'Doctor check-up', my: 'Pemeriksaan doktor', zh: '医生检查' },
        '2.2 haircut.jpg': { en: 'Haircut', my: 'Gunting rambut', zh: '剪头发' },
        '2.2 highfive.jpg': { en: 'High-five', my: 'Tepuk tangan', zh: '击掌' },
        '2.2 standup.jpg': { en: 'Helping a friend up', my: 'Membantu kawan bangun', zh: '扶起朋友' },
        '2.2 suncream.jpg': { en: 'Putting on sunscreen', my: 'Menyapu krim pelindung matahari', zh: '涂防晒霜' },
        '2.2 teacher.jpg': { en: 'Teacher helping', my: 'Guru membantu', zh: '老师提醒' },
        '2.4 run.jpg': { en: 'Move to a safe place', my: 'Pergi ke tempat selamat', zh: '跑到安全的地方' },
        '2.4 say no.jpg': { en: 'Say NO loudly', my: 'Katakan TIDAK dengan kuat', zh: '大声说“不”' },
        '2.4 tell mom.jpg': { en: 'Tell Mom or Dad', my: 'Beritahu Ibu atau Ayah', zh: '告诉爸爸妈妈' },
        '2.4 tell police.jpg': { en: 'Ask a police officer / adult', my: 'Minta bantuan polis / orang dewasa', zh: '找警察或可信赖的大人' },
        '4.1 acne.jpg': { en: 'Skin changes', my: 'Perubahan kulit', zh: '皮肤变化' },
        '4.1 eat.jpg': { en: 'Healthy eating', my: 'Makanan sihat', zh: '健康饮食' },
        '4.1 height.jpg': { en: 'Growing taller', my: 'Semakin tinggi', zh: '长高了' },
        '4.1 irritated.jpg': { en: 'Feeling irritable', my: 'Rasa mudah marah', zh: '感到烦躁' },
        '4.1 mood.jpg': { en: 'Mood changes', my: 'Perubahan emosi', zh: '情绪变化' },
        '4.1 sleep.jpg': { en: 'Rest and sleep', my: 'Rehat dan tidur', zh: '好好休息' },
        '4.1 strength.jpg': { en: 'Growing stronger', my: 'Semakin kuat', zh: '变得更强壮' },
        '4.2 brush teeth.jpg': { en: 'Brushing teeth', my: 'Memberus gigi', zh: '刷牙' },
        '4.2 comb hair.jpg': { en: 'Combing hair', my: 'Menyikat rambut', zh: '梳头' },
        '4.2 cream.jpg': { en: 'Using lotion / cream', my: 'Menyapu losen', zh: '涂润肤霜' },
        '4.2 wash face.jpg': { en: 'Washing face', my: 'Membasuh muka', zh: '洗脸' },
        '4.2 wash hand.jpg': { en: 'Washing hands', my: 'Membasuh tangan', zh: '洗手' },
        '4.2 h1.1.jpg': { en: 'Turn on the tap', my: 'Buka paip', zh: '打开水龙头' },
        '4.2 h1.2.jpg': { en: 'Turn on the tap', my: 'Buka paip', zh: '打开水龙头' },
        '4.2 h2.1.jpg': { en: 'Get soap', my: 'Ambil sabun', zh: '拿肥皂' },
        '4.2 h2.2.jpg': { en: 'Get soap', my: 'Ambil sabun', zh: '拿肥皂' },
        '4.2 h3.jpg': { en: 'Rub hands together', my: 'Gosok tangan', zh: '搓手' },
        '4.2 h4.jpg': { en: 'Rinse off the bubbles', my: 'Bilas buih', zh: '冲掉泡沫' },
        '4.2 h5.jpg': { en: 'Turn off the tap', my: 'Tutup paip', zh: '关掉水龙头' },
        '4.2 h6.jpg': { en: 'Dry with a towel', my: 'Keringkan dengan tuala', zh: '用毛巾擦干' },
        '4.2 b1.jpg': { en: 'Squeeze toothpaste', my: 'Picit ubat gigi', zh: '挤牙膏' },
        '4.2 b2.jpg': { en: 'Brush teeth', my: 'Memberus gigi', zh: '刷牙' },
        '4.2 b3.jpg': { en: 'Hold water', my: 'Ambil seteguk air', zh: '含一口水' },
        '4.2 b4.jpg': { en: 'Rinse mouth', my: 'Bilas mulut', zh: '漱口' },
        '4.2 b5.jpg': { en: 'Spit water', my: 'Ludahkan air', zh: '把水吐出来' },
        '4.2 b6.jpg': { en: 'Rinse toothbrush', my: 'Bilas berus gigi', zh: '冲洗牙刷' },
        '4.2 b7.jpg': { en: 'Wipe mouth', my: 'Keringkan mulut', zh: '擦干净嘴巴' },
        '5.1 me.jpg': { en: 'Me (My circle)', my: 'Saya', zh: '我自己' },
        '5.1 family.jpg': { en: 'Family', my: 'Keluarga', zh: '家人' },
        '5.1 friend.jpg': { en: 'Friend', my: 'Kawan', zh: '朋友' },
        '5.1 classmate.jpg': { en: 'Classmate', my: 'Rakan sekelas', zh: '同学' },
        '5.1 teacher.jpg': { en: 'Teacher', my: 'Guru', zh: '老师' },
        '5.1 deliveryman.jpg': { en: 'Delivery helper / Stranger', my: 'Penghantar / Orang luar', zh: '快递员/陌生人' },
        '5.2 ask.jpg': { en: 'Ask before touching', my: 'Minta izin dahulu', zh: '先询问再接触' },
        '5.2 back.jpg': { en: 'Step back for space', my: 'Undur untuk beri ruang', zh: '保持安全距离' },
        '5.2 candy.jpg': { en: 'Say no to stranger treats', my: 'Tolak hadiah orang asing', zh: '拒绝陌生人零食' },
        '5.2 hold hands.jpg': { en: 'Holding hands safely', my: 'Berpegang tangan dengan selamat', zh: '安全牵手' },
        '5.2 reject.jpg': { en: 'Politely say no', my: 'Menolak dengan sopan', zh: '礼貌拒绝' }
    };

    // ---- storage (IndexedDB) ----
    var db = null, urls = {};
    function store(mode) { return db.transaction('p', mode).objectStore('p'); }
    try {
        var req = indexedDB.open('msiPhotos', 1);
        req.onupgradeneeded = function() { req.result.createObjectStore('p'); };
        req.onsuccess = function() {
            db = req.result;
            var c = store('readonly').openCursor();
            c.onsuccess = function() {
                var cur = c.result;
                if (!cur) { applyAll(); return; }
                urls[cur.key] = URL.createObjectURL(cur.value);
                cur.continue();
            };
        };
    } catch (e) {}
    function put(name, blob, cb) {
        if (!db) { if (cb) cb(false); return; }
        try {
            var tx = db.transaction('p', 'readwrite');
            tx.oncomplete = function() {
                if (urls[name]) URL.revokeObjectURL(urls[name]);
                urls[name] = URL.createObjectURL(blob);
                applyAll();
                if (photoMode) renderBar();
                if (cb) cb(true);
            };
            tx.onerror = tx.onabort = function() { if (cb) cb(false); };
            tx.objectStore('p').put(blob, name);
        } catch (e) {
            if (cb) cb(false);
        }
    }
    function del(name, cb) {
        if (urls[name]) URL.revokeObjectURL(urls[name]);
        delete urls[name];
        if (!db) {
            applyAll();
            if (photoMode) renderBar();
            if (cb) cb(true);
            return;
        }
        try {
            var tx = db.transaction('p', 'readwrite');
            tx.oncomplete = function() { applyAll(); if (photoMode) renderBar(); if (cb) cb(true); };
            tx.onerror = tx.onabort = function() { applyAll(); if (photoMode) renderBar(); if (cb) cb(false); };
            tx.objectStore('p').delete(name);
        } catch (e) {
            applyAll();
            if (photoMode) renderBar();
            if (cb) cb(false);
        }
    }
    window.msiPhotoFor = function(name) { return urls[name] || null; };
    // Coverage of the caregiver's own photos across all replaceable everyday scenes
    window.msiPhotoCoverage = function() {
        var by = {}, done = 0, cat = collectCatalog();
        cat.forEach(function(it) {
            var b = by[it.mod] || (by[it.mod] = { done: 0, total: 0 });
            b.total++;
            if (urls[it.name]) { b.done++; done++; }
        });
        return { done: done, total: cat.length, byMod: by };
    };

    // ---- swap pictures wherever they appear (also ones the lessons add later) ----
    function origOf(img) {
        var s = img.getAttribute('src') || '';
        if (s.indexOf('blob:') === 0) s = img.dataset.orig || '';
        try { s = decodeURIComponent(s); } catch (e) {}
        return s.replace(/^\.\//, '').replace(/^girl\//, '');
    }
    function apply(img) {
        if (img.hasAttribute('data-keep') || img.classList.contains('msi-badge-img') || img.closest('nav, .menu-card, .submenu-card, .portal-card, .game-card, #welcome, #msiCrumbs')) return;
        var name = origOf(img);
        if (!name) return;
        if (allowed(name)) img.setAttribute('data-photo-ok', ''); else img.removeAttribute('data-photo-ok');
        if (urls[name]) {
            if (img.getAttribute('src') !== urls[name]) {
                img.dataset.orig = name;
                img.setAttribute('src', urls[name]);
                img.style.objectFit = 'cover';
            }
        } else {
            if (img.dataset.orig) {
                delete img.dataset.orig;
                img.style.objectFit = '';
            }
            var want = window.msiGenderSrc ? msiGenderSrc(name) : name;
            if (img.getAttribute('src') !== want) img.setAttribute('src', want);
        }
    }
    function applyAll() { document.querySelectorAll('img').forEach(apply); renderList(); }
    window.msiRefreshImages = function() { document.querySelectorAll('img').forEach(apply); };
    msiRefreshImages();
    new MutationObserver(function(muts) {
        muts.forEach(function(m) {
            if (m.type === 'attributes' && m.target.tagName === 'IMG') {
                var s = m.target.getAttribute('src') || '';
                if (s.indexOf('blob:') !== 0) { delete m.target.dataset.orig; apply(m.target); }
            } else if (m.addedNodes) {
                m.addedNodes.forEach(function(n) {
                    if (n.tagName === 'IMG') apply(n);
                    else if (n.querySelectorAll) n.querySelectorAll('img').forEach(apply);
                });
            }
        });
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] });

    // ---- Catalog of everyday scenes grouped by module ----
    function labelFor(name) {
        var entry = SCENE_NAMES[name];
        if (entry) return entry[currentLang] || entry.en;
        if (window.scenarioTexts && scenarioTexts[currentLang] && scenarioTexts[currentLang][name]) {
            return String(scenarioTexts[currentLang][name]).slice(0, 48);
        }
        var domImg = [].find.call(document.querySelectorAll('img[alt]'), function(im) {
            return origOf(im) === name && im.getAttribute('alt').trim();
        });
        if (domImg) return domImg.getAttribute('alt').trim().slice(0, 48);
        var clean = name.replace(/^[0-9.]+\s*/, '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
        return clean.charAt(0).toUpperCase() + clean.slice(1);
    }
    function moduleOf(name) {
        var m = name.match(/^([1-5])\./);
        return m ? m[1] : '3';
    }
    function collectCatalog() {
        var seen = Object.create(null), list = [];
        function add(n) {
            if (!n || seen[n] || !allowed(n)) return;
            seen[n] = 1;
            list.push({ name: n, mod: moduleOf(n), label: labelFor(n) });
        }
        Object.keys(SCENE_NAMES).forEach(add);
        document.querySelectorAll('img').forEach(function(im) { add(origOf(im)); });
        if (window.scenarioData) scenarioData.forEach(function(s) { add(s.image); });
        Object.keys(urls).forEach(add);
        list.sort(function(a, b) {
            if (a.mod !== b.mod) return a.mod < b.mod ? -1 : 1;
            return a.name.localeCompare(b.name);
        });
        return list;
    }

    // ---- Photo Framing Preview Modal (Square Crop vs Fit Whole Photo) ----
    var previewModal = document.createElement('div');
    previewModal.id = 'photoPreviewModal';
    previewModal.className = 'modal-overlay';
    previewModal.setAttribute('role', 'dialog');
    previewModal.setAttribute('aria-modal', 'true');
    previewModal.setAttribute('aria-labelledby', 'phPrevTitle');
    document.body.appendChild(previewModal);

    var pState = { name: '', img: null, mode: 'crop', objUrl: '', pendingUrl: '' };
    function closePreview() {
        previewModal.classList.remove('active');
        if (pState.objUrl) { URL.revokeObjectURL(pState.objUrl); pState.objUrl = ''; }
        if (pState.pendingUrl) { URL.revokeObjectURL(pState.pendingUrl); pState.pendingUrl = ''; }
        pState.img = null;
    }
    window.msiClosePhotoPreview = closePreview;
    function drawFramed(canvas, img, mode, maxEdge) {
        var ctx = canvas.getContext('2d');
        var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
        if (!w || !h) return;
        if (mode === 'crop') {
            var out = Math.min(maxEdge, Math.max(120, Math.min(w, h)));
            canvas.width = out; canvas.height = out;
            var side = Math.min(w, h);
            var sx = (w - side) / 2, sy = (h - side) / 2;
            ctx.fillStyle = '#fbf6ee';
            ctx.fillRect(0, 0, out, out);
            ctx.drawImage(img, sx, sy, side, side, 0, 0, out, out);
        } else {
            var s = Math.min(maxEdge, Math.max(120, Math.max(w, h)));
            canvas.width = s; canvas.height = s;
            ctx.fillStyle = '#fbf6ee';
            ctx.fillRect(0, 0, s, s);
            var k = Math.min(s / w, s / h);
            var dw = Math.round(w * k), dh = Math.round(h * k);
            ctx.drawImage(img, 0, 0, w, h, Math.round((s - dw) / 2), Math.round((s - dh) / 2), dw, dh);
        }
    }
    function openPreview(file, name) {
        var x = X();
        if (pState.objUrl) { URL.revokeObjectURL(pState.objUrl); pState.objUrl = ''; }
        if (pState.pendingUrl) { URL.revokeObjectURL(pState.pendingUrl); pState.pendingUrl = ''; }
        var u = URL.createObjectURL(file);
        pState.pendingUrl = u;
        var im = new Image();
        im.onload = function() {
            if (pState.pendingUrl !== u) { URL.revokeObjectURL(u); return; }
            pState = { name: name, img: im, mode: 'crop', objUrl: u, pendingUrl: '' };
            renderPreviewModal();
            previewModal.classList.add('active');
        };
        im.onerror = function() {
            if (pState.pendingUrl === u) pState.pendingUrl = '';
            URL.revokeObjectURL(u);
            msiToast(x.loadErr, null, 3);
        };
        im.src = u;
    }
    function renderPreviewModal() {
        var x = X();
        previewModal.innerHTML =
            '<div class="modal ph-prev-modal">' +
                '<h2 id="phPrevTitle">' + x.previewTitle + '</h2>' +
                '<p class="ph-prev-scene"></p>' +
                '<p class="ph-prev-sub">' + x.previewSub + '</p>' +
                '<div class="ph-prev-stage"><canvas id="phPrevCanvas" width="260" height="260"></canvas></div>' +
                '<div class="seg ph-prev-seg" role="radiogroup" aria-label="' + x.previewSub + '">' +
                    '<button type="button" class="seg-btn' + (pState.mode === 'crop' ? ' on show' : '') + '" data-pmode="crop" role="radio" aria-checked="' + (pState.mode === 'crop') + '">' + x.modeCrop + '</button>' +
                    '<button type="button" class="seg-btn' + (pState.mode === 'fit' ? ' on show' : '') + '" data-pmode="fit" role="radio" aria-checked="' + (pState.mode === 'fit') + '">' + x.modeFit + '</button>' +
                '</div>' +
                '<div class="ph-prev-actions">' +
                    '<button type="button" class="v-btn" id="phPrevSave">✓ ' + x.savePhoto + '</button>' +
                    '<button type="button" class="v-btn v-plain" id="phPrevRepick">' + x.chooseAnother + '</button>' +
                '</div>' +
                '<button type="button" class="modal-cancel ph-prev-cancel" id="phPrevCancel">' + x.cancel + '</button>' +
            '</div>';
        previewModal.querySelector('.ph-prev-scene').textContent = labelFor(pState.name);
        var cvs = document.getElementById('phPrevCanvas');
        drawFramed(cvs, pState.img, pState.mode, 260);
        previewModal.querySelectorAll('[data-pmode]').forEach(function(b) {
            b.onclick = function() { pState.mode = b.getAttribute('data-pmode'); renderPreviewModal(); };
        });
        var saveBtn = document.getElementById('phPrevSave');
        saveBtn.onclick = function() {
            if (!pState.img || saveBtn.disabled) return;
            saveBtn.disabled = true;
            var name = pState.name, hadBefore = !!urls[name];
            var out = document.createElement('canvas');
            drawFramed(out, pState.img, pState.mode, 800);
            out.toBlob(function(blob) {
                closePreview();
                if (!blob) { msiToast(X().saveErr, null, 4); return; }
                put(name, blob, function(ok) {
                    if (ok) msiToast(X().saved, hadBefore ? null : function() { del(name); });
                    else msiToast(X().saveErr, null, 4);
                });
            }, 'image/jpeg', 0.86);
        };
        document.getElementById('phPrevRepick').onclick = function() { target = pState.name; picker.click(); };
        document.getElementById('phPrevCancel').onclick = closePreview;
    }
    previewModal.addEventListener('click', function(e) { if (e.target === previewModal) closePreview(); });
    document.addEventListener('keydown', function(e) { if (e.key === 'Escape' && previewModal.classList.contains('active')) closePreview(); });

    var picker = document.createElement('input'); picker.type = 'file'; picker.accept = 'image/*'; picker.style.display = 'none'; document.body.appendChild(picker);
    var target = null;
    picker.onchange = function() {
        var f = picker.files && picker.files[0], name = target; picker.value = '';
        if (!f || !name) return;
        openPreview(f, name);
    };

    // ---- Photo Mode ----
    var photoMode = false;
    var bar = document.createElement('div'); bar.id = 'photoBar'; bar.style.display = 'none'; document.body.appendChild(bar);
    function renderBar() {
        var x = X(), count = Object.keys(urls).length;
        bar.innerHTML = '<div class="pb-text"><span class="pb-msg"></span><small class="pb-count"></small></div><button type="button" class="pb-done">✓ ' + x.finish + '</button>';
        bar.querySelector('.pb-msg').textContent = '📷 ' + x.barText;
        bar.querySelector('.pb-count').textContent = x.barCount.replace('{n}', count);
        bar.querySelector('.pb-done').onclick = stopPhotoMode;
    }
    function startPhotoMode() { photoMode = true; document.body.classList.add('photo-mode'); renderBar(); bar.style.display = 'flex'; showPage('contents'); }
    function stopPhotoMode() { photoMode = false; document.body.classList.remove('photo-mode'); bar.style.display = 'none'; showPage('parentPhotos'); }
    document.addEventListener('click', function(e) {
        if (!photoMode || !e.target.closest) return;
        if (e.target.closest('#photoBar, #photoPreviewModal, nav, #langBox, .msi-toast, .menu-card, .submenu-card, .portal-card, .game-card, #welcome, #msiCrumbs')) return;
        var img = e.target.tagName === 'IMG' ? e.target : null;
        if (!img) {
            var cardWrap = e.target.closest('.situation-card, .emotion-card');
            if (cardWrap) img = cardWrap.querySelector('img');
        }
        if (!img || img.hasAttribute('data-keep') || img.classList.contains('msi-badge-img')) return;
        e.preventDefault(); e.stopImmediatePropagation();
        var name = origOf(img);
        if (!allowed(name)) { msiToast('🔒 ' + X().locked, null, 4); return; }
        target = name; picker.click();
    }, true);

    // ---- Parent Portal page (Studio Gallery + Photo Mode launcher) ----
    var activeMod = 'all', activeStatus = 'all';
    var page = document.createElement('div'); page.id = 'parentPhotosPage';
    page.style.cssText = 'display:none;min-height:100vh;padding:20px 20px 110px;background:var(--nu-bg,#fbf6ee);';
    page.innerHTML = '<div id="parentPhotosBody" style="max-width:520px;margin:0 auto;"></div>';
    document.getElementById('parentVoicePage').insertAdjacentElement('afterend', page);

    function renderPage() {
        var x = X(), t = translations[currentLang];
        var body = document.getElementById('parentPhotosBody');
        body.innerHTML = '<button type="button" class="pr-back" onclick="showPage(\'parentPortal\')">← ' + (t.back || 'Back') + '</button>' +
            '<h1 class="pr-h1">📷 ' + x.title + '</h1><p class="pr-sub">' + x.desc + '</p>' +
            '<div class="pr-card"><ol class="v-steps">' + x.steps.map(function(s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' +
            '<button type="button" class="v-btn" id="phStart" style="width:100%;margin:4px 0 10px;">' + x.start + '</button>' +
            '<div class="v-warn">🔒 ' + x.safety + '</div></div>' +
            '<div class="pr-card">' +
                '<div class="ph-head">' +
                    '<div><h2 class="pr-h2" style="margin-bottom:2px;">' + x.list + '</h2><div id="phSummary" class="pr-muted" style="font-size:13.5px;"></div></div>' +
                    '<div class="seg ph-status-seg" role="radiogroup">' +
                        '<button type="button" role="radio" aria-checked="' + (activeStatus === 'all') + '" class="seg-btn' + (activeStatus === 'all' ? ' on show' : '') + '" data-pstat="all">' + x.filterAll + '</button>' +
                        '<button type="button" role="radio" aria-checked="' + (activeStatus === 'replaced') + '" class="seg-btn' + (activeStatus === 'replaced' ? ' on show' : '') + '" data-pstat="replaced">' + x.filterReplaced + '</button>' +
                    '</div>' +
                '</div>' +
                '<div id="phModTabs" class="ph-tabs" role="tablist"></div>' +
                '<div id="phList" class="ph-grid"></div>' +
            '</div>';
        document.getElementById('phStart').onclick = startPhotoMode;
        body.querySelectorAll('[data-pstat]').forEach(function(b) {
            b.onclick = function() { var y = window.scrollY; activeStatus = b.getAttribute('data-pstat'); renderPage(); window.scrollTo(0, y); };
        });
        renderList();
    }

    function renderList() {
        var list = document.getElementById('phList'); if (!list) return;
        var x = X(), cat = collectCatalog();
        var replacedCount = cat.filter(function(it) { return !!urls[it.name]; }).length;
        var sumEl = document.getElementById('phSummary');
        if (sumEl) sumEl.textContent = x.summaryCount.replace('{n}', replacedCount).replace('{t}', cat.length);

        var tabsEl = document.getElementById('phModTabs');
        if (tabsEl) {
            var tabHtml = '<button type="button" role="tab" aria-selected="' + (activeMod === 'all') + '" class="ph-tab' + (activeMod === 'all' ? ' on' : '') + '" data-pmod="all">' + x.modAll + '</button>';
            Object.keys(x.mods).forEach(function(m) {
                tabHtml += '<button type="button" role="tab" aria-selected="' + (activeMod === m) + '" class="ph-tab' + (activeMod === m ? ' on' : '') + '" data-pmod="' + m + '">' + x.mods[m] + '</button>';
            });
            tabsEl.innerHTML = tabHtml;
            tabsEl.querySelectorAll('[data-pmod]').forEach(function(b) {
                b.onclick = function() { var y = window.scrollY; activeMod = b.getAttribute('data-pmod'); renderList(); window.scrollTo(0, y); };
            });
        }

        var shown = cat.filter(function(it) {
            if (activeMod !== 'all' && it.mod !== activeMod) return false;
            if (activeStatus === 'replaced' && !urls[it.name]) return false;
            return true;
        });

        list.innerHTML = '';
        if (!shown.length) {
            var empty = document.createElement('p');
            empty.className = 'pr-muted ph-empty';
            empty.textContent = activeStatus === 'replaced' ? x.noneReplaced : x.none;
            list.appendChild(empty);
        } else {
            shown.forEach(function(it) {
                var n = it.name, custom = urls[n];
                var cell = document.createElement('div');
                cell.className = 'ph-cell' + (custom ? ' is-custom' : '');
                var origSrc = window.msiGenderSrc ? msiGenderSrc(n) : n;

                var thumbHtml = custom
                    ? '<div class="ph-pair"><img data-keep alt="" loading="lazy"><span>→</span><img data-keep alt="" loading="lazy"></div>'
                    : '<div class="ph-single"><img data-keep alt="" loading="lazy"></div>';
                cell.innerHTML = thumbHtml +
                    '<div class="ph-meta"><div class="ph-name"></div><div class="ph-stat"></div></div>' +
                    '<div class="ph-acts"><button type="button" class="ph-btn-rep"></button>' +
                    (custom ? '<button type="button" class="ph-btn-orig"></button>' : '') + '</div>';

                var imgs = cell.querySelectorAll('img');
                imgs[0].src = origSrc; imgs[0].alt = it.label;
                if (custom && imgs[1]) { imgs[1].src = custom; imgs[1].alt = it.label; }

                cell.querySelector('.ph-name').textContent = it.label;
                cell.querySelector('.ph-stat').textContent = custom ? x.statusCustom : x.statusOrig;

                var repBtn = cell.querySelector('.ph-btn-rep');
                repBtn.textContent = custom ? ('📷 ' + x.change) : ('📷 ' + x.replace);
                repBtn.onclick = function() { target = n; picker.click(); };

                var origBtn = cell.querySelector('.ph-btn-orig');
                if (origBtn) {
                    origBtn.textContent = '↺ ' + x.original;
                    origBtn.onclick = function() { del(n); msiToast(x.reverted, null, 3); };
                }
                list.appendChild(cell);
            });
        }

        if (Object.keys(urls).length) {
            var all = document.createElement('button');
            all.type = 'button';
            all.className = 'pr-reset';
            all.textContent = x.removeAll;
            all.onclick = function() { msiConfirm(x.removeAllConfirm, function() { Object.keys(urls).forEach(del); }); };
            list.appendChild(all);
        }
    }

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
        if (previewModal.classList.contains('active')) renderPreviewModal();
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
              send: 'Send', sent: 'Thank you! Feedback sent.', queued: 'Saved. It will be sent when you are online.', failed: 'Could not send feedback. Please check your message.', empty: 'Please write a message first.',
              privacy: 'We receive your message, the page and language. No child information or photos are sent.',
              review: 'Review lessons page by page', reviewDesc: 'Turn on Review Mode, then go through the lessons. A bar at the bottom asks if each page is clear.',
              reviewStart: '🔎 Start Review Mode', clear: 'Was this page clear?', commentPh: 'What could be better? (optional)', finish: 'Finish',
              inbox: 'Team inbox', inboxDesc: 'For the app team only.', key: 'Team key', open: 'Open', wrongKey: 'Team key not accepted.', notConnected: 'Feedback storage is not connected yet.', check: 'Check setup & test Telegram', chkStorage: 'Storage', chkTelegram: 'Telegram', chkOk: 'working', chkNo: 'not working',
              total: 'messages', noItems: 'No feedback yet.', all: 'All', pageOnly: 'Page reviews', generalOnly: 'General' },
        my: { card: 'Maklum balas', title: 'Hantar maklum balas', desc: 'Beritahu kami apa yang berkesan dan apa yang perlu diperbaiki. Kami gunakannya untuk mengemas kini pelajaran.',
              cats: ['Maklum balas umum', 'Aduan', 'Pepijat (sesuatu tidak berfungsi)', 'Idea', 'Kandungan pelajaran', 'Lain-lain'], catLbl: 'Tentang', comment: 'Mesej anda', contact: 'E-mel (pilihan, jika mahu balasan)',
              send: 'Hantar', sent: 'Terima kasih! Maklum balas dihantar.', queued: 'Disimpan. Akan dihantar apabila dalam talian.', failed: 'Tidak dapat menghantar maklum balas. Sila semak mesej anda.', empty: 'Sila tulis mesej dahulu.',
              privacy: 'Kami menerima mesej anda, halaman dan bahasa. Tiada maklumat anak atau foto dihantar.',
              review: 'Semak pelajaran halaman demi halaman', reviewDesc: 'Hidupkan Mod Semakan, kemudian lalui pelajaran. Bar di bawah akan bertanya sama ada setiap halaman jelas.',
              reviewStart: '🔎 Mula Mod Semakan', clear: 'Adakah halaman ini jelas?', commentPh: 'Apa yang boleh diperbaiki? (pilihan)', finish: 'Selesai',
              inbox: 'Peti masuk pasukan', inboxDesc: 'Untuk pasukan aplikasi sahaja.', key: 'Kunci pasukan', open: 'Buka', wrongKey: 'Kunci pasukan tidak diterima.', notConnected: 'Storan maklum balas belum disambungkan.', check: 'Semak tetapan & uji Telegram', chkStorage: 'Storan', chkTelegram: 'Telegram', chkOk: 'berfungsi', chkNo: 'tidak berfungsi',
              total: 'mesej', noItems: 'Belum ada maklum balas.', all: 'Semua', pageOnly: 'Semakan halaman', generalOnly: 'Umum' },
        zh: { card: '意见反馈', title: '发送反馈', desc: '告诉我们哪些有用、哪些需要改进。我们会据此更新课程。',
              cats: ['一般反馈', '投诉', '错误（某些功能无法使用）', '建议', '课程内容', '其他'], catLbl: '关于', comment: '您的留言', contact: '电子邮件（可选，需要回复时填写）',
              send: '发送', sent: '谢谢！反馈已发送。', queued: '已保存，联网后会自动发送。', failed: '无法发送反馈，请检查您的留言内容。', empty: '请先写下留言。',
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
            .then(function(r) {
                if (r.ok) return { ok: true };
                if (r.status === 400 || r.status === 413) {
                    return r.json().catch(function() { return {}; }).then(function(d) {
                        return { ok: false, rejected: true, error: (d && d.error) || '' };
                    });
                }
                throw new Error(r.status);
            });
    }
    function send(item, done) {
        item.lang = currentLang; item.version = version(); item.device = device();
        post(item).then(function(res) {
            if (res && res.ok) { done('sent'); flush(); }
            else done('rejected', res && res.error);
        }).catch(function() {
            var q = queue(); q.push(item); saveQueue(q); done('queued');
        });
    }
    var flushing = false;
    function flush() {
        if (flushing) return;
        var q = queue();
        if (!q.length) return;
        flushing = true;
        var item = q[0];
        post(item).then(function(res) {
            if (res && (res.ok || res.rejected)) {
                var latest = queue();
                var sentJson = JSON.stringify(item);
                if (latest.length && JSON.stringify(latest[0]) === sentJson) {
                    latest.shift();
                } else {
                    var idx = latest.findIndex(function(x) { return JSON.stringify(x) === sentJson; });
                    if (idx !== -1) latest.splice(idx, 1);
                }
                saveQueue(latest);
                flushing = false;
                if (latest.length) flush();
            } else {
                flushing = false;
            }
        }).catch(function() {
            flushing = false;
        });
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
        var prevInput = bar.querySelector('.rv-comment');
        var draft = (info.id !== lastPage) ? '' : (prevInput ? prevInput.value : '');
        if (info.id !== lastPage) { rating = ''; lastPage = info.id; }
        bar.innerHTML = '<div class="rv-top"><b>🔎 ' + x.clear + '</b><button class="rv-fin">✓ ' + x.finish + '</button></div>' +
            '<div class="rv-page"></div>' +
            '<div class="rv-row"><button class="rv-up' + (rating === 'up' ? ' on' : '') + '" aria-label="Yes">👍</button><button class="rv-down' + (rating === 'down' ? ' on' : '') + '" aria-label="No">👎</button>' +
            '<input class="rv-comment" type="text" maxlength="500"><button class="rv-send">' + x.send + '</button></div>';
        bar.querySelector('.rv-page').textContent = info.title;
        var commentInput = bar.querySelector('.rv-comment');
        commentInput.placeholder = x.commentPh;
        commentInput.value = draft;
        bar.querySelector('.rv-up').onclick = function() { rating = 'up'; renderBar(); };
        bar.querySelector('.rv-down').onclick = function() { rating = 'down'; renderBar(); bar.querySelector('.rv-comment').focus(); };
        bar.querySelector('.rv-fin').onclick = stopReview;
        bar.querySelector('.rv-send').onclick = function() {
            var c = bar.querySelector('.rv-comment').value.trim();
            if (!rating && !c) { msiToast(x.empty, null, 3); return; }
            send({ kind: 'page', page: info.id + ' | ' + info.title, rating: rating, comment: c }, function(status, err) {
                msiToast(status === 'sent' ? x.sent : status === 'queued' ? x.queued : (err || x.failed), null, 3);
            });
            bar.querySelector('.rv-comment').value = '';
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
                function(status, err) {
                    msiToast(status === 'sent' ? x.sent : status === 'queued' ? x.queued : (err || x.failed), null, 4);
                    if (status !== 'rejected') document.getElementById('fbText').value = '';
                });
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

// Keep page content clear of the Photo Mode / Review Mode / Recording Mode bar
(function() {
    var ids = ['photoBar', 'reviewBar', 'recBar'];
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
