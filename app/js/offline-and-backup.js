// Offline PWA (Service Worker + Install UI + Offline Cache + Connectivity Indicator)
// + Caregiver Backup/Restore (localStorage + IndexedDB photos & voice recordings) & Printable Summary
(function() {
    var BACKUP_KEYS = [
        'msiProfile', 'msiTopics', 'msiVoice', 'msiUseRec', 'msiTheme', 'msiProgress',
        'msiFocus', 'msiUx', 'msiHelpPeople', 'msiIdle', 'msiFx',
        'msi_games', 'msi_reward', 'msi_watched', 'msi_recent', 'msi_game_history'
    ];

    var STR = {
        en: {
            offlinePill: 'Offline mode — saved data active',
            installBtn: 'Install App',
            iosBtn: 'Install on iPhone / iPad',
            iosTitle: 'Install on iPhone or iPad',
            iosStep1: '1. Tap the Share button in Safari at the bottom or top of your screen.',
            iosStep2: '2. Scroll down and tap "Add to Home Screen".',
            close: 'Close',
            cardTitle: 'Offline & Backup',
            cardDesc: 'Save all lessons for offline use without Wi-Fi, install as an app, or back up progress, custom photos, and voice recordings.',
            saveOffline: 'Save all lessons offline',
            savingOffline: 'Saving files...',
            offlineReady: 'Ready offline ({n} of {t} files saved)',
            offlineUnsupported: 'Offline caching runs when opened from a web address (http/https).',
            offlineFail: 'Could not save every file right now. Check your connection and try again.',
            exportBtn: 'Export Backup (.json)',
            exporting: 'Preparing backup...',
            exportDone: 'Backup file downloaded ({p} photos, {r} recordings).',
            restoreBtn: 'Restore Backup',
            restoreConfirm: 'Restore this backup? Current progress, settings, photos, and recordings on this device will be replaced.',
            restoreInvalid: 'This file is not a valid My Safety Island backup.',
            restoreDone: 'Backup restored! Reloading app...',
            printBtn: 'Print / Save PDF Report',
            backupNote: 'Backups keep progress, settings, custom photos, and voice recordings. Parent passwords stay separate per device.'
        },
        my: {
            offlinePill: 'Mod luar talian — data tersimpan aktif',
            installBtn: 'Pasang Aplikasi',
            iosBtn: 'Pasang pada iPhone / iPad',
            iosTitle: 'Pasang pada iPhone atau iPad',
            iosStep1: '1. Ketik butang Kongsi (Share) di bar Safari.',
            iosStep2: '2. Tatal ke bawah dan ketik "Add to Home Screen".',
            close: 'Tutup',
            cardTitle: 'Luar Talian & Sandaran',
            cardDesc: 'Simpan semua pelajaran untuk kegunaan tanpa Wi-Fi, pasang sebagai aplikasi, atau sandarkan kemajuan, foto dan rakaman suara.',
            saveOffline: 'Simpan semua pelajaran luar talian',
            savingOffline: 'Menyimpan fail...',
            offlineReady: 'Sedia luar talian ({n} daripada {t} fail disimpan)',
            offlineUnsupported: 'Simpanan luar talian berfungsi apabila dibuka melalui alamat web (http/https).',
            offlineFail: 'Tidak dapat menyimpan semua fail buat masa ini. Semak sambungan dan cuba lagi.',
            exportBtn: 'Eksport Sandaran (.json)',
            exporting: 'Menyediakan sandaran...',
            exportDone: 'Fail sandaran dimuat turun ({p} foto, {r} rakaman).',
            restoreBtn: 'Pulihkan Sandaran',
            restoreConfirm: 'Pulihkan sandaran ini? Kemajuan, tetapan, foto dan rakaman semasa pada peranti ini akan digantikan.',
            restoreInvalid: 'Fail ini bukan sandaran My Safety Island yang sah.',
            restoreDone: 'Sandaran dipulihkan! Memuat semula aplikasi...',
            printBtn: 'Cetak / Simpan Laporan PDF',
            backupNote: 'Sandaran menyimpan kemajuan, tetapan, foto tersuai dan rakaman suara. Kata laluan ibu bapa kekal berasingan bagi setiap peranti.'
        },
        zh: {
            offlinePill: '离线模式 — 正在使用本地缓存',
            installBtn: '安装应用',
            iosBtn: '在 iPhone / iPad 上安装',
            iosTitle: '在 iPhone 或 iPad 上安装',
            iosStep1: '1. 点击 Safari 工具栏中的“分享”按钮。',
            iosStep2: '2. 向下滚动并轻点“添加到主屏幕”。',
            close: '关闭',
            cardTitle: '离线使用与数据备份',
            cardDesc: '无需网络即可缓存全部课程图片、安装到桌面，或备份/恢复学习进度、自定义照片和家长录音。',
            saveOffline: '缓存全部课程供离线使用',
            savingOffline: '正在保存离线文件...',
            offlineReady: '已支持离线使用（已缓存 {n} / {t} 个文件）',
            offlineUnsupported: '离线缓存需通过网址（http/https）打开时启用。',
            offlineFail: '部分文件未能保存，请检查网络后再试。',
            exportBtn: '导出完整备份 (.json)',
            exporting: '正在打包备份...',
            exportDone: '备份已下载（包含 {p} 张照片、{r} 条录音）。',
            restoreBtn: '恢复备份',
            restoreConfirm: '确定要恢复此备份吗？当前设备上的学习进度、设置、自定义照片和录音将被替换。',
            restoreInvalid: '该文件不是有效的 My Safety Island 备份文件。',
            restoreDone: '备份已恢复！正在重新加载应用...',
            printBtn: '打印 / 保存 PDF 报告',
            backupNote: '备份包含学习进度、设置、自定义照片与家长录音；家长密码按设备独立保留。'
        }
    };

    function lang() { return (typeof currentLang !== 'undefined' && STR[currentLang]) ? currentLang : 'en'; }
    function L() { return STR[lang()] || STR.en; }
    function isHttp() { return location.protocol === 'http:' || location.protocol === 'https:'; }

    // ---------- 1. Service Worker registration ----------
    if ('serviceWorker' in navigator && isHttp()) {
        window.addEventListener('load', function() {
            navigator.serviceWorker.register('sw.js').then(function(reg) {
                if (reg && reg.update) reg.update();
            }).catch(function() {});
        });
    }

    // ---------- 2. Install & Connectivity state ----------
    var deferredPrompt = null;
    var isStandalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
        window.navigator.standalone === true;
    var ua = (window.navigator.userAgent || '').toLowerCase();
    var isIOS = /iphone|ipad|ipod/.test(ua) || (window.navigator.platform === 'MacIntel' && (window.navigator.maxTouchPoints || 0) > 1);
    var isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

    window.addEventListener('beforeinstallprompt', function(e) {
        e.preventDefault();
        deferredPrompt = e;
        renderInstallUi();
    });
    window.addEventListener('appinstalled', function() {
        isStandalone = true;
        deferredPrompt = null;
        renderInstallUi();
    });
    window.addEventListener('online', function() { isOnline = true; syncOfflinePill(); });
    window.addEventListener('offline', function() { isOnline = false; syncOfflinePill(); });

    function triggerInstall() {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            deferredPrompt.userChoice.then(function(res) {
                if (res && res.outcome === 'accepted') {
                    isStandalone = true;
                    deferredPrompt = null;
                }
                renderInstallUi();
            }).catch(function() {});
            return;
        }
        if (isIOS) openIosGuide();
    }

    var iosModal = null;
    function openIosGuide() {
        if (!iosModal) {
            iosModal = document.createElement('div');
            iosModal.id = 'msiIosInstallModal';
            iosModal.className = 'ux-dlg';
            iosModal.setAttribute('role', 'dialog');
            iosModal.setAttribute('aria-modal', 'true');
            iosModal.style.display = 'none';
            iosModal.addEventListener('click', function(e) { if (e.target === iosModal) closeIosGuide(); });
            document.body.appendChild(iosModal);
        }
        var w = L();
        iosModal.innerHTML = '<div class="ux-card">' +
            '<h2 id="msiIosTitle">' + w.iosTitle + '</h2>' +
            '<p style="text-align:left">' + w.iosStep1 + '<br>' + w.iosStep2 + '</p>' +
            '<div class="ux-row"><button type="button" id="msiIosClose" class="ux-primary">' + w.close + '</button></div>' +
            '</div>';
        iosModal.setAttribute('aria-labelledby', 'msiIosTitle');
        iosModal.style.display = 'flex';
        iosModal.setAttribute('data-msi-open', '1');
        var cb = document.getElementById('msiIosClose');
        if (cb) {
            cb.onclick = closeIosGuide;
            setTimeout(function() { cb.focus(); }, 30);
        }
    }
    function closeIosGuide() {
        if (!iosModal) return;
        iosModal.style.display = 'none';
        iosModal.removeAttribute('data-msi-open');
    }
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && iosModal && iosModal.style.display !== 'none') {
            e.preventDefault();
            closeIosGuide();
        }
    });

    // Calm offline pill + optional install button inside #msiAssistBar (zero overlap on mobile/desktop)
    function syncOfflinePill() {
        var bar = document.getElementById('msiAssistBar');
        if (!bar) return;
        var pill = document.getElementById('msiOfflinePill');
        if (!isOnline) {
            if (!pill) {
                pill = document.createElement('span');
                pill.id = 'msiOfflinePill';
                pill.className = 'msi-offline-pill';
                pill.setAttribute('role', 'status');
                bar.appendChild(pill);
            }
            pill.textContent = '📡 ' + L().offlinePill;
            pill.style.display = 'inline-flex';
        } else if (pill) {
            pill.style.display = 'none';
        }
    }

    function canShowInstall() {
        return !isStandalone && (!!deferredPrompt || isIOS);
    }

    function renderInstallUi() {
        var portalBtn = document.getElementById('msiPortalInstallBtn');
        if (portalBtn) {
            portalBtn.style.display = canShowInstall() ? 'inline-flex' : 'none';
            portalBtn.textContent = '📲 ' + (deferredPrompt ? L().installBtn : L().iosBtn);
        }
        var bar = document.getElementById('msiAssistBar');
        if (!bar) return;
        var ab = document.getElementById('msiAssistInstallBtn');
        if (canShowInstall() && deferredPrompt) {
            if (!ab) {
                ab = document.createElement('button');
                ab.id = 'msiAssistInstallBtn';
                ab.type = 'button';
                ab.className = 'msi-assist-btn msi-assist-install';
                ab.onclick = triggerInstall;
                bar.appendChild(ab);
            }
            ab.textContent = '📲 ' + L().installBtn;
            ab.style.display = 'inline-flex';
        } else if (ab) {
            ab.style.display = 'none';
        }
    }

    // ---------- 3. Full Offline Media Pre-cache ----------
    var offlineStatusText = '';
    var backupStatusText = '', backupStatusError = false;
    var cachingBusy = false;

    function escHtml(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function(ch) {
            return ch === '&' ? '&amp;' : ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === '"' ? '&quot;' : '&#39;';
        });
    }

    function countCachedAssets(cb) {
        if (!('caches' in window) || !isHttp()) { cb(null); return; }
        Promise.all([
            fetch('offline-assets.json').then(function(r) { return r.ok ? r.json() : null; }).catch(function() { return null; }),
            caches.open('msi-offline-v21')
        ]).then(function(res) {
            var manifest = res[0], cache = res[1];
            if (!manifest) { cb(null); return; }
            var all = (manifest.core || []).concat(manifest.media || []);
            cache.keys().then(function(keys) {
                var cachedPaths = {};
                keys.forEach(function(req) {
                    try { cachedPaths[decodeURIComponent(new URL(req.url).pathname)] = 1; } catch (e) {}
                });
                var hits = 0;
                all.forEach(function(rel) {
                    var p = '/' + rel;
                    if (cachedPaths[p] || cachedPaths['/app' + p]) hits++;
                });
                cb({ cached: hits, total: all.length, files: all });
            });
        }).catch(function() { cb(null); });
    }

    function cacheAllLessonsOffline() {
        if (cachingBusy) return;
        var st = document.getElementById('msiOfflineStatus');
        if (!('caches' in window) || !isHttp()) {
            if (st) st.textContent = L().offlineUnsupported;
            return;
        }
        cachingBusy = true;
        if (st) st.textContent = L().savingOffline;
        fetch('offline-assets.json')
            .then(function(r) { return r.json(); })
            .then(function(manifest) {
                var files = ['./'].concat(manifest.core || [], manifest.media || []);
                return caches.open('msi-offline-v21').then(function(cache) {
                    var idx = 0, okCount = 0;
                    function worker() {
                        if (idx >= files.length) return Promise.resolve();
                        var rel = files[idx++];
                        var u = encodeURI(rel);
                        return cache.match(u).then(function(hit) {
                            if (hit) { okCount++; return; }
                            return cache.add(u).then(function() { okCount++; }).catch(function() {});
                        }).then(function() {
                            if (st && (idx % 12 === 0 || idx === files.length)) {
                                st.textContent = L().offlineReady.replace('{n}', okCount).replace('{t}', files.length);
                            }
                            return worker();
                        });
                    }
                    var workers = [];
                    for (var w = 0; w < 6; w++) workers.push(worker());
                    return Promise.all(workers).then(function() {
                        if (okCount === 0) {
                            offlineStatusText = L().offlineFail;
                        } else if (okCount < files.length) {
                            offlineStatusText = L().offlineReady.replace('{n}', okCount).replace('{t}', files.length) + ' — ' + L().offlineFail;
                        } else {
                            offlineStatusText = L().offlineReady.replace('{n}', okCount).replace('{t}', files.length);
                        }
                        if (st) st.textContent = offlineStatusText;
                    });
                });
            })
            .catch(function() {
                offlineStatusText = L().offlineFail;
                if (st) st.textContent = offlineStatusText;
            })
            .finally(function() { cachingBusy = false; });
    }

    // ---------- 4. IndexedDB + localStorage Backup & Restore ----------
    function idbDump(dbName, storeName) {
        return new Promise(function(resolve) {
            if (!('indexedDB' in window)) { resolve({}); return; }
            try {
                var req = indexedDB.open(dbName, 1);
                req.onupgradeneeded = function() {
                    if (!req.result.objectStoreNames.contains(storeName)) req.result.createObjectStore(storeName);
                };
                req.onerror = function() { resolve({}); };
                req.onsuccess = function() {
                    var db = req.result;
                    if (!db.objectStoreNames.contains(storeName)) { db.close(); resolve({}); return; }
                    var out = {}, tx = db.transaction(storeName, 'readonly'), st = tx.objectStore(storeName);
                    var jobs = [];
                    var curReq = st.openCursor();
                    curReq.onerror = function() { db.close(); resolve({}); };
                    curReq.onsuccess = function() {
                        var c = curReq.result;
                        if (!c) {
                            Promise.all(jobs).then(function() { db.close(); resolve(out); });
                            return;
                        }
                        var k = String(c.key), v = c.value;
                        var blob = (v instanceof Blob) ? v : (v && v.blob instanceof Blob ? v.blob : null);
                        if (blob) {
                            jobs.push(new Promise(function(resJob) {
                                var fr = new FileReader();
                                fr.onload = function() {
                                    out[k] = v instanceof Blob
                                        ? { kind: 'blob', dataUrl: fr.result }
                                        : { kind: 'rec', t: v.t || Date.now(), dataUrl: fr.result };
                                    resJob();
                                };
                                fr.onerror = function() { resJob(); };
                                fr.readAsDataURL(blob);
                            }));
                        }
                        c.continue();
                    };
                };
            } catch (e) { resolve({}); }
        });
    }

    function dataUrlToBlob(dataUrl, allowPrefix) {
        if (typeof dataUrl !== 'string' || dataUrl.indexOf('data:') !== 0) return null;
        var parts = dataUrl.split(',');
        if (parts.length !== 2 || !parts[1]) return null;
        var m = parts[0].match(/^data:([^;,]+)(?:;[^,]+)*;base64$/i);
        if (!m) return null;
        var mime = m[1].toLowerCase();
        var allowedImage = /^image\/(jpeg|jpg|png|webp|gif|bmp)$/.test(mime);
        var allowedAudio = /^audio\/[a-z0-9.+-]+$/.test(mime);
        if (allowPrefix === 'image' && !allowedImage) return null;
        if (allowPrefix === 'audio' && !allowedAudio) return null;
        if (!allowedImage && !allowedAudio) return null;
        try {
            var bin = atob(parts[1]), arr = new Uint8Array(bin.length);
            for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
            return new Blob([arr], { type: mime });
        } catch (e) {
            return null;
        }
    }

    var JSON_OBJECT_KEYS = {
        msiProfile: 1, msiTopics: 1, msiVoice: 1, msiProgress: 1,
        msi_games: 1, msi_watched: 1, msi_recent: 1, msi_game_history: 1
    };
    function isSafeKey(k) {
        return typeof k === 'string' && k.length > 0 && k !== '__proto__' && k !== 'constructor' && k !== 'prototype';
    }
    function sanitizeVoiceJson(raw) {
        var parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid msiVoice');
        var p = Number(parsed.pitch), r = Number(parsed.rate);
        var clean = {
            pitch: Number.isFinite(p) ? Math.min(1.6, Math.max(0.5, p)) : 1,
            rate: Number.isFinite(r) ? Math.min(1.3, Math.max(0.5, r)) : 0.9,
            voices: {}
        };
        if (parsed.gender === 'female' || parsed.gender === 'male') clean.gender = parsed.gender;
        if (parsed.voices && typeof parsed.voices === 'object' && !Array.isArray(parsed.voices)) {
            Object.keys(parsed.voices).forEach(function(langKey) {
                if (isSafeKey(langKey) && typeof parsed.voices[langKey] === 'string') {
                    clean.voices[langKey] = parsed.voices[langKey].slice(0, 200);
                }
            });
        }
        return JSON.stringify(clean);
    }

    function sanitizeUxJson(raw) {
        var parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid msiUx');
        var p = (typeof parsed.plan === 'number' || (typeof parsed.plan === 'string' && /^\d+$/.test(parsed.plan.trim()))) ? parseInt(parsed.plan, 10) : NaN;
        var lv = (typeof parsed.level === 'number' || (typeof parsed.level === 'string' && /^\d+$/.test(parsed.level.trim()))) ? parseInt(parsed.level, 10) : NaN;
        var st = (typeof parsed.streak === 'number' || (typeof parsed.streak === 'string' && /^\d+$/.test(parsed.streak.trim()))) ? parseInt(parsed.streak, 10) : NaN;
        var moods = [];
        if (parsed.moods !== undefined) {
            if (!Array.isArray(parsed.moods)) throw new Error('Invalid msiUx moods');
            moods = parsed.moods.filter(function(m) {
                var mv = m && typeof m === 'object' && !Array.isArray(m) ? parseInt(m.v, 10) : NaN;
                return Number.isFinite(mv) && mv >= 1 && mv <= 5;
            }).slice(-60).map(function(m) {
                var mv = parseInt(m.v, 10);
                var mt = Number(m.t);
                return { v: mv, w: (m.w === 'start' || m.w === 'end') ? m.w : 'start', t: Number.isFinite(mt) && mt > 0 ? mt : Date.now() };
            });
        }
        var VALID_PRESET = { standard: 1, errorless: 1, nonReader: 1, nonListener: 1, custom: 1 };
        var VALID_PROMPT = { off: 1, errorless0s: 1, delay2s: 1, delay5s: 1 };
        var VALID_DENSITY = { full: 1, compact: 1, symbol: 1 };
        var VALID_MOTOR = { standard: 1, debounce: 1, confirm: 1, dwell: 1 };
        var VALID_TIER = { auto: 1, pinned: 1, stage0: 1 };
        var confirm = parsed.confirm === true;
        return JSON.stringify({
            hints: parsed.hints === true,
            plan: Number.isFinite(p) ? Math.min(20, Math.max(0, p)) : 3,
            mood: parsed.mood === true,
            confirm: confirm,
            soft: parsed.soft === true,
            big: parsed.big === true,
            autoRead: parsed.autoRead !== false,
            level: Number.isFinite(lv) ? Math.min(3, Math.max(1, lv)) : 3,
            streak: Number.isFinite(st) ? Math.max(0, st) : 0,
            moods: moods,
            gamePreset: (typeof parsed.gamePreset === 'string' && VALID_PRESET[parsed.gamePreset]) ? parsed.gamePreset : 'standard',
            promptMode: (typeof parsed.promptMode === 'string' && VALID_PROMPT[parsed.promptMode]) ? parsed.promptMode : 'off',
            textDensity: (typeof parsed.textDensity === 'string' && VALID_DENSITY[parsed.textDensity]) ? parsed.textDensity : 'full',
            silentMode: parsed.silentMode === true,
            motorGuard: (typeof parsed.motorGuard === 'string' && VALID_MOTOR[parsed.motorGuard]) ? parsed.motorGuard : (confirm ? 'confirm' : 'standard'),
            tierControl: (typeof parsed.tierControl === 'string' && VALID_TIER[parsed.tierControl]) ? parsed.tierControl : 'auto'
        });
    }

    function validateAndPrepareBackup(data) {
        if (!data || typeof data !== 'object' || Array.isArray(data) ||
            data.app !== 'MySafetyIsland' || data.version !== 1 ||
            !data.localStorage || typeof data.localStorage !== 'object' || Array.isArray(data.localStorage)) {
            return null;
        }
        var ls = {};
        for (var i = 0; i < BACKUP_KEYS.length; i++) {
            var k = BACKUP_KEYS[i];
            if (!Object.prototype.hasOwnProperty.call(data.localStorage, k)) continue;
            var rawVal = data.localStorage[k];
            if (typeof rawVal !== 'string') return null;
            if (k === 'msiVoice') {
                try { ls[k] = sanitizeVoiceJson(rawVal); } catch (e) { return null; }
            } else if (k === 'msiUx') {
                try { ls[k] = sanitizeUxJson(rawVal); } catch (e) { return null; }
            } else if (JSON_OBJECT_KEYS[k]) {
                try {
                    var parsed = JSON.parse(rawVal);
                    if (parsed === null || typeof parsed !== 'object') return null;
                    ls[k] = JSON.stringify(parsed);
                } catch (e) { return null; }
            } else {
                try {
                    JSON.parse(rawVal);
                } catch (e) {
                    if (k === 'msiUseRec') return null;
                }
                ls[k] = rawVal;
            }
        }

        function decodeMap(src, allowPrefix, expectRec) {
            if (src === undefined || src === null) return [];
            if (typeof src !== 'object' || Array.isArray(src)) return null;
            var keys = Object.keys(src), list = [];
            for (var j = 0; j < keys.length; j++) {
                var keyName = keys[j];
                if (!isSafeKey(keyName)) return null;
                var item = src[keyName];
                if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
                var blob = dataUrlToBlob(item.dataUrl, allowPrefix);
                if (!blob) return null;
                if (expectRec && item.kind === 'rec') {
                    list.push({ key: keyName, value: { blob: blob, t: Number(item.t) || Date.now() } });
                } else if (!expectRec && item.kind !== 'rec') {
                    list.push({ key: keyName, value: blob });
                } else if (expectRec) {
                    list.push({ key: keyName, value: { blob: blob, t: Number(item.t) || Date.now() } });
                } else {
                    return null;
                }
            }
            return list;
        }

        var photoEntries = decodeMap(data.photos, 'image', false);
        if (!photoEntries) return null;
        var recEntries = decodeMap(data.recordings, 'audio', true);
        if (!recEntries) return null;

        return { localStorage: ls, photos: photoEntries, recordings: recEntries };
    }

    function idbRestore(dbName, storeName, preparedEntries) {
        return new Promise(function(resolve) {
            if (!preparedEntries) { resolve({ ok: true }); return; }
            if (!('indexedDB' in window)) {
                resolve({ ok: preparedEntries.length === 0 });
                return;
            }
            try {
                var req = indexedDB.open(dbName, 1);
                req.onupgradeneeded = function() {
                    if (!req.result.objectStoreNames.contains(storeName)) req.result.createObjectStore(storeName);
                };
                req.onerror = function() { resolve({ ok: false, error: req.error }); };
                req.onblocked = function() { resolve({ ok: false, error: 'blocked' }); };
                req.onsuccess = function() {
                    var db = req.result;
                    if (!db.objectStoreNames.contains(storeName)) { db.close(); resolve({ ok: false }); return; }
                    var tx = null;
                    try {
                        tx = db.transaction(storeName, 'readwrite');
                        var st = tx.objectStore(storeName);
                        var done = false;
                        function finish(res) {
                            if (done) return;
                            done = true;
                            try { db.close(); } catch (e) {}
                            resolve(res);
                        }
                        tx.oncomplete = function() { finish({ ok: true }); };
                        tx.onerror = function() { finish({ ok: false, error: tx.error }); };
                        tx.onabort = function() { finish({ ok: false, error: tx.error || 'aborted' }); };
                        st.clear();
                        preparedEntries.forEach(function(entry) {
                            st.put(entry.value, entry.key);
                        });
                    } catch (err) {
                        try { if (tx) tx.abort(); } catch (e) {}
                        try { db.close(); } catch (e) {}
                        resolve({ ok: false, error: err });
                    }
                };
            } catch (e) { resolve({ ok: false, error: e }); }
        });
    }

    function setBackupStatus(st, msg, isError) {
        backupStatusText = msg;
        backupStatusError = !!isError;
        if (st) { st.textContent = msg; st.classList.toggle('is-error', !!isError); }
    }

    function exportBackup(statusEl) {
        var st = statusEl || document.getElementById('msiBackupStatus');
        setBackupStatus(st, L().exporting);
        var ls = {};
        BACKUP_KEYS.forEach(function(k) {
            try {
                var v = localStorage.getItem(k);
                if (v !== null) ls[k] = v;
            } catch (e) {}
        });
        Promise.all([idbDump('msiPhotos', 'p'), idbDump('msiVoice', 'rec')]).then(function(res) {
            var photos = res[0] || {}, recordings = res[1] || {};
            var payload = {
                app: 'MySafetyIsland',
                version: 1,
                exportedAt: new Date().toISOString(),
                localStorage: ls,
                photos: photos,
                recordings: recordings
            };
            var blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            var day = new Date().toISOString().slice(0, 10);
            a.href = url;
            a.download = 'my-safety-island-backup-' + day + '.json';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(function() { URL.revokeObjectURL(url); }, 1500);
            setBackupStatus(st, L().exportDone
                .replace('{p}', Object.keys(photos).length)
                .replace('{r}', Object.keys(recordings).length));
        });
    }

    function showInvalidBackup(st) {
        setBackupStatus(st, L().restoreInvalid, true);
        if (window.msiNotice) msiNotice(L().restoreInvalid);
    }

    function restoreBackupFromFile(file, statusEl) {
        var st = statusEl || document.getElementById('msiBackupStatus');
        if (!file) return;
        var fr = new FileReader();
        fr.onerror = function() { showInvalidBackup(st); };
        fr.onload = function() {
            var data = null;
            try { data = JSON.parse(String(fr.result || '')); } catch (e) { data = null; }
            var prepared = validateAndPrepareBackup(data);
            if (!prepared) {
                showInvalidBackup(st);
                return;
            }
            var applyRestore = function() {
                Promise.all([
                    idbRestore('msiPhotos', 'p', prepared.photos),
                    idbRestore('msiVoice', 'rec', prepared.recordings)
                ]).then(function(results) {
                    if (!results[0].ok || !results[1].ok) {
                        showInvalidBackup(st);
                        return;
                    }
                    // Keys not present in the backup are cleared, so the device ends up matching the backup
                    BACKUP_KEYS.forEach(function(k) {
                        try {
                            if (Object.prototype.hasOwnProperty.call(prepared.localStorage, k)) localStorage.setItem(k, prepared.localStorage[k]);
                            else localStorage.removeItem(k);
                        } catch (e) {}
                    });
                    setBackupStatus(st, L().restoreDone);
                    setTimeout(function() { location.reload(); }, 700);
                });
            };
            if (window.msiConfirm) msiConfirm(L().restoreConfirm, applyRestore);
            else applyRestore();
        };
        fr.readAsText(file);
    }

    function openRestorePicker(statusEl) {
        var inp = document.createElement('input');
        inp.type = 'file';
        inp.accept = '.json,application/json';
        inp.onchange = function() {
            if (inp.files && inp.files[0]) restoreBackupFromFile(inp.files[0], statusEl);
        };
        inp.click();
    }

    // ---------- 5. Parent Portal card + Report Print/Backup bar ----------
    function renderPortalCard() {
        var portal = document.getElementById('portalColRight') || document.getElementById('parentPortal');
        if (!portal) return;
        var w = L();
        var card = document.getElementById('offlineBackupCard');
        if (!card) {
            card = document.createElement('div');
            card.id = 'offlineBackupCard';
            card.className = 'msi-ob-card';
            portal.appendChild(card);
        }
        card.innerHTML =
            '<div class="msi-ob-head"><span class="msi-ob-ico" aria-hidden="true">💾</span>' +
            '<div><h3>' + w.cardTitle + '</h3><p>' + w.cardDesc + '</p></div></div>' +
            '<div class="msi-ob-actions">' +
            '<button type="button" id="msiPortalInstallBtn" class="msi-ob-btn msi-ob-primary" style="display:none;"></button>' +
            '<button type="button" id="msiCacheAllBtn" class="msi-ob-btn">📡 ' + w.saveOffline + '</button>' +
            '<button type="button" id="msiExportBackupBtn" class="msi-ob-btn">⬇️ ' + w.exportBtn + '</button>' +
            '<button type="button" id="msiRestoreBackupBtn" class="msi-ob-btn">📂 ' + w.restoreBtn + '</button>' +
            '</div>' +
            '<div id="msiOfflineStatus" class="msi-ob-status" role="status">' + escHtml(offlineStatusText || (isHttp() ? '' : w.offlineUnsupported)) + '</div>' +
            '<div id="msiBackupStatus" class="msi-ob-status' + (backupStatusError ? ' is-error' : '') + '" role="status">' + escHtml(backupStatusText) + '</div>' +
            '<p class="msi-ob-note">' + w.backupNote + '</p>';

        document.getElementById('msiPortalInstallBtn').onclick = triggerInstall;
        document.getElementById('msiCacheAllBtn').onclick = cacheAllLessonsOffline;
        document.getElementById('msiExportBackupBtn').onclick = function() {
            exportBackup(document.getElementById('msiBackupStatus'));
        };
        document.getElementById('msiRestoreBackupBtn').onclick = function() {
            openRestorePicker(document.getElementById('msiBackupStatus'));
        };

        renderInstallUi();
        if (!offlineStatusText && isHttp()) {
            countCachedAssets(function(info) {
                var el = document.getElementById('msiOfflineStatus');
                if (el && info) {
                    el.textContent = L().offlineReady.replace('{n}', info.cached).replace('{t}', info.total);
                }
            });
        }
    }

    function enhanceReportPage() {
        var body = document.getElementById('progressReportBody');
        if (!body || body.querySelector('.msi-report-tools')) return;
        var w = L();
        var tools = document.createElement('div');
        tools.className = 'msi-report-tools';
        var printBtn = document.createElement('button');
        printBtn.type = 'button';
        printBtn.className = 'msi-ob-btn msi-ob-primary';
        printBtn.textContent = '🖨️ ' + w.printBtn;
        printBtn.onclick = function() { window.print(); };

        var expBtn = document.createElement('button');
        expBtn.type = 'button';
        expBtn.className = 'msi-ob-btn';
        expBtn.textContent = '⬇️ ' + w.exportBtn;
        expBtn.onclick = function() { exportBackup(document.getElementById('msiReportBackupStatus')); };

        var resBtn = document.createElement('button');
        resBtn.type = 'button';
        resBtn.className = 'msi-ob-btn';
        resBtn.textContent = '📂 ' + w.restoreBtn;
        resBtn.onclick = function() { openRestorePicker(document.getElementById('msiReportBackupStatus')); };

        var st = document.createElement('div');
        st.id = 'msiReportBackupStatus';
        st.className = 'msi-ob-status';
        st.setAttribute('role', 'status');

        tools.appendChild(printBtn);
        tools.appendChild(expBtn);
        tools.appendChild(resBtn);
        var resetBtn = body.querySelector('.pr-reset');
        if (resetBtn) {
            body.insertBefore(tools, resetBtn);
            body.insertBefore(st, resetBtn);
        } else {
            body.appendChild(tools);
            body.appendChild(st);
        }
    }

    // Expose safe helper for testing/portal
    window.msiOfflineBackup = {
        keys: BACKUP_KEYS,
        exportBackup: exportBackup,
        validateBackup: validateAndPrepareBackup,
        restoreFromObject: function(data) {
            var prepared = validateAndPrepareBackup(data);
            if (!prepared) return false;
            return Promise.all([
                idbRestore('msiPhotos', 'p', prepared.photos),
                idbRestore('msiVoice', 'rec', prepared.recordings)
            ]).then(function(results) {
                if (!results[0].ok || !results[1].ok) return false;
                Object.keys(prepared.localStorage).forEach(function(k) {
                    try { localStorage.setItem(k, prepared.localStorage[k]); } catch (e) {}
                });
                return true;
            });
        }
    };

    var origRenderReport = window.renderProgressReport;
    if (typeof origRenderReport === 'function') {
        window.renderProgressReport = function() {
            var r = origRenderReport.apply(this, arguments);
            enhanceReportPage();
            return r;
        };
    }

    var origShow = window.showPage;
    if (typeof origShow === 'function') {
        window.showPage = function(id) {
            var r = origShow.apply(this, arguments);
            if (id === 'parentPortal') renderPortalCard();
            if (id === 'progressReport') enhanceReportPage();
            syncOfflinePill();
            renderInstallUi();
            return r;
        };
    }

    var origLang = window.updateLanguage;
    if (typeof origLang === 'function') {
        window.updateLanguage = function() {
            var r = origLang.apply(this, arguments);
            renderPortalCard();
            if (window.currentPage === 'progressReport') enhanceReportPage();
            syncOfflinePill();
            renderInstallUi();
            return r;
        };
    }

    function init() {
        renderPortalCard();
        syncOfflinePill();
        renderInstallUi();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
