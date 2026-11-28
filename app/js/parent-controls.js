(function() {
    var TOPIC_KEY = 'msiTopics', VOICE_KEY = 'msiVoice', REC_ON_KEY = 'msiUseRec';
    var TXT = {
        en: { topics: 'Topics', topicsDesc: 'Choose which topics your child can see.', show: 'Show', guided: 'With parent', hide: 'Hide',
              guidedTitle: 'Learn together', guidedDesc: 'This topic is set to learn with a parent. Parent, please enter your password.', wrongPass: 'Incorrect password!',
              enter: 'Enter', cancel: 'Cancel', voice: 'Voice', voiceDesc: 'Reading voice, pitch and speed, or record your own voice.',
              readVoice: 'Reading voice', voiceAuto: 'Default for this language', pitch: 'Pitch', speed: 'Speed', lower: 'Lower', higher: 'Higher', slower: 'Slower', faster: 'Faster',
              test: '▶ Test voice', resetVoice: 'Reset', voiceNote: 'Available voices (male/female) depend on this device. Voice names often say Male or Female.',
              testLine: 'Hello! Let us learn together today.', own: 'Your own voice', ownDesc: 'Turn on Recording Mode, then go through the lessons. Each time a line would be read aloud, it appears at the bottom with a Record button. Your recording then replaces the computer voice for that line.',
              ownSteps: ["Tap “Start recording” below. Recording Mode turns on and the lessons open.", "Open a lesson. Every sentence the app reads aloud appears in a dark bar at the bottom of the screen.", "Tap ● Record, read the sentence in the bar aloud, then tap ■ Stop. A ✓ shows it is saved.", "Tap 🔊 next to other sentences to bring them into the bar, and record them too.", "When you are done, tap “Finish” in the bar. Your child will now hear your voice for those sentences."], recLangNote: "Recordings are saved separately for each language. To record in another language, change the language at the top right first.", startRec: "🎙 Start recording", finishRec: "Finish", recIdle: "Recording Mode is on. Open a lesson: each sentence read aloud will appear here for you to record.", recordedIn: "Sentences recorded in English", fTag: "Female", mTag: "Male", auto: "Automatic",
              recMode: 'Recording Mode', useRec: 'Play my recordings to my child', recorded: 'Lines recorded (this language)', deleteAll: 'Delete all recordings', deleteAllConfirm: 'Delete all your recordings on this device?',
              readThis: 'Read aloud:', rec: '● Record', stop: '■ Stop', listen: '▶ Listen', del: '🗑 Delete', play: '▶ Play', playHint: 'Play this recording', delHint: 'Delete this recording', micError: 'Microphone not available. Please allow microphone access.', none: 'No recordings yet.' },
        my: { topics: 'Topik', topicsDesc: 'Pilih topik yang boleh dilihat oleh anak anda.', show: 'Tunjuk', guided: 'Bersama ibu bapa', hide: 'Sembunyi',
              guidedTitle: 'Belajar bersama', guidedDesc: 'Topik ini ditetapkan untuk dipelajari bersama ibu bapa. Ibu bapa, sila masukkan kata laluan.', wrongPass: 'Kata laluan salah!',
              enter: 'Masuk', cancel: 'Batal', voice: 'Suara', voiceDesc: 'Suara bacaan, nada dan kelajuan, atau rakam suara anda sendiri.',
              readVoice: 'Suara bacaan', voiceAuto: 'Lalai untuk bahasa ini', pitch: 'Nada', speed: 'Kelajuan', lower: 'Rendah', higher: 'Tinggi', slower: 'Perlahan', faster: 'Laju',
              test: '▶ Uji suara', resetVoice: 'Set semula', voiceNote: 'Suara yang tersedia (lelaki/perempuan) bergantung pada peranti ini.',
              testLine: 'Helo! Mari kita belajar bersama hari ini.', own: 'Suara anda sendiri', ownDesc: 'Hidupkan Mod Rakaman, kemudian lalui pelajaran. Setiap ayat yang akan dibaca akan muncul di bawah dengan butang Rakam. Rakaman anda akan menggantikan suara komputer untuk ayat itu.',
              ownSteps: ["Tekan “Mula merakam” di bawah. Mod Rakaman dihidupkan dan pelajaran dibuka.", "Buka satu pelajaran. Setiap ayat yang dibaca oleh aplikasi akan muncul dalam bar gelap di bahagian bawah skrin.", "Tekan ● Rakam, baca ayat dalam bar dengan kuat, kemudian tekan ■ Henti. Tanda ✓ menunjukkan ia telah disimpan.", "Tekan 🔊 di sebelah ayat lain untuk memaparkannya dalam bar, dan rakam juga.", "Apabila selesai, tekan “Selesai” dalam bar. Anak anda kini akan mendengar suara anda untuk ayat-ayat tersebut."], recLangNote: "Rakaman disimpan berasingan untuk setiap bahasa. Untuk merakam dalam bahasa lain, tukar bahasa di bahagian atas kanan dahulu.", startRec: "🎙 Mula merakam", finishRec: "Selesai", recIdle: "Mod Rakaman dihidupkan. Buka satu pelajaran: setiap ayat yang dibaca akan muncul di sini untuk anda rakam.", recordedIn: "Ayat dirakam dalam Bahasa Melayu", fTag: "Wanita", mTag: "Lelaki", auto: "Automatik",
              recMode: 'Mod Rakaman', useRec: 'Mainkan rakaman saya kepada anak', recorded: 'Ayat dirakam (bahasa ini)', deleteAll: 'Padam semua rakaman', deleteAllConfirm: 'Padam semua rakaman anda pada peranti ini?',
              readThis: 'Baca dengan kuat:', rec: '● Rakam', stop: '■ Henti', listen: '▶ Dengar', del: '🗑 Padam', play: '▶ Main', playHint: 'Mainkan rakaman ini', delHint: 'Padam rakaman ini', micError: 'Mikrofon tidak tersedia. Sila benarkan akses mikrofon.', none: 'Belum ada rakaman.' },
        zh: { topics: '课程主题', topicsDesc: '选择孩子可以看到的主题。', show: '显示', guided: '家长陪同', hide: '隐藏',
              guidedTitle: '一起学习', guidedDesc: '此主题设置为需家长陪同学习。请家长输入密码。', wrongPass: '密码错误！',
              enter: '进入', cancel: '取消', voice: '语音', voiceDesc: '朗读声音、音调和语速，或录制您自己的声音。',
              readVoice: '朗读声音', voiceAuto: '此语言的默认声音', pitch: '音调', speed: '语速', lower: '低', higher: '高', slower: '慢', faster: '快',
              test: '▶ 试听', resetVoice: '重置', voiceNote: '可用的声音（男声/女声）取决于此设备。',
              testLine: '你好！今天我们一起学习吧。', own: '您自己的声音', ownDesc: '开启录音模式，然后浏览课程。每当有句子要朗读时，它会出现在底部并带有录音按钮。您的录音将替代该句的电脑语音。',
              ownSteps: ["点击下方“开始录音”。录音模式将开启并打开课程。", "打开一节课程。应用朗读的每一句话都会出现在屏幕底部的深色栏中。", "点击 ● 录音，大声读出栏中的句子，然后点击 ■ 停止。出现 ✓ 表示已保存。", "点击其他句子旁的 🔊，把它们显示到栏中并继续录音。", "完成后，点击栏中的“完成”。孩子之后就会听到您为这些句子录制的声音。"], recLangNote: "录音按语言分别保存。如需录制其他语言，请先在右上角切换语言。", startRec: "🎙 开始录音", finishRec: "完成", recIdle: "录音模式已开启。打开一节课程：朗读的每一句话都会显示在这里供您录音。", recordedIn: "已录制的中文句子", fTag: "女声", mTag: "男声", auto: "自动",
              recMode: '录音模式', useRec: '给孩子播放我的录音', recorded: '已录制句数（当前语言）', deleteAll: '删除所有录音', deleteAllConfirm: '删除此设备上的所有录音？',
              readThis: '请朗读：', rec: '● 录音', stop: '■ 停止', listen: '▶ 试听', del: '🗑 删除', play: '▶ 播放', playHint: '播放这段录音', delHint: '删除这段录音', micError: '无法使用麦克风，请允许麦克风权限。', none: '还没有录音。' }
    };
    function T() { return TXT[currentLang] || TXT.en; }
    function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
    function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

    // ---------- Topic visibility ----------
    var topics = load(TOPIC_KEY, {});
    // Puberty-specific topics default to "With parent" (replaces the old fixed password)
    window.msiTopicMode = function(id) {
        var m = topics[id] || (id === '4-2' || id === '4-3' ? 'guided' : 'show');
        return m === 'guided' && msiSelfUser() ? 'show' : m; // nobody to learn "with" when the learner uses it alone
    };
    function visibleItems(mid) { return subModulesData[mid].items.filter(function(it) { return msiTopicMode(it.id) !== 'hide'; }); }

    var origRender = window.renderSubModules;
    window.renderSubModules = function(moduleId) {
        origRender.apply(this, arguments);
        var cards = document.querySelectorAll('#subModuleList .submenu-card');
        subModulesData[moduleId].items.forEach(function(it, i) {
            var m = msiTopicMode(it.id);
            if (!cards[i]) return;
            if (m === 'hide') cards[i].style.display = 'none';
            if (m === 'guided') {
                var box = cards[i].querySelector('.submenu-badges');
                if (!box) { box = document.createElement('div'); box.className = 'submenu-badges'; box.style.cssText = 'margin-left:auto;display:flex;align-items:center;gap:8px;flex-shrink:0;'; cards[i].appendChild(box); }
                var guidedHtml = window.msiBadgeIcon
                    ? '<span class="msi-guided-pill" aria-label="' + T().guided + '" title="' + T().guided + '">' + window.msiBadgeIcon('guided', 22) + '<span class="msi-guided-txt">' + T().guided + '</span></span>'
                    : '<span style="font-size:22px;" aria-label="' + T().guided + '">👨‍👩‍👧</span>';
                box.insertAdjacentHTML('beforeend', guidedHtml);
            }
        });
    };
    var guidedTarget = null;
    var origOpen = window.openSubModule;
    window.openSubModule = function(subId) {
        if (msiTopicMode(subId) === 'hide') return;
        if (msiSelfUser()) { guidedTarget = null; return origOpen.apply(this, arguments); }
        if (msiTopicMode(subId) === 'guided' && guidedTarget !== subId && !msiPwHas()) {
            msiOpenSetPassword(function() { guidedTarget = subId; openSubModule(subId); });
            return;
        }
        if (msiTopicMode(subId) === 'guided' && guidedTarget !== subId) {
            var t = T();
            document.getElementById('guidedTitle').textContent = '👨‍👩‍👧 ' + t.guidedTitle;
            document.getElementById('guidedDesc').textContent = t.guidedDesc;
            document.getElementById('guidedEnter').textContent = t.enter;
            document.getElementById('guidedCancel').textContent = t.cancel;
            document.getElementById('guidedPass').value = '';
            document.getElementById('guidedError').style.display = 'none';
            document.getElementById('guidedModal').dataset.sub = subId;
            document.getElementById('guidedModal').classList.add('active');
            setTimeout(function() { document.getElementById('guidedPass').focus(); }, 50);
            return;
        }
        guidedTarget = null;
        return origOpen.apply(this, arguments);
    };
    function guidedSubmit() {
        var pass = document.getElementById('guidedPass').value;
        msiPwCheck(pass).then(function(ok) {
            if (ok) {
                document.getElementById('guidedModal').classList.remove('active');
                guidedTarget = document.getElementById('guidedModal').dataset.sub;
                openSubModule(guidedTarget);
            } else {
                var e = document.getElementById('guidedError');
                e.textContent = T().wrongPass; e.style.display = 'block';
            }
        });
    }
    document.getElementById('guidedEnter').onclick = guidedSubmit;
    document.getElementById('guidedPass').addEventListener('keydown', function(e) { if (e.key === 'Enter') guidedSubmit(); });
    document.getElementById('guidedCancel').onclick = function() { document.getElementById('guidedModal').classList.remove('active'); };

    function hideEmptyModules() {
        document.querySelectorAll('.menu-card').forEach(function(card) {
            card.style.display = visibleItems(card.getAttribute('data-module')).length ? 'flex' : 'none';
        });
    }

    function renderTopicsPage() {
        var t = translations[currentLang], x = T();
        var h = '<button class="pr-back" onclick="showPage(\'parentPortal\')">← ' + (t.back || 'Back') + '</button>' +
            '<h1 class="pr-h1">📚 ' + x.topics + '</h1><p class="pr-sub">' + x.topicsDesc + '</p>';
        Object.keys(subModulesData).forEach(function(mid) {
            var md = subModulesData[mid];
            h += '<div class="pr-card"><h2 class="pr-h2">' + (t[md.titleKey] || md.title) + '</h2>';
            md.items.forEach(function(it) {
                var m = msiTopicMode(it.id);
                h += '<div class="pr-item"><div class="pr-name">' + it.icon + ' ' + (t[it.titleKey] || it.title) + '</div><div class="seg" role="radiogroup">' +
                    (msiSelfUser() ? ['show', 'hide'] : ['show', 'guided', 'hide']).map(function(v) {
                        return '<button role="radio" aria-checked="' + (m === v) + '" class="seg-btn' + (m === v ? ' on ' + v : '') + '" onclick="msiSetTopic(\'' + it.id + '\',\'' + v + '\')">' +
                            (v === 'show' ? '👁 ' : v === 'guided' ? '👨‍👩‍👧 ' : '🚫 ') + x[v] + '</button>';
                    }).join('') + '</div></div>';
            });
            h += '</div>';
        });
        document.getElementById('parentTopicsBody').innerHTML = h;
    }
    window.msiSetTopic = function(id, mode) {
        topics[id] = mode;
        store(TOPIC_KEY, topics);
        var y = window.scrollY; renderTopicsPage(); window.scrollTo(0, y);
    };

    // ---------- Voice settings ----------
    var voiceCfg = load(VOICE_KEY, { pitch: 1, rate: 0.9, voices: {} });
    function langPrefix() { return currentLang === 'zh' ? 'zh' : currentLang === 'my' ? 'ms' : 'en'; }
    function langVoices() {
        var all = ('speechSynthesis' in window) ? speechSynthesis.getVoices() : [];
        var p = langPrefix();
        var list = all.filter(function(v) { return v.lang.toLowerCase().indexOf(p) === 0; });
        if (p === 'ms' && !list.length) list = all.filter(function(v) { return v.lang.toLowerCase().indexOf('id') === 0; }); // Indonesian is close to Malay
        return list;
    }
    function voiceGender(name) {
        var n = name.toLowerCase();
        if (/female|woman|samantha|victoria|karen|moira|tessa|fiona|zira|aria|jenny|libby|sonia|natasha|serena|allison|ava|susan|hazel|heera|xiaoxiao|xiaoyi|yaoyao|huihui|ting-ting|tingting|mei-jia|meijia|sin-ji|sinji|yasmin|damayanti|amira/.test(n)) return 'female';
        if (/\bmale\b|daniel|alex|fred|thomas|\btom\b|david|mark|guy|ryan|george|james|oliver|rishi|aaron|arthur|yunxi|yunyang|kangkang|osman|ardi|li-?mu/.test(n)) return 'male';
        return null;
    }
    window.msiVoiceFor = function() {
        var vs = langVoices(), name = voiceCfg.voices[currentLang];
        if (name) { var v = vs.find(function(v) { return v.name === name; }); if (v) return v; }
        var match = voiceCfg.gender ? vs.find(function(v) { return voiceGender(v.name) === voiceCfg.gender; }) : null;
        return match || vs[0] || null; // any voice in the right language beats an English voice reading Malay/Chinese
    };
    window.msiVoiceCfg = function() {
        var pitch = voiceCfg.pitch;
        // No matching male/female voice on this device: shift the pitch instead
        var cur = msiVoiceFor(), cg = cur ? voiceGender(cur.name) : null;
        if (voiceCfg.gender && (!cur || (cg && cg !== voiceCfg.gender))) pitch = Math.max(0.1, Math.min(2, pitch * (voiceCfg.gender === 'female' ? 1.25 : 0.75)));
        return { rate: voiceCfg.rate, pitch: pitch, gender: voiceCfg.gender };
    };
    window.msiSetVoiceGender = function(g) { voiceCfg.gender = g; voiceCfg.voices = {}; store(VOICE_KEY, voiceCfg); };

    // ---------- Recorded voice (IndexedDB) ----------
    var db = null, recURL = {}, recCount = {};
    var useRec = load(REC_ON_KEY, true), recMode = false;
    function key(text) { return currentLang + '|' + String(text).trim(); }
    function openDB(cb) {
        if (!('indexedDB' in window)) return;
        try {
            var r = indexedDB.open('msiVoice', 1);
            r.onupgradeneeded = function() { r.result.createObjectStore('rec'); };
            r.onsuccess = function() { db = r.result; cb(); };
        } catch (e) {}
    }
    function tx(mode) { return db.transaction('rec', mode).objectStore('rec'); }
    function loadAll() {
        var st = tx('readonly'), req = st.openCursor();
        req.onsuccess = function() {
            var c = req.result;
            if (!c) { refreshVoicePage(); return; }
            recURL[c.key] = URL.createObjectURL(c.value.blob);
            c.continue();
        };
    }
    function saveRec(k, blob) {
        if (recURL[k]) URL.revokeObjectURL(recURL[k]);
        recURL[k] = URL.createObjectURL(blob);
        if (db) tx('readwrite').put({ blob: blob, t: Date.now() }, k);
    }
    function delRec(k) {
        if (recURL[k]) URL.revokeObjectURL(recURL[k]);
        delete recURL[k];
        if (db) tx('readwrite').delete(k);
    }
    openDB(loadAll);

    var player = new Audio();
    window.msiVoicePlaying = function() { return !player.paused; };
    var origCancel = speechSynthesis && speechSynthesis.cancel ? speechSynthesis.cancel.bind(speechSynthesis) : null;
    if (origCancel) speechSynthesis.cancel = function() { player.pause(); origCancel(); };

    var origSpeak = window.speak;
    window.speak = function(text, onEnd) {
        if (!text) return;
        var k = key(text);
        if (recMode) showRecBar(text);
        if (useRec && recURL[k]) {
            if (origCancel) origCancel();
            player.pause();
            player.src = recURL[k];
            player.onended = onEnd || null;
            player.play().catch(function() {});
            return;
        }
        return origSpeak.apply(this, arguments);
    };

    // Recording bar
    var mediaRec = null, chunks = [], barText = '';
    function showRecBar(text) {
        barText = text;
        document.getElementById('recBar').style.display = 'block';
        renderRecBar();
    }
    function finishRecording() {
        if (mediaRec && mediaRec.state === 'recording') mediaRec.stop();
        recMode = false; barText = '';
        document.getElementById('recBar').style.display = 'none';
        showPage('parentVoice');
    }
    function startRecording() {
        recMode = true; barText = '';
        showPage('contents');
        document.getElementById('recBar').style.display = 'block';
        renderRecBar();
    }
    function renderRecBar() {
        var x = T(), k = key(barText), rec = mediaRec && mediaRec.state === 'recording';
        var bar = document.getElementById('recBar');
        var top = '<div class="rb-top"><b>🎙 ' + x.recMode + '</b><button class="rb-fin" id="rbFin">✓ ' + x.finishRec + '</button></div>';
        if (!barText) {
            bar.innerHTML = top + '<div class="rb-text rb-idle"></div>';
            bar.querySelector('.rb-text').textContent = x.recIdle;
            document.getElementById('rbFin').onclick = finishRecording;
            return;
        }
        bar.innerHTML = top + '<div class="rb-lbl">' + x.readThis + '</div>' +
            '<div class="rb-text"></div>' +
            '<div class="rb-btns"><button class="rb-rec' + (rec ? ' on' : '') + '" id="rbRec">' + (rec ? x.stop : x.rec) + '</button>' +
            '<button id="rbPlay"' + (rec ? ' disabled' : '') + '>' + x.listen + '</button>' +
            (recURL[k] && !rec ? '<button id="rbDel" title="' + x.delHint + '" aria-label="' + x.delHint + '">' + x.del + '</button>' : '') +
            (recURL[k] && !rec ? '<span class="rb-ok">✓</span>' : '') + '</div>';
        document.querySelector('#recBar .rb-text').textContent = barText;
        document.getElementById('rbFin').onclick = finishRecording;
        document.getElementById('rbRec').onclick = toggleRecord;
        document.getElementById('rbPlay').onclick = function() {
            var was = recMode; recMode = false; speak(barText); recMode = was;
        };
        var d = document.getElementById('rbDel');
        if (d) d.onclick = function() { delRec(key(barText)); renderRecBar(); };
    }
    function toggleRecord() {
        if (mediaRec && mediaRec.state === 'recording') { mediaRec.stop(); return; }
        if (!navigator.mediaDevices || !window.MediaRecorder) { msiAlert(T().micError); return; }
        speechSynthesis.cancel();
        var k = key(barText);
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function(stream) {
            chunks = [];
            mediaRec = new MediaRecorder(stream);
            mediaRec.ondataavailable = function(e) { if (e.data.size) chunks.push(e.data); };
            mediaRec.onstop = function() {
                stream.getTracks().forEach(function(tr) { tr.stop(); });
                if (chunks.length) saveRec(k, new Blob(chunks, { type: mediaRec.mimeType || 'audio/webm' }));
                renderRecBar();
            };
            mediaRec.start();
            renderRecBar();
        }).catch(function() { msiAlert(T().micError); });
    }

    // Warn when the device has no voice for the chosen language
    var NOVOICE = {
        en: { name: { en: 'English', my: 'Malay', zh: 'Chinese' }, msg: 'This device has no {l} voice, so {using} reads the lessons and it may sound wrong. To fix it: Android: Settings → Accessibility → Text-to-speech → Google → Install voice data → {l}. iPhone/iPad: Settings → Accessibility → Spoken Content → Voices → {l}. Or record your own voice below.', id: 'an Indonesian voice (close to Malay)', other: 'another language’s voice' },
        my: { name: { en: 'Inggeris', my: 'Melayu', zh: 'Cina' }, msg: 'Peranti ini tiada suara {l}, jadi {using} membaca pelajaran dan bunyinya mungkin pelik. Cara membaiki: Android: Tetapan → Kebolehcapaian → Teks-ke-pertuturan → Google → Pasang data suara → {l}. iPhone/iPad: Tetapan → Kebolehcapaian → Kandungan Dituturkan → Suara → {l}. Atau rakam suara anda di bawah.', id: 'suara Bahasa Indonesia (hampir sama dengan Melayu)', other: 'suara bahasa lain' },
        zh: { name: { en: '英语', my: '马来语', zh: '中文' }, msg: '此设备没有{l}语音，因此由{using}朗读课程，听起来可能不自然。解决方法：Android：设置 → 无障碍 → 文字转语音 → Google → 安装语音数据 → {l}。iPhone/iPad：设置 → 辅助功能 → 朗读内容 → 声音 → {l}。或在下方录制您自己的声音。', id: '印尼语语音（与马来语相近）', other: '其他语言的语音' }
    };
    function noVoiceNote() {
        if (!('speechSynthesis' in window) || !speechSynthesis.getVoices().length) return '';
        var p = langPrefix(), all = speechSynthesis.getVoices();
        if (all.some(function(v) { return v.lang.toLowerCase().indexOf(p) === 0; })) return '';
        var n = NOVOICE[currentLang] || NOVOICE.en, usingId = p === 'ms' && langVoices().length;
        return '<div class="v-warn">⚠️ ' + n.msg.replace(/\{l\}/g, n.name[currentLang]).replace('{using}', usingId ? n.id : n.other) + '</div>';
    }

    // ---------- Voice page ----------
    function renderVoicePage() {
        var t = translations[currentLang], x = T();
        var vs = langVoices(), sel = voiceCfg.voices[currentLang] || '';
        var g = voiceCfg.gender, tag = function(v) { var vg = voiceGender(v.name); return vg === 'female' ? ' · ' + x.fTag : vg === 'male' ? ' · ' + x.mTag : ''; };
        vs = vs.slice().sort(function(a, b) { return (voiceGender(b.name) === g) - (voiceGender(a.name) === g); });
        var autoV = (function() { var keep = voiceCfg.voices[currentLang]; voiceCfg.voices[currentLang] = ''; var v = msiVoiceFor(); voiceCfg.voices[currentLang] = keep; return v; })();
        var opts = '<option value="">' + x.auto + (autoV ? ': ' + autoV.name : (g ? ' (' + (g === 'female' ? x.fTag : x.mTag) + ')' : '')) + '</option>' + vs.map(function(v) {
            return '<option value="' + v.name.replace(/"/g, '&quot;') + '"' + (v.name === sel ? ' selected' : '') + '>' + v.name + tag(v) + '</option>';
        }).join('');
        var mine = Object.keys(recURL).filter(function(k) { return k.indexOf(currentLang + '|') === 0; });
        var h = '<button class="pr-back" onclick="showPage(\'parentPortal\')">← ' + (t.back || 'Back') + '</button>' +
            '<h1 class="pr-h1">🔊 ' + x.voice + '</h1><p class="pr-sub">' + x.voiceDesc + '</p>' +
            '<div class="pr-card"><h2 class="pr-h2">' + x.readVoice + '</h2>' + noVoiceNote() +
            '<select id="vSel" class="v-sel">' + opts + '</select>' +
            '<label class="v-lbl">' + x.pitch + ' <span>' + x.lower + '</span><input type="range" id="vPitch" min="0.5" max="1.6" step="0.1" value="' + voiceCfg.pitch + '"><span>' + x.higher + '</span></label>' +
            '<label class="v-lbl">' + x.speed + ' <span>' + x.slower + '</span><input type="range" id="vRate" min="0.5" max="1.3" step="0.05" value="' + voiceCfg.rate + '"><span>' + x.faster + '</span></label>' +
            '<div style="display:flex;gap:10px;margin-top:12px;"><button class="v-btn" id="vTest">' + x.test + '</button><button class="v-btn v-plain" id="vReset">' + x.resetVoice + '</button></div>' +
            '<p class="pr-muted" style="font-size:14px;margin-top:10px;">' + x.voiceNote + '</p></div>' +
            '<div class="pr-card"><h2 class="pr-h2">🎙 ' + x.own + '</h2>' + '<ol class="v-steps">' + x.ownSteps.map(function(st) { return '<li>' + st + '</li>'; }).join('') + '</ol>' +
            '<button class="v-btn" id="vStartRec" style="width:100%;margin:6px 0 10px;">' + x.startRec + '</button>' +
            '<p class="pr-muted" style="font-size:14px;line-height:1.5;margin:0 0 6px;">🌐 ' + x.recLangNote + '</p>' +
            '<label class="v-row"><span>' + x.recMode + '</span><input type="checkbox" id="vRecMode"' + (recMode ? ' checked' : '') + '></label>' +
            '<label class="v-row"><span>' + x.useRec + '</span><input type="checkbox" id="vUseRec"' + (useRec ? ' checked' : '') + '></label>' +
            '<p style="font-weight:700;color:#1565C0;margin:12px 0 6px;">' + x.recordedIn + ': ' + mine.length + '</p><div id="vList"></div>' +
            (mine.length ? '<button class="pr-reset" id="vDelAll">' + x.deleteAll + '</button>' : '') + '</div>';
        document.getElementById('parentVoiceBody').innerHTML = h;
        var list = document.getElementById('vList');
        if (!mine.length) list.innerHTML = '<p class="pr-muted">' + x.none + '</p>';
        mine.forEach(function(k) {
            var row = document.createElement('div'); row.className = 'v-rec';
            var s = document.createElement('span'); s.textContent = k.slice(k.indexOf('|') + 1);
            var p = document.createElement('button'); p.textContent = x.play; p.title = x.playHint; p.setAttribute('aria-label', x.playHint);
            p.onclick = function() { player.src = recURL[k]; player.play(); };
            var d = document.createElement('button'); d.textContent = x.del; d.title = x.delHint; d.setAttribute('aria-label', x.delHint);
            d.onclick = function() { delRec(k); renderVoicePage(); };
            row.appendChild(s); row.appendChild(p); row.appendChild(d); list.appendChild(row);
        });
        document.getElementById('vSel').onchange = function() {
            voiceCfg.voices[currentLang] = this.value;
            var vg = this.value ? voiceGender(this.value) : null;
            if (vg) voiceCfg.gender = vg; // keep the Female/Male buttons in step with the chosen voice
            store(VOICE_KEY, voiceCfg);
            renderVoicePage();
        };
        document.getElementById('vStartRec').onclick = startRecording;
        document.getElementById('vPitch').oninput = function() { voiceCfg.pitch = parseFloat(this.value); store(VOICE_KEY, voiceCfg); };
        document.getElementById('vRate').oninput = function() { voiceCfg.rate = parseFloat(this.value); store(VOICE_KEY, voiceCfg); };
        document.getElementById('vTest').onclick = function() { var u = useRec; useRec = false; speak(x.testLine); useRec = u; };
        document.getElementById('vReset').onclick = function() { voiceCfg = { pitch: 1, rate: 0.9, voices: {}, gender: voiceCfg.gender }; store(VOICE_KEY, voiceCfg); renderVoicePage(); };
        document.getElementById('vRecMode').onchange = function() {
            recMode = this.checked; barText = '';
            var bar = document.getElementById('recBar');
            if (recMode) { bar.style.display = 'block'; renderRecBar(); } else bar.style.display = 'none';
        };
        document.getElementById('vUseRec').onchange = function() { useRec = this.checked; store(REC_ON_KEY, useRec); };
        var da = document.getElementById('vDelAll');
        if (da) da.onclick = function() { msiConfirm(x.deleteAllConfirm, function() { mine.forEach(delRec); renderVoicePage(); }); };
    }
    function refreshVoicePage() { var p = document.getElementById('parentVoicePage'); if (p && p.style.display === 'block') renderVoicePage(); }
    if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = refreshVoicePage;

    // ---------- Page wiring ----------
    var EXTRA = { parentTopics: ['parentTopicsPage', renderTopicsPage], parentVoice: ['parentVoicePage', renderVoicePage] };
    var origShow = window.showPage;
    window.showPage = function(pageId) {
        Object.keys(EXTRA).forEach(function(k) { document.getElementById(EXTRA[k][0]).style.display = 'none'; });
        document.getElementById('guidedModal').classList.remove('active');
        var r = origShow.apply(this, arguments);
        if (EXTRA[pageId]) {
            document.getElementById(EXTRA[pageId][0]).style.display = 'block';
            document.getElementById('parentBtn').style.background = '#E3F2FD';
            EXTRA[pageId][1]();
            window.scrollTo(0, 0);
        }
        if (pageId === 'contents') hideEmptyModules();
        return r;
    };
    document.querySelectorAll('.portal-card[data-portal="topics"], .portal-card[data-portal="voice"]').forEach(function(c) {
        c.addEventListener('click', function() { showPage(c.getAttribute('data-portal') === 'topics' ? 'parentTopics' : 'parentVoice'); });
    });
    function refreshLabels() {
        var x = T();
        var a = document.querySelector('.portal-card[data-portal="topics"] .portal-label'), b = document.querySelector('.portal-card[data-portal="voice"] .portal-label');
        if (a) a.textContent = x.topics;
        if (b) b.textContent = x.voice;
    }
    var origLang = window.updateLanguage;
    window.updateLanguage = function() {
        var r = origLang.apply(this, arguments);
        refreshLabels();
        Object.keys(EXTRA).forEach(function(k) { if (document.getElementById(EXTRA[k][0]).style.display === 'block') EXTRA[k][1](); });
        if (document.getElementById('recBar').style.display === 'block') { barText = ''; renderRecBar(); }
        if (currentPage === 'contents') hideEmptyModules();
        return r;
    };
    refreshLabels();
})();

// ===== First-run parent setup & child profile =====
