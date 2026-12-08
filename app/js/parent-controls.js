(function() {
    var TOPIC_KEY = 'msiTopics', VOICE_KEY = 'msiVoice', REC_ON_KEY = 'msiUseRec';
    var TXT = {
        en: { topics: 'Topics', topicsDesc: 'Choose which topics your child can see.', show: 'Show', guided: 'With parent', hide: 'Hide',
              guidedTitle: 'Learn together', guidedDesc: 'This topic is set to learn with a parent. Parent, please enter your password.', wrongPass: 'Incorrect password!',
              enter: 'Enter', cancel: 'Cancel', voice: 'Voice', voiceDesc: 'Reading voice, pitch and speed, or record your own voice.',
              readVoice: 'Reading voice', voiceAuto: 'Default for this language', pitch: 'Pitch', speed: 'Speed', lower: 'Lower', higher: 'Higher', slower: 'Slower', faster: 'Faster',
              test: '▶ Test voice', resetVoice: 'Reset', voiceNote: 'Available voices (male/female) depend on this device. Voice names often say Male or Female.',
              testLine: 'Hello! Let us learn together today.', own: 'Your own voice', ownDesc: 'Record key sentences below or turn on Recording Mode while browsing lessons.',
              ownSteps: [
                  'Pick any sentence in the checklist below and tap “● Record”, or tap “🎙 Start recording” to record while browsing lessons.',
                  'Read the sentence aloud clearly, then tap “■ Stop” (or “↺ Re-take” to try again right away).',
                  'Tap “▶ Preview” before recording to hear the pacing, or “▶ Listen” to check your recording.'
              ],
              recLangNote: 'Recordings are saved separately for each language. To record in another language, change the language at the top right first.',
              startRec: '🎙 Start recording', finishRec: 'Finish',
              recIdle: 'Recording Mode is on. Open a lesson: each sentence read aloud appears here for you to record.',
              recordedIn: 'Sentences recorded in English', fTag: 'Female', mTag: 'Male', auto: 'Automatic',
              recMode: 'Recording Mode', useRec: 'Play my recordings to my child', recorded: 'Lines recorded (this language)',
              deleteAll: 'Delete all recordings', deleteAllConfirm: 'Delete all your recordings on this device?',
              readThis: 'Read aloud:', rec: '● Record', stop: '■ Stop', retake: '↺ Re-take', preview: '▶ Preview', listen: '▶ Listen',
              del: '🗑 Delete', play: '▶ Listen', playHint: 'Play this recording', delHint: 'Delete this recording',
              micError: 'Microphone not available. Please allow microphone access.', none: 'No sentences match this filter.',
              checklistTitle: 'Lesson phrase checklist',
              checklistSummary: '{n} of {t} key phrases recorded · {all} total in this language',
              filterAll: 'All', filterTodo: 'To record', filterDone: 'Recorded',
              modAll: 'All topics', modOther: 'Other lines',
              mods: { '1': '1 · Boundaries', '2': '2 · Safe Touch', '3': '3 · Feelings', '4': '4 · Growing Up', '5': '5 · My Circles' },
              statusRec: 'Recorded', statusTts: 'Computer voice', savedTag: 'Saved', recordingLive: 'Recording' },
        my: { topics: 'Topik', topicsDesc: 'Pilih topik yang boleh dilihat oleh anak anda.', show: 'Tunjuk', guided: 'Bersama ibu bapa', hide: 'Sembunyi',
              guidedTitle: 'Belajar bersama', guidedDesc: 'Topik ini ditetapkan untuk dipelajari bersama ibu bapa. Ibu bapa, sila masukkan kata laluan.', wrongPass: 'Kata laluan salah!',
              enter: 'Masuk', cancel: 'Batal', voice: 'Suara', voiceDesc: 'Suara bacaan, nada dan kelajuan, atau rakam suara anda sendiri.',
              readVoice: 'Suara bacaan', voiceAuto: 'Lalai untuk bahasa ini', pitch: 'Nada', speed: 'Kelajuan', lower: 'Rendah', higher: 'Tinggi', slower: 'Perlahan', faster: 'Laju',
              test: '▶ Uji suara', resetVoice: 'Set semula', voiceNote: 'Suara yang tersedia (lelaki/perempuan) bergantung pada peranti ini.',
              testLine: 'Helo! Mari kita belajar bersama hari ini.', own: 'Suara anda sendiri', ownDesc: 'Rakam ayat utama di bawah atau hidupkan Mod Rakaman semasa melayari pelajaran.',
              ownSteps: [
                  'Pilih mana-mana ayat dalam senarai di bawah dan tekan “● Rakam”, atau tekan “🎙 Mula merakam” untuk merakam terus di dalam pelajaran.',
                  'Baca ayat dengan jelas, kemudian tekan “■ Henti” (atau “↺ Rakam semula” untuk cuba lagi serta-merta).',
                  'Tekan “▶ Pratonton” sebelum merakam, atau “▶ Dengar” untuk menyemak rakaman anda.'
              ],
              recLangNote: 'Rakaman disimpan berasingan untuk setiap bahasa. Untuk merakam dalam bahasa lain, tukar bahasa di bahagian atas kanan dahulu.',
              startRec: '🎙 Mula merakam', finishRec: 'Selesai',
              recIdle: 'Mod Rakaman dihidupkan. Buka satu pelajaran: setiap ayat yang dibaca akan muncul di sini untuk anda rakam.',
              recordedIn: 'Ayat dirakam dalam Bahasa Melayu', fTag: 'Wanita', mTag: 'Lelaki', auto: 'Automatik',
              recMode: 'Mod Rakaman', useRec: 'Mainkan rakaman saya kepada anak', recorded: 'Ayat dirakam (bahasa ini)',
              deleteAll: 'Padam semua rakaman', deleteAllConfirm: 'Padam semua rakaman anda pada peranti ini?',
              readThis: 'Baca dengan kuat:', rec: '● Rakam', stop: '■ Henti', retake: '↺ Rakam semula', preview: '▶ Pratonton', listen: '▶ Dengar',
              del: '🗑 Padam', play: '▶ Dengar', playHint: 'Mainkan rakaman ini', delHint: 'Padam rakaman ini',
              micError: 'Mikrofon tidak tersedia. Sila benarkan akses mikrofon.', none: 'Tiada ayat dalam paparan ini.',
              checklistTitle: 'Senarai ayat pelajaran',
              checklistSummary: '{n} daripada {t} ayat utama dirakam · {all} jumlah dalam bahasa ini',
              filterAll: 'Semua', filterTodo: 'Belum dirakam', filterDone: 'Sudah dirakam',
              modAll: 'Semua topik', modOther: 'Ayat lain',
              mods: { '1': '1 · Sempadan', '2': '2 · Sentuhan Selamat', '3': '3 · Emosi', '4': '4 · Akil Baligh', '5': '5 · Bulatan Saya' },
              statusRec: 'Dirakam', statusTts: 'Suara komputer', savedTag: 'Disimpan', recordingLive: 'Merakam' },
        zh: { topics: '课程主题', topicsDesc: '选择孩子可以看到的主题。', show: '显示', guided: '家长陪同', hide: '隐藏',
              guidedTitle: '一起学习', guidedDesc: '此主题设置为需家长陪同学习。请家长输入密码。', wrongPass: '密码错误！',
              enter: '进入', cancel: '取消', voice: '语音', voiceDesc: '朗读声音、音调和语速，或录制您自己的声音。',
              readVoice: '朗读声音', voiceAuto: '此语言的默认声音', pitch: '音调', speed: '语速', lower: '低', higher: '高', slower: '慢', faster: '快',
              test: '▶ 试听', resetVoice: '重置', voiceNote: '可用的声音（男声/女声）取决于此设备。',
              testLine: '你好！今天我们一起学习吧。', own: '您自己的声音', ownDesc: '在下方直接录制关键句子，或开启录音模式在课程中录制。',
              ownSteps: [
                  '在下方句子清单中选择任意一句点击“● 录音”，或点击“🎙 开始录音”在浏览课程时录制。',
                  '清晰地大声读出句子，然后点击“■ 停止”（或点击“↺ 重录”立即重新录制）。',
                  '录音前可点“▶ 试听原声”参考语速，录完可点“▶ 回听”检查效果。'
              ],
              recLangNote: '录音按语言分别保存。如需录制其他语言，请先在右上角切换语言。',
              startRec: '🎙 开始录音', finishRec: '完成',
              recIdle: '录音模式已开启。打开一节课程：朗读的每一句话都会显示在这里供您录音。',
              recordedIn: '已录制的中文句子', fTag: '女声', mTag: '男声', auto: '自动',
              recMode: '录音模式', useRec: '给孩子播放我的录音', recorded: '已录制句数（当前语言）',
              deleteAll: '删除所有录音', deleteAllConfirm: '删除此设备上的所有录音？',
              readThis: '请朗读：', rec: '● 录音', stop: '■ 停止', retake: '↺ 重录', preview: '▶ 试听原声', listen: '▶ 回听',
              del: '🗑 删除', play: '▶ 回听', playHint: '播放这段录音', delHint: '删除这段录音',
              micError: '无法使用麦克风，请允许麦克风权限。', none: '当前筛选下没有句子。',
              checklistTitle: '课程句子清单',
              checklistSummary: '已录制 {n} / {t} 句关键句子 · 当前语言共 {all} 条录音',
              filterAll: '全部', filterTodo: '未录制', filterDone: '已录制',
              modAll: '全部主题', modOther: '其他句子',
              mods: { '1': '1 · 隐私与界限', '2': '2 · 安全触碰', '3': '3 · 情绪与场景', '4': '4 · 成长与卫生', '5': '5 · 人际圈层' },
              statusRec: '已录制', statusTts: '系统语音', savedTag: '已保存', recordingLive: '录音中' }
    };
    function T() { return TXT[currentLang] || TXT.en; }
    function load(k, d) {
        try {
            var raw = localStorage.getItem(k);
            if (raw === null) return d;
            var val = JSON.parse(raw);
            return (val === null || val === undefined) ? d : val;
        } catch (e) { return d; }
    }
    function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    function escHtml(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function(ch) {
            return ch === '&' ? '&amp;' : ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === '"' ? '&quot;' : '&#39;';
        });
    }
    function cleanVoiceCfg(raw) {
        var o = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
        var p = Number(o.pitch), r = Number(o.rate);
        var voices = {};
        if (o.voices && typeof o.voices === 'object' && !Array.isArray(o.voices)) {
            Object.keys(o.voices).forEach(function(lk) {
                if (typeof o.voices[lk] === 'string') voices[lk] = o.voices[lk];
            });
        }
        return {
            pitch: Number.isFinite(p) ? Math.min(1.6, Math.max(0.5, p)) : 1,
            rate: Number.isFinite(r) ? Math.min(1.3, Math.max(0.5, r)) : 0.9,
            voices: voices,
            gender: (o.gender === 'female' || o.gender === 'male') ? o.gender : undefined
        };
    }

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
        var wait = msiPwGateWait();
        if (wait > 0) { var eg = document.getElementById('guidedError'); eg.textContent = msiPwGateMsg(); eg.style.display = 'block'; return; }
        msiPwCheck(pass).then(function(ok) {
            if (ok) {
                msiPwGateOk();
                document.getElementById('guidedModal').classList.remove('active');
                guidedTarget = document.getElementById('guidedModal').dataset.sub;
                openSubModule(guidedTarget);
            } else {
                msiPwGateFail();
                var e = document.getElementById('guidedError');
                e.textContent = (msiPwGateWait() > 0) ? msiPwGateMsg() : T().wrongPass; e.style.display = 'block';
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
        var h = '<button type="button" class="pr-back" onclick="showPage(\'parentPortal\')">← ' + (t.back || 'Back') + '</button>' +
            '<h1 class="pr-h1">📚 ' + x.topics + '</h1><p class="pr-sub">' + x.topicsDesc + '</p>';
        Object.keys(subModulesData).forEach(function(mid) {
            var md = subModulesData[mid];
            h += '<div class="pr-card"><h2 class="pr-h2">' + (t[md.titleKey] || md.title) + '</h2>';
            md.items.forEach(function(it) {
                var m = msiTopicMode(it.id);
                var safeId = String(it.id).replace(/[^a-zA-Z0-9_-]/g, '');
                h += '<div class="pr-item"><div class="pr-name">' + it.icon + ' ' + escHtml(t[it.titleKey] || it.title) + '</div><div class="seg" role="radiogroup">' +
                    (msiSelfUser() ? ['show', 'hide'] : ['show', 'guided', 'hide']).map(function(v) {
                        return '<button type="button" role="radio" aria-checked="' + (m === v) + '" class="seg-btn' + (m === v ? ' on ' + v : '') + '" onclick="msiSetTopic(\'' + safeId + '\',\'' + v + '\')">' +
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
    var voiceCfg = cleanVoiceCfg(load(VOICE_KEY, null));
    function langPrefix() { return currentLang === 'zh' ? 'zh' : currentLang === 'my' ? 'ms' : 'en'; }
    function langVoices() {
        var all = ('speechSynthesis' in window && window.speechSynthesis) ? window.speechSynthesis.getVoices() : [];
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
        var cfg = cleanVoiceCfg(voiceCfg), pitch = cfg.pitch;
        // No matching male/female voice on this device (or gender unknown): shift the pitch instead
        var cur = msiVoiceFor(), cg = cur ? voiceGender(cur.name) : null;
        if (cfg.gender && (!cur || cg !== cfg.gender)) pitch = Math.max(0.1, Math.min(2, pitch * (cfg.gender === 'female' ? 1.25 : 0.75)));
        return { rate: cfg.rate, pitch: pitch, gender: cfg.gender };
    };
    window.msiSetVoiceGender = function(g) { voiceCfg.gender = g; voiceCfg.voices = {}; store(VOICE_KEY, voiceCfg); };

    // ---------- Recorded voice (IndexedDB) ----------
    var db = null, recURL = {};
    var useRec = load(REC_ON_KEY, true), recMode = false, testingVoice = false;
    function normText(text) { return String(text || '').replace(/\s+/g, ' ').trim(); }
    function key(text) { return currentLang + '|' + normText(text); }
    function findKey(text) {
        var k = key(text);
        if (recURL[k]) return k;
        var raw = currentLang + '|' + String(text || '').trim();
        return recURL[raw] ? raw : k;
    }
    function openDB(cb) {
        if (!('indexedDB' in window)) return;
        try {
            var r = indexedDB.open('msiVoice', 1);
            r.onupgradeneeded = function() {
                if (!r.result.objectStoreNames.contains('rec')) r.result.createObjectStore('rec');
            };
            r.onerror = function() { db = null; };
            r.onsuccess = function() { db = r.result; cb(); };
        } catch (e) {}
    }
    function tx(mode) { return db.transaction('rec', mode).objectStore('rec'); }
    function loadAll() {
        try {
            var st = tx('readonly'), req = st.openCursor();
            req.onerror = function() {};
            req.onsuccess = function() {
                var c = req.result;
                if (!c) { refreshVoicePage(); return; }
                if (c.value && c.value.blob) recURL[c.key] = URL.createObjectURL(c.value.blob);
                c.continue();
            };
        } catch (e) {}
    }
    function saveRec(k, blob) {
        var prev = recURL[k];
        var nextUrl = URL.createObjectURL(blob);
        recURL[k] = nextUrl;
        if (prev) URL.revokeObjectURL(prev);
        if (!db) {
            if (window.msiToast) msiToast(T().micError, null, 3);
            return;
        }
        try {
            var t = db.transaction('rec', 'readwrite');
            t.onerror = t.onabort = function() {
                if (window.msiToast) msiToast(T().micError, null, 3);
            };
            t.objectStore('rec').put({ blob: blob, t: Date.now() }, k);
        } catch (e) {
            if (window.msiToast) msiToast(T().micError, null, 3);
        }
    }
    function delRec(k) {
        if (player && !player.paused) player.pause();
        if (recURL[k]) URL.revokeObjectURL(recURL[k]);
        delete recURL[k];
        if (!db) return;
        try {
            var t = db.transaction('rec', 'readwrite');
            t.onerror = t.onabort = function() {};
            t.objectStore('rec').delete(k);
        } catch (e) {}
    }
    openDB(loadAll);

    var player = new Audio();
    window.msiVoicePlaying = function() { return !player.paused; };
    var hasTTS = ('speechSynthesis' in window) && window.speechSynthesis;
    var origCancel = hasTTS && typeof window.speechSynthesis.cancel === 'function' ? window.speechSynthesis.cancel.bind(window.speechSynthesis) : null;
    if (origCancel) window.speechSynthesis.cancel = function() { player.pause(); origCancel(); };

    var origSpeak = window.speak;
    window.speak = function(text, onEnd) {
        if (!text) return;
        var k = findKey(text);
        if (recMode && !testingVoice && !recStarting && !(mediaRec && mediaRec.state === 'recording')) showRecBar(normText(text));
        if (useRec && recURL[k]) {
            if (origCancel) origCancel();
            player.pause();
            player.src = recURL[k];
            var finished = false;
            var notifyEnd = function() {
                if (finished) return;
                finished = true;
                if (window.msiNotifySpeech) window.msiNotifySpeech();
                if (typeof onEnd === 'function') onEnd();
            };
            player.onended = notifyEnd;
            player.onerror = notifyEnd;
            player.onpause = function() {
                if (window.msiNotifySpeech) window.msiNotifySpeech();
            };
            player.play().then(function() {
                if (window.msiNotifySpeech) window.msiNotifySpeech();
            }).catch(notifyEnd);
            return;
        }
        return origSpeak.apply(this, arguments);
    };

    // ---------- Curated Lesson Phrase Checklist ----------
    // Coverage of the caregiver's own recordings for the key phrases in the current language
    window.msiVoiceCoverage = function() {
        var by = {}, done = 0, total = 0;
        buildChecklist().forEach(function(it) {
            if (it.mod === 'other') return;
            var b = by[it.mod] || (by[it.mod] = { done: 0, total: 0 });
            b.total++; total++;
            if (recURL[findKey(it.text)]) { b.done++; done++; }
        });
        return { done: done, total: total, byMod: by };
    };
    function buildChecklist() {
        var t = (window.translations && translations[currentLang]) || {};
        var list = [], seen = Object.create(null);
        function add(mod, text) {
            var clean = normText(text);
            if (!clean) return;
            var k = key(clean);
            if (seen[k]) return;
            seen[k] = 1;
            list.push({ mod: mod, text: clean, key: k });
        }
        function card(mod, titleKey, textKey) {
            var ti = normText(t[titleKey]), txText = normText(t[textKey]);
            if (ti && txText) add(mod, ti + '. ' + txText);
            else if (ti || txText) add(mod, ti || txText);
        }
        // Module 1: Boundaries & Everyday Spaces
        ['situationsQuestion', 'toiletQuestion', 'showerQuestion', 'underwearQuestion', 'discussQuestion', 'pictureQuestion', 'videoQuestion'].forEach(function(k) {
            add('1', t[k]);
        });
        if (t.bpInstruction) add('1', t.bpInstruction.replace(/<[^>]*>/g, ''));

        // Module 2: Safe & Unsafe Touch + What To Do
        card('2', 'touchFriendlyTitle', 'touchFriendlyText');
        card('2', 'touchCaringTitle', 'touchCaringText');
        card('2', 'touchMedicalTitle', 'touchMedicalText');
        card('2', 'touchHarmfulTitle', 'touchHarmfulText');
        card('2', 'greenHugTitle', 'greenHugText');
        card('2', 'greenHighfiveTitle', 'greenHighfiveText');
        card('2', 'greenDoctorTitle', 'greenDoctorText');
        card('2', 'yellowTightHugTitle', 'yellowTightHugText');
        card('2', 'yellowLongHugTitle', 'yellowLongHugText');
        card('2', 'redHitTitle', 'redHitText');
        card('2', 'redLapTitle', 'redLapText');
        card('2', 'redTouchPrivateTitle', 'redTouchPrivateText');
        card('2', 'redSecretTitle', 'redSecretText');

        // Module 3: Feelings & Social Scenarios
        ['emotionHappySubtitle', 'emotionSadSubtitle', 'bodyEmotionHappySubtitle', 'bodyEmotionSadSubtitle', 'bodyEmotionAngrySubtitle', 'bodyEmotionScaredSubtitle',
         'socialScenarioQuestion', 'socialScenario2Question', 'socialScenario3Question', 'socialScenario4Question'].forEach(function(k) {
            add('3', t[k]);
        });

        // Module 4: Growing Up & Daily Hygiene
        card('4', 'heightIncreaseTitle', 'heightIncreaseText');
        card('4', 'moodSwingTitle', 'moodSwingText');
        card('4', 'sweatingTitle', 'sweatingText');
        card('4', 'acneTitle', 'acneText');
        ['showerStepsSubtitle', 'handWashingSubtitle', 'toothBrushingSubtitle', 'menstruationSubtitle'].forEach(function(k) {
            add('4', t[k]);
        });

        // Module 5: My Circles & Relationships
        add('5', t.relationshipCategorisationSubtitle);
        ['relationshipTitle1', 'relationshipTitle2', 'relationshipTitle3', 'relationshipTitle4', 'relationshipTitle5'].forEach(function(k) {
            add('5', t[k]);
        });

        // Extra user-recorded lines not in the curated checklist
        var prefix = currentLang + '|';
        Object.keys(recURL).forEach(function(k) {
            if (k.indexOf(prefix) !== 0) return;
            var txt = normText(k.slice(prefix.length));
            var nk = prefix + txt;
            if (!seen[nk] && !seen[k]) {
                seen[nk] = 1;
                list.push({ mod: 'other', text: txt, key: k });
            }
        });
        return list;
    }

    // ---------- Recording Bar (Terracotta & Cream + Timer + Re-take) ----------
    var mediaRec = null, chunks = [], barText = '', barReturnPage = 'parentVoice';
    var recSeconds = 0, recTimerId = null, retakePending = false, recStarting = false;
    function fmtTime(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }
    function stopRecTimer() {
        if (recTimerId) { clearInterval(recTimerId); recTimerId = null; }
    }
    function startRecTimer() {
        stopRecTimer();
        recSeconds = 0;
        recTimerId = setInterval(function() {
            recSeconds++;
            var el = document.querySelector('#recBar .rb-timer');
            if (el) el.textContent = fmtTime(recSeconds);
        }, 1000);
    }
    function showRecBar(text, returnPage) {
        if (recStarting || (mediaRec && mediaRec.state === 'recording')) return;
        barText = normText(text);
        if (returnPage) barReturnPage = returnPage;
        document.getElementById('recBar').style.display = 'block';
        var cb = document.getElementById('vRecMode');
        if (cb) cb.checked = recMode;
        renderRecBar();
    }
    function finishRecording(keepPage) {
        retakePending = false;
        recStarting = false;
        stopRecTimer();
        player.pause();
        if (mediaRec && mediaRec.state === 'recording') mediaRec.stop();
        recMode = false; barText = '';
        var cb = document.getElementById('vRecMode');
        if (cb) cb.checked = false;
        document.getElementById('recBar').style.display = 'none';
        if (keepPage === true) { refreshVoicePage(); return; }
        var dest = barReturnPage || 'parentVoice';
        barReturnPage = 'parentVoice';
        if (document.getElementById(dest + 'Page') || dest === 'parentVoice') {
            if (currentPage === 'parentVoice') renderVoicePage();
            else showPage(dest);
        } else {
            showPage('parentVoice');
        }
    }
    window.msiCloseRecBar = finishRecording;
    function startRecording() {
        recMode = true; barText = ''; barReturnPage = 'parentVoice';
        showPage('contents');
        document.getElementById('recBar').style.display = 'block';
        renderRecBar();
    }
    function startCapture(text) {
        if (recStarting || (mediaRec && mediaRec.state === 'recording')) return;
        if (!navigator.mediaDevices || !window.MediaRecorder) { msiAlert(T().micError); return; }
        var recText = normText(text);
        if (!recText) return;
        barText = recText;
        if (origCancel) origCancel();
        player.pause();
        var k = key(recText);
        recStarting = true;
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function(stream) {
            recStarting = false;
            if (!recMode || !barText) {
                stream.getTracks().forEach(function(tr) { tr.stop(); });
                return;
            }
            chunks = [];
            var stopTracks = function() { stream.getTracks().forEach(function(tr) { tr.stop(); }); };
            try {
                mediaRec = new MediaRecorder(stream);
                mediaRec.ondataavailable = function(e) { if (e.data && e.data.size) chunks.push(e.data); };
                mediaRec.onerror = function() {
                    stopRecTimer();
                    stopTracks();
                    mediaRec = null;
                    chunks = [];
                    retakePending = false;
                    renderRecBar();
                    msiAlert(T().micError);
                };
                mediaRec.onstop = function() {
                    stopRecTimer();
                    stopTracks();
                    var shouldRetake = retakePending;
                    retakePending = false;
                    var mime = (mediaRec && mediaRec.mimeType) || 'audio/webm';
                    if (!shouldRetake && chunks.length) {
                        saveRec(k, new Blob(chunks, { type: mime }));
                    }
                    mediaRec = null;
                    chunks = [];
                    if (shouldRetake && recText && recMode) {
                        startCapture(recText);
                        return;
                    }
                    renderRecBar();
                    refreshVoicePage();
                };
                mediaRec.start();
                startRecTimer();
                renderRecBar();
            } catch (err) {
                stopRecTimer();
                stopTracks();
                mediaRec = null;
                chunks = [];
                retakePending = false;
                renderRecBar();
                msiAlert(T().micError);
            }
        }).catch(function() {
            recStarting = false;
            retakePending = false;
            msiAlert(T().micError);
        });
    }
    function toggleRecord() {
        if (mediaRec && mediaRec.state === 'recording') { retakePending = false; mediaRec.stop(); return; }
        startCapture(barText);
    }
    function retakeRecord() {
        if (!barText) return;
        if (mediaRec && mediaRec.state === 'recording') {
            retakePending = true;
            mediaRec.stop();
        } else {
            startCapture(barText);
        }
    }
    function playPreviewOrSaved(text) {
        var clean = normText(text);
        if (!clean) return;
        var k = findKey(clean);
        if (recURL[k]) {
            if (origCancel) origCancel();
            player.pause();
            player.src = recURL[k];
            player.onended = function() { if (window.msiNotifySpeech) window.msiNotifySpeech(); };
            player.onerror = function() { if (window.msiNotifySpeech) window.msiNotifySpeech(); };
            player.onpause = null;
            player.play().catch(function() { if (window.msiNotifySpeech) window.msiNotifySpeech(); });
        } else if (origSpeak) {
            origSpeak(clean);
        }
    }
    function renderRecBar() {
        var x = T(), k = findKey(barText), hasRec = !!recURL[k], rec = mediaRec && mediaRec.state === 'recording';
        var bar = document.getElementById('recBar');
        var timerHtml = rec ? '<span class="rb-timer" aria-live="off">' + fmtTime(recSeconds) + '</span>' : '';
        var top = '<div class="rb-top">' +
            '<div class="rb-title-wrap"><span class="rb-dot' + (rec ? ' live' : '') + '"></span><b>' + x.recMode + '</b>' + timerHtml + '</div>' +
            '<button type="button" class="rb-fin" id="rbFin">✓ ' + x.finishRec + '</button></div>';
        if (!barText) {
            bar.innerHTML = top + '<div class="rb-text rb-idle"></div>';
            bar.querySelector('.rb-text').textContent = x.recIdle;
            document.getElementById('rbFin').onclick = finishRecording;
            return;
        }
        var statusChip = rec
            ? '<span class="rb-chip is-live">' + x.recordingLive + '</span>'
            : (hasRec ? '<span class="rb-chip is-saved">✓ ' + x.savedTag + '</span>' : '');
        bar.innerHTML = top +
            '<div class="rb-lbl"><span>' + x.readThis + '</span>' + statusChip + '</div>' +
            '<div class="rb-text"></div>' +
            '<div class="rb-btns">' +
                '<button type="button" class="rb-rec' + (rec ? ' on' : '') + '" id="rbRec">' + (rec ? x.stop : x.rec) + '</button>' +
                ((rec || hasRec) ? '<button type="button" class="rb-retake" id="rbRetake">' + x.retake + '</button>' : '') +
                '<button type="button" class="rb-play" id="rbPlay"' + (rec ? ' disabled' : '') + '>' + (hasRec ? x.listen : x.preview) + '</button>' +
                (hasRec && !rec ? '<button type="button" class="rb-del" id="rbDel" title="' + x.delHint + '" aria-label="' + x.delHint + '">' + x.del + '</button>' : '') +
            '</div>';
        document.querySelector('#recBar .rb-text').textContent = barText;
        document.getElementById('rbFin').onclick = finishRecording;
        document.getElementById('rbRec').onclick = toggleRecord;
        var rt = document.getElementById('rbRetake');
        if (rt) rt.onclick = retakeRecord;
        document.getElementById('rbPlay').onclick = function() { playPreviewOrSaved(barText); };
        var d = document.getElementById('rbDel');
        if (d) d.onclick = function() { delRec(k); renderRecBar(); refreshVoicePage(); };
    }

    // Warn when the device has no voice for the chosen language
    var NOVOICE = {
        en: { name: { en: 'English', my: 'Malay', zh: 'Chinese' }, msg: 'This device has no {l} voice, so {using} reads the lessons and it may sound wrong. To fix it: Android: Settings → Accessibility → Text-to-speech → Google → Install voice data → {l}. iPhone/iPad: Settings → Accessibility → Spoken Content → Voices → {l}. Or record your own voice below.', id: 'an Indonesian voice (close to Malay)', other: 'another language’s voice' },
        my: { name: { en: 'Inggeris', my: 'Melayu', zh: 'Cina' }, msg: 'Peranti ini tiada suara {l}, jadi {using} membaca pelajaran dan bunyinya mungkin pelik. Cara membaiki: Android: Tetapan → Kebolehcapaian → Teks-ke-pertuturan → Google → Pasang data suara → {l}. iPhone/iPad: Tetapan → Kebolehcapaian → Kandungan Dituturkan → Suara → {l}. Atau rakam suara anda di bawah.', id: 'suara Bahasa Indonesia (hampir sama dengan Melayu)', other: 'suara bahasa lain' },
        zh: { name: { en: '英语', my: '马来语', zh: '中文' }, msg: '此设备没有{l}语音，因此由{using}朗读课程，听起来可能不自然。解决方法：Android：设置 → 无障碍 → 文字转语音 → Google → 安装语音数据 → {l}。iPhone/iPad：设置 → 辅助功能 → 朗读内容 → 声音 → {l}。或在下方录制您自己的声音。', id: '印尼语语音（与马来语相近）', other: '其他语言的语音' }
    };
    function noVoiceNote() {
        if (!('speechSynthesis' in window) || !window.speechSynthesis || !window.speechSynthesis.getVoices().length) return '';
        var p = langPrefix(), all = window.speechSynthesis.getVoices();
        if (all.some(function(v) { return v.lang.toLowerCase().indexOf(p) === 0; })) return '';
        var n = NOVOICE[currentLang] || NOVOICE.en, usingId = p === 'ms' && langVoices().length;
        return '<div class="v-warn">⚠️ ' + n.msg.replace(/\{l\}/g, n.name[currentLang]).replace('{using}', usingId ? n.id : n.other) + '</div>';
    }

    // ---------- Voice page ----------
    var vcMod = 'all', vcStatus = 'all';
    function renderVoicePage() {
        voiceCfg = cleanVoiceCfg(voiceCfg);
        var t = translations[currentLang], x = T();
        var vs = langVoices(), sel = voiceCfg.voices[currentLang] || '';
        var g = voiceCfg.gender, tag = function(v) { var vg = voiceGender(v.name); return vg === 'female' ? ' · ' + x.fTag : vg === 'male' ? ' · ' + x.mTag : ''; };
        vs = vs.slice().sort(function(a, b) { return (voiceGender(b.name) === g) - (voiceGender(a.name) === g); });
        var autoV = (function() { var keep = voiceCfg.voices[currentLang]; voiceCfg.voices[currentLang] = ''; var v = msiVoiceFor(); voiceCfg.voices[currentLang] = keep; return v; })();
        var opts = '<option value="">' + x.auto + (autoV ? ': ' + escHtml(autoV.name) : (g ? ' (' + (g === 'female' ? x.fTag : x.mTag) + ')' : '')) + '</option>' + vs.map(function(v) {
            return '<option value="' + escHtml(v.name) + '"' + (v.name === sel ? ' selected' : '') + '>' + escHtml(v.name) + tag(v) + '</option>';
        }).join('');

        var allMine = Object.keys(recURL).filter(function(k) { return k.indexOf(currentLang + '|') === 0; });
        var checklist = buildChecklist();
        var keyList = checklist.filter(function(it) { return it.mod !== 'other'; });
        var keyDone = keyList.filter(function(it) { return !!recURL[findKey(it.text)]; }).length;
        var hasOther = checklist.some(function(it) { return it.mod === 'other'; });
        if (vcMod === 'other' && !hasOther) vcMod = 'all';

        var modTabsHtml = '<button type="button" role="tab" aria-selected="' + (vcMod === 'all') + '" class="ph-tab' + (vcMod === 'all' ? ' on' : '') + '" data-vmod="all">' + x.modAll + '</button>';
        Object.keys(x.mods).forEach(function(m) {
            modTabsHtml += '<button type="button" role="tab" aria-selected="' + (vcMod === m) + '" class="ph-tab' + (vcMod === m ? ' on' : '') + '" data-vmod="' + m + '">' + x.mods[m] + '</button>';
        });
        if (hasOther) {
            modTabsHtml += '<button type="button" role="tab" aria-selected="' + (vcMod === 'other') + '" class="ph-tab' + (vcMod === 'other' ? ' on' : '') + '" data-vmod="other">' + x.modOther + '</button>';
        }

        var h = '<button type="button" class="pr-back" onclick="showPage(\'parentPortal\')">← ' + (t.back || 'Back') + '</button>' +
            '<h1 class="pr-h1">🔊 ' + x.voice + '</h1><p class="pr-sub">' + x.voiceDesc + '</p>' +
            '<div class="pr-card"><h2 class="pr-h2">' + x.readVoice + '</h2>' + noVoiceNote() +
            '<select id="vSel" class="v-sel">' + opts + '</select>' +
            '<label class="v-lbl">' + x.pitch + ' <span>' + x.lower + '</span><input type="range" id="vPitch" min="0.5" max="1.6" step="0.1" value="' + voiceCfg.pitch + '"><span>' + x.higher + '</span></label>' +
            '<label class="v-lbl">' + x.speed + ' <span>' + x.slower + '</span><input type="range" id="vRate" min="0.5" max="1.3" step="0.05" value="' + voiceCfg.rate + '"><span>' + x.faster + '</span></label>' +
            '<div style="display:flex;gap:10px;margin-top:12px;"><button type="button" class="v-btn" id="vTest">' + x.test + '</button><button type="button" class="v-btn v-plain" id="vReset">' + x.resetVoice + '</button></div>' +
            '<p class="pr-muted" style="font-size:14px;margin-top:10px;">' + x.voiceNote + '</p></div>' +
            '<div class="pr-card"><h2 class="pr-h2">🎙 ' + x.own + '</h2>' +
            '<ol class="v-steps">' + x.ownSteps.map(function(st) { return '<li>' + st + '</li>'; }).join('') + '</ol>' +
            '<button type="button" class="v-btn" id="vStartRec" style="width:100%;margin:6px 0 10px;">' + x.startRec + '</button>' +
            '<p class="pr-muted" style="font-size:14px;line-height:1.5;margin:0 0 6px;">🌐 ' + x.recLangNote + '</p>' +
            '<label class="v-row"><span>' + x.recMode + '</span><input type="checkbox" id="vRecMode"' + (recMode ? ' checked' : '') + '></label>' +
            '<label class="v-row"><span>' + x.useRec + '</span><input type="checkbox" id="vUseRec"' + (useRec ? ' checked' : '') + '></label>' +
            '<div class="vc-head">' +
                '<div><h3 class="vc-title">' + x.checklistTitle + '</h3>' +
                '<div class="pr-muted vc-sum">' + x.checklistSummary.replace('{n}', keyDone).replace('{t}', keyList.length).replace('{all}', allMine.length) + '</div></div>' +
                '<div class="seg vc-status-seg" role="radiogroup">' +
                    '<button type="button" role="radio" aria-checked="' + (vcStatus === 'all') + '" class="seg-btn' + (vcStatus === 'all' ? ' on show' : '') + '" data-vstat="all">' + x.filterAll + '</button>' +
                    '<button type="button" role="radio" aria-checked="' + (vcStatus === 'todo') + '" class="seg-btn' + (vcStatus === 'todo' ? ' on show' : '') + '" data-vstat="todo">' + x.filterTodo + '</button>' +
                    '<button type="button" role="radio" aria-checked="' + (vcStatus === 'done') + '" class="seg-btn' + (vcStatus === 'done' ? ' on show' : '') + '" data-vstat="done">' + x.filterDone + '</button>' +
                '</div>' +
            '</div>' +
            '<div class="ph-tabs vc-tabs" role="tablist">' + modTabsHtml + '</div>' +
            '<div id="vList" class="vc-list"></div>' +
            (allMine.length ? '<button type="button" class="pr-reset" id="vDelAll">' + x.deleteAll + '</button>' : '') + '</div>';

        document.getElementById('parentVoiceBody').innerHTML = h;

        var shown = checklist.filter(function(it) {
            if (vcMod !== 'all' && it.mod !== vcMod) return false;
            var has = !!recURL[findKey(it.text)];
            if (vcStatus === 'todo' && has) return false;
            if (vcStatus === 'done' && !has) return false;
            return true;
        });

        var list = document.getElementById('vList');
        if (!shown.length) {
            var empty = document.createElement('p');
            empty.className = 'pr-muted';
            empty.style.padding = '12px 0';
            empty.textContent = x.none;
            list.appendChild(empty);
        } else {
            shown.forEach(function(it) {
                var k = findKey(it.text), has = !!recURL[k];
                var row = document.createElement('div');
                row.className = 'vc-row' + (has ? ' is-recorded' : '');

                var info = document.createElement('div');
                info.className = 'vc-info';
                var meta = document.createElement('div');
                meta.className = 'vc-meta';
                var modBadge = document.createElement('span');
                modBadge.className = 'vc-mod';
                modBadge.textContent = it.mod === 'other' ? x.modOther : (x.mods[it.mod] || it.mod);
                var stat = document.createElement('span');
                stat.className = 'vc-stat' + (has ? ' is-done' : '');
                stat.textContent = has ? '✓ ' + x.statusRec : x.statusTts;
                meta.appendChild(modBadge);
                meta.appendChild(stat);

                var phrase = document.createElement('div');
                phrase.className = 'vc-phrase';
                phrase.textContent = it.text;
                info.appendChild(meta);
                info.appendChild(phrase);

                var acts = document.createElement('div');
                acts.className = 'vc-acts';

                var recBtn = document.createElement('button');
                recBtn.type = 'button';
                recBtn.className = 'vc-rec-btn' + (has ? ' is-retake' : '');
                recBtn.textContent = has ? x.retake : x.rec;
                recBtn.onclick = function() {
                    recMode = true;
                    showRecBar(it.text, 'parentVoice');
                    startCapture(it.text);
                };

                var playBtn = document.createElement('button');
                playBtn.type = 'button';
                playBtn.className = 'vc-play-btn';
                playBtn.textContent = has ? x.listen : x.preview;
                playBtn.title = has ? x.playHint : x.preview;
                playBtn.setAttribute('aria-label', has ? x.playHint : x.preview);
                playBtn.onclick = function() { playPreviewOrSaved(it.text); };

                acts.appendChild(recBtn);
                acts.appendChild(playBtn);

                if (has) {
                    var delBtn = document.createElement('button');
                    delBtn.type = 'button';
                    delBtn.className = 'vc-del-btn';
                    delBtn.textContent = x.del;
                    delBtn.title = x.delHint;
                    delBtn.setAttribute('aria-label', x.delHint);
                    delBtn.onclick = function() {
                        var y = window.scrollY;
                        delRec(k);
                        if (barText && findKey(barText) === k) renderRecBar();
                        renderVoicePage();
                        window.scrollTo(0, y);
                    };
                    acts.appendChild(delBtn);
                }

                row.appendChild(info);
                row.appendChild(acts);
                list.appendChild(row);
            });
        }

        var vb = document.getElementById('parentVoiceBody');
        vb.querySelectorAll('[data-vstat]').forEach(function(b) {
            b.onclick = function() { var y = window.scrollY; vcStatus = b.getAttribute('data-vstat'); renderVoicePage(); window.scrollTo(0, y); };
        });
        vb.querySelectorAll('[data-vmod]').forEach(function(b) {
            b.onclick = function() { var y = window.scrollY; vcMod = b.getAttribute('data-vmod'); renderVoicePage(); window.scrollTo(0, y); };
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
        document.getElementById('vTest').onclick = function() { var u = useRec; useRec = false; testingVoice = true; try { speak(x.testLine); } finally { testingVoice = false; useRec = u; } };
        document.getElementById('vReset').onclick = function() { voiceCfg.pitch = 1; voiceCfg.rate = 0.9; delete voiceCfg.voices[currentLang]; store(VOICE_KEY, voiceCfg); renderVoicePage(); };
        document.getElementById('vRecMode').onchange = function() {
            recMode = this.checked; barText = '';
            var bar = document.getElementById('recBar');
            if (recMode) { bar.style.display = 'block'; renderRecBar(); } else { finishRecording(true); }
        };
        document.getElementById('vUseRec').onchange = function() { useRec = this.checked; store(REC_ON_KEY, useRec); };
        var da = document.getElementById('vDelAll');
        if (da) da.onclick = function() { msiConfirm(x.deleteAllConfirm, function() { allMine.forEach(delRec); renderVoicePage(); }); };
    }
    function refreshVoicePage() {
        var p = document.getElementById('parentVoicePage');
        if (p && p.style.display === 'block') {
            var y = window.scrollY;
            renderVoicePage();
            window.scrollTo(0, y);
        }
    }
    if ('speechSynthesis' in window && window.speechSynthesis) window.speechSynthesis.onvoiceschanged = refreshVoicePage;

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
