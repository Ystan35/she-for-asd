(function() {
    var KEY = 'msiIdleHints', DELAY_KEY = 'msiIdleDelay';
    function idleMs() { try { return (parseInt(localStorage.getItem(DELAY_KEY), 10) || 30) * 1000; } catch (e) { return 30000; } }
    var TXT = { en: { tap: 'Tap here', title: 'Gentle hints', desc: 'If your child does not tap for a while, gently highlight what to do next.', wait: 'Wait', sec: 's' },
                my: { tap: 'Tekan di sini', title: 'Petunjuk lembut', desc: 'Jika anak anda tidak menekan untuk seketika, serlahkan langkah seterusnya dengan lembut.', wait: 'Tunggu', sec: 's' },
                zh: { tap: '点这里', title: '温和提示', desc: '如果孩子一段时间没有点击，温和地高亮下一步。', wait: '等待', sec: '秒' } };
    function T() { return TXT[currentLang] || TXT.en; }
    function enabled() { try { return localStorage.getItem(KEY) !== '0'; } catch (e) { return true; } }
    var SKIP = /^(parent|progressReport|setupWizard|recBar|deepBreathingPage|groundingPage)/;
    var last = Date.now(), active = false, layer = [], spokenAt = 0, repeats = 0;

    function currentPageEl() {
        var kids = (document.querySelector('main') || document.body).children;
        for (var i = 0; i < kids.length; i++) {
            var el = kids[i];
            if (el.tagName === 'DIV' && el.id && el.style.display && el.style.display !== 'none' && el.offsetHeight > 0 && !/Modal|modal|Dropdown|Popup|popup/.test(el.id)) return el;
        }
        return null;
    }
    function blocked() {
        if (!enabled() || document.hidden) return true;
        if (document.querySelector('.modal-overlay.active, [data-msi-open]')) return true;
        if (document.getElementById('liveDemo')) return true;
        var anyModal = [].some.call(document.querySelectorAll('body > div[id*="Modal"], main > div[id*="Modal"]'), function(m) { return m.style.display && m.style.display !== 'none'; });
        if (anyModal) return true;
        if (document.getElementById('setupWizard').style.display !== 'none') return true;
        if (document.getElementById('recBar').style.display === 'block') return true;
        if (typeof breathingActive !== 'undefined' && breathingActive) return true;
        return false;
    }
    function usable(el) {
        if (!el || el.disabled || !el.getClientRects().length) return false;
        var r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
    }
    function findTarget(page) {
        var all = [].slice.call(page.querySelectorAll('button, [onclick], .menu-card, .submenu-card, .situation-card')).filter(usable).filter(function(el) { return !el.closest('.howto'); });
        var isBack = function(el) { return /back|←/i.test((el.id || '').replace(/feedback/gi, '') + ' ' + (el.getAttribute('onclick') || '') + ' ' + el.textContent.slice(0, 20)); };
        var fm = page.querySelector('.fm-next:not([disabled])');
        if (usable(fm)) return fm;
        var isExercise = /^(scenario|socialScenario\d?|emotion\w*Match|relationshipPractice|boundariesRules|situations|toilet|shower|underwear|discuss|picture|video|\w+QuizPage|showeringQuiz)/.test(page.id) && !/^showerSteps/.test(page.id);
        if (isExercise) {
            var answered = [].some.call(page.querySelectorAll('[id*="Feedback"], [id*="feedback"]'), function(f) { return f.offsetParent !== null && f.textContent.trim().length > 3; });
            if (!answered) {
                var q = all.find(function(el) { return /speak\w*Question|Scenario\w*Btn|^speakText/i.test((el.id || '') + ' ' + (el.getAttribute('onclick') || '')) && /🔊|listen|听|dengar/i.test(el.textContent + (el.getAttribute('aria-label') || '')); })
                    || all.find(function(el) { return el.getAttribute('aria-label') === 'Listen' || /🔊/.test(el.textContent); });
                if (q) return q; // press and listen to the question first
            }
        }
        // Topic lists and Contents first: their "Done" labels must not be mistaken for a Next/Complete button
        if (page.id === 'subModulePage') {
            var cards = all.filter(function(c) { return c.classList.contains('submenu-card'); });
            // first unfinished topic; if every topic here is done, point to Back (to choose another module)
            return cards.find(function(c) { return c.textContent.indexOf('⭐') === -1; }) || document.getElementById('backBtn');
        }
        if (page.id === 'contents') {
            var mods = all.filter(function(c) { return c.classList.contains('menu-card'); });
            var unfinished = mods.find(function(c) {
                var md = subModulesData[c.getAttribute('data-module')];
                return md && md.items.some(function(it) {
                    return (!window.msiTopicMode || msiTopicMode(it.id) !== 'hide') && !(window.msiTopicDone && msiTopicDone(it.id));
                });
            });
            return unfinished || mods[0];
        }
        var next = all.find(function(el) { return !isBack(el) && !el.classList.contains('menu-card') && !el.classList.contains('submenu-card') && /next|start|continue|complete|下一|开始|继续|完成|seterusnya|mula|lengkap/i.test((el.id || '') + ' ' + el.textContent); });
        if (next) return next;
        var listen = all.find(function(el) { return el.getAttribute('aria-label') === 'Listen' || /🔊/.test(el.textContent); });
        return listen || all.find(function(el) { return !isBack(el); });
    }
    function piece(css) {
        var d = document.createElement('div');
        d.className = 'idle-blur';
        d.style.cssText = css;
        document.body.appendChild(d);
        layer.push(d);
        return d;
    }
    function show() {
        var page = currentPageEl();
        if (!page || SKIP.test(page.id)) return;
        var target = findTarget(page);
        if (!target) return;
        active = true;
        target.scrollIntoView({ block: 'center' });
        setTimeout(function() {
            if (!active) return;
            var r = target.getBoundingClientRect(), pad = 8;
            var x1 = Math.max(0, r.left - pad), y1 = Math.max(0, r.top - pad), x2 = Math.min(innerWidth, r.right + pad), y2 = Math.min(innerHeight, r.bottom + pad);
            // four blurred panels around the target so the target itself stays sharp and tappable
            piece('top:0;left:0;right:0;height:' + y1 + 'px');
            piece('top:' + y2 + 'px;left:0;right:0;bottom:0');
            piece('top:' + y1 + 'px;left:0;width:' + x1 + 'px;height:' + (y2 - y1) + 'px');
            piece('top:' + y1 + 'px;left:' + x2 + 'px;right:0;height:' + (y2 - y1) + 'px');
            var ring = document.createElement('div');
            ring.className = 'idle-ring';
            ring.style.cssText = 'left:' + x1 + 'px;top:' + y1 + 'px;width:' + (x2 - x1) + 'px;height:' + (y2 - y1) + 'px;';
            document.body.appendChild(ring); layer.push(ring);
            var tip = document.createElement('div');
            tip.className = 'idle-tip';
            if (window.msiSetCompassHint) window.msiSetCompassHint(tip, T().tap, 24);
            else tip.textContent = T().tap;
            document.body.appendChild(tip); layer.push(tip);
            var tipW = tip.offsetWidth, tipH = tip.offsetHeight;
            var below = y2 + tipH + 22 < innerHeight - 96;
            tip.setAttribute('data-pos', below ? 'below' : 'above');
            tip.style.top = (below ? y2 + 14 : Math.max(12, y1 - tipH - 14)) + 'px';
            var left = Math.max(12, Math.min(innerWidth - tipW - 12, (x1 + x2) / 2 - tipW / 2));
            tip.style.left = left + 'px';
            var beakX = Math.max(20, Math.min(tipW - 20, (x1 + x2) / 2 - left));
            tip.style.setProperty('--beak-x', Math.round(beakX) + 'px');
            speak(T().tap); spokenAt = Date.now(); repeats = 0;
        }, 350);
    }
    function clear() {
        active = false;
        layer.forEach(function(el) { el.remove(); });
        layer = [];
    }
    function activity() { last = Date.now(); if (active) clear(); }
    ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function(ev) { document.addEventListener(ev, activity, true); });
    window.addEventListener('resize', function() { if (active) clear(); });
    setInterval(function() {
        var talking = ('speechSynthesis' in window && speechSynthesis.speaking) || [].some.call(document.querySelectorAll('audio'), function(a) { return !a.paused; });
        if (talking || blocked()) { if (!active) last = Date.now(); return; }
        if (!active && Date.now() - last >= idleMs()) show();
        else if (active && spokenAt && repeats < 3 && Date.now() - spokenAt >= idleMs()) { speak(T().tap); spokenAt = Date.now(); repeats++; }
    }, 1000);
    window.msiIdleShowNow = show; // for testing

    // Parent Portal switch
    var box = document.getElementById('idleToggle');
    box.checked = enabled();
    box.addEventListener('change', function() { try { localStorage.setItem(KEY, this.checked ? '1' : '0'); } catch (e) {} if (!this.checked) clear(); });
    var sel = document.getElementById('idleDelay');
    try { sel.value = String(idleMs() / 1000); } catch (e) {}
    sel.addEventListener('click', function(e) { e.preventDefault(); e.stopPropagation(); }, false);
    sel.addEventListener('change', function() { try { localStorage.setItem(DELAY_KEY, this.value); } catch (e) {} last = Date.now(); });
    function labels() {
        var x = T();
        document.getElementById('idleTitle').textContent = x.title;
        document.getElementById('idleDesc').textContent = x.desc;
        document.getElementById('idleWaitLbl').textContent = x.wait;
        [].forEach.call(sel.options, function(o) { o.textContent = o.value + ' ' + x.sec; });
    }
    var origLang = window.updateLanguage;
    window.updateLanguage = function() { var r = origLang.apply(this, arguments); labels(); return r; };
    labels();
})();

// ===== Escape routes: Cancel on every pop-up, backdrop/Esc close, phone Back = in-app Back =====
(function() {
    var cancelBtn = '<button class="modal-cancel" type="button" style="margin-top: 12px; background: none; color: #718096; font-weight: 600; text-decoration: underline;">Cancel</button>';
    ['setPassError', 'enterPassError'].forEach(function(id) { document.getElementById(id).insertAdjacentHTML('afterend', cancelBtn); });
    document.querySelectorAll('.modal-cancel').forEach(function(b) {
        b.addEventListener('click', function() { b.closest('.modal-overlay').classList.remove('active'); });
    });
    function labels() {
        var t = translations[currentLang];
        document.querySelectorAll('.modal-cancel').forEach(function(b) { b.textContent = t.genderCancel || 'Cancel'; });
        document.getElementById('backFromPortalText').textContent = t.back || 'Back';
        // Safety net: translate any [data-key] label and any button label still showing a known English phrase
        var en = translations.en;
        document.querySelectorAll('[data-key]').forEach(function(el) {
            var k = el.getAttribute('data-key');
            if (el.children.length === 0 && typeof t[k] === 'string' && t[k].indexOf('<') === -1) el.textContent = t[k];
        });
        var LISTEN = { en: '🔊 Listen', my: '🔊 Dengar', zh: '🔊 听一听' };
        document.querySelectorAll('button').forEach(function(b) {
            if (b.children.length === 0 && (b.dataset.listen || b.textContent.trim() === '🔊 Listen')) { b.dataset.listen = '1'; b.textContent = LISTEN[currentLang] || LISTEN.en; }
        });
        document.querySelectorAll('button span[id$="Text"]').forEach(function(el) {
            if (!el.dataset.en) el.dataset.en = el.textContent.trim();
            var src = el.dataset.en;
            ['nextPage', 'backToModule', 'back', 'next'].some(function(k) {
                if (en[k] === src && t[k]) { el.textContent = t[k]; return true; }
                return false;
            });
        });
    }

    // Close the top-most open pop-up; returns true if one was closed
    function closeOverlay() {
        var ld = document.querySelector('#liveDemo .ld-stop');
        if (ld) { ld.click(); return true; }
        var ux = document.querySelectorAll('[data-msi-open]');
        if (ux.length) {
            var top = ux[ux.length - 1];
            if (top.id === 'calmNow') { var cr = document.getElementById('calmReady'); if (cr) { cr.click(); return true; } }
            if (top.id === 'moodStart') { var ms = document.getElementById('mdSkip'); if (ms) { ms.click(); return true; } }
            top.style.display = 'none'; top.removeAttribute('data-msi-open'); return true;
        }
        var open = document.querySelector('.modal-overlay.active');
        if (open) {
            if (open.id === 'photoPreviewModal' && window.msiClosePhotoPreview) window.msiClosePhotoPreview();
            else open.classList.remove('active');
            return true;
        }
        var inline = [].filter.call(document.querySelectorAll('body > div[id*="Modal"], main > div[id*="Modal"]'), function(m) { return m.style.display && m.style.display !== 'none'; });
        if (inline.length) { inline[inline.length - 1].style.display = 'none'; return true; }
        var rec = document.getElementById('recBar');
        if (rec.style.display === 'block') {
            if (window.msiCloseRecBar) window.msiCloseRecBar(true);
            else rec.style.display = 'none';
            return true;
        }
        var pop = document.getElementById('feedbackPopup');
        if (pop && pop.style.display && pop.style.display !== 'none') { pop.style.display = 'none'; return true; }
        return false;
    }
    function visiblePage() {
        var kids = (document.querySelector('main') || document.body).children;
        for (var i = 0; i < kids.length; i++) {
            var el = kids[i];
            if (el.tagName === 'DIV' && el.id && el.style.display && el.style.display !== 'none' && el.offsetHeight > 0 && !/Modal|Popup|popup|recBar|setupWizard/.test(el.id)) return el;
        }
        return null;
    }
    // One step back, exactly like the page's own Back button. Returns false only on the Welcome page.
    window.msiBack = function() {
        if (closeOverlay()) return true;
        if (document.getElementById('setupWizard').style.display !== 'none') return true; // parent setup must finish
        var page = visiblePage();
        if (!page || page.id === 'welcome') return false;
        if (page.id === 'contents') { showPage('welcome'); return true; }
        var btn = [].find.call(page.querySelectorAll('button, [onclick]'), function(b) {
            if (!b.getClientRects().length || b.disabled || b.closest('.fm-bar')) return false;
            return /back|←/i.test((b.id || '').replace(/feedback/gi, '') /* speakFeedbackBtn is not a Back button */ + ' ' + (b.getAttribute('onclick') || '') + ' ' + b.textContent.trim().slice(0, 3));
        });
        if (btn) btn.click(); else showPage('contents');
        return true;
    };

    // Tap the dark area around a pop-up to close it
    document.addEventListener('click', function(e) {
        var t = e.target;
        if (t.classList && t.classList.contains('modal-overlay')) t.classList.remove('active');
        else if (msiIsPage(t) && /Modal$/.test(t.id || '')) t.style.display = 'none';
    });
    document.addEventListener('keydown', function(e) { if (e.key === 'Escape') msiBack(); });

    // Phone / browser Back button: keep one guard entry so Back stays inside the app
    try {
        history.replaceState({ msi: 'base' }, '');
        history.pushState({ msi: 'guard' }, '');
        window.addEventListener('popstate', function() {
            if (msiBack()) history.pushState({ msi: 'guard' }, '');
        });
    } catch (e) {}

    // Never strand the child on an empty module list
    var origRender = window.renderSubModules;
    window.renderSubModules = function(moduleId) {
        if (!subModulesData[moduleId]) { showPage('contents'); return; }
        return origRender.apply(this, arguments);
    };

    var origLang = window.updateLanguage;
    window.updateLanguage = function() { var r = origLang.apply(this, arguments); labels(); return r; };
    labels();
})();

// ===== Tap-to-place for the picture-ordering quizzes (drag does not work on most phones/tablets) =====
(function() {
    var picked = null;
    var HINT = { en: 'Tap a picture, then tap its box.', my: 'Tekan gambar, kemudian tekan kotaknya.', zh: '先点图片，再点它的格子。' };
    var QUIZ_PAGES = ['handWashingQuizPage', 'toothBrushingQuizPage', 'showeringQuizPage'];
    function fire(el, type) {
        var ev = new Event(type, { bubbles: true, cancelable: true });
        var dt = { effectAllowed: 'move', dropEffect: 'move', setData: function() {}, getData: function() { return ''; }, setDragImage: function() {} };
        Object.defineProperty(ev, 'dataTransfer', { value: dt });
        el.dispatchEvent(ev);
    }
    function unpick() {
        if (picked) {
            picked.classList.remove('tap-picked');
            picked.setAttribute('aria-pressed', 'false');
        }
        picked = null;
    }
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && picked) {
            var p = picked;
            unpick();
            if (p.isConnected) p.focus();
            e.preventDefault();
            e.stopImmediatePropagation();
        }
    }, true);
    document.addEventListener('click', function(e) {
        if (!e.target.closest) return;
        var img = e.target.closest('img[data-correct][draggable="true"]');
        if (img && !img.closest('[data-slot]')) {
            var same = picked === img;
            unpick();
            if (!same) {
                picked = img;
                img.classList.add('tap-picked');
                img.setAttribute('aria-pressed', 'true');
            }
            return;
        }
        var zone = e.target.closest('[data-slot]');
        if (zone && picked && !zone.classList.contains('filled')) {
            var page = zone.closest('body > div[id], main > div[id]');
            var img2 = picked, wrong = img2.getAttribute('data-correct') !== zone.getAttribute('data-slot');
            unpick();
            fire(img2, 'dragstart');
            fire(zone, 'drop');
            fire(img2, 'dragend');
            if (wrong && img2.isConnected) {
                picked = img2;
                img2.classList.add('tap-picked');
                img2.setAttribute('aria-pressed', 'true');
            } else if (!wrong && page) {
                var nextImg = [].find.call(page.querySelectorAll('img[data-correct][draggable="true"]'), function(im) { return !im.closest('[data-slot]'); });
                if (nextImg) nextImg.focus();
                else {
                    var nextBtn = page.querySelector('button[onclick*="showPage"], button[onclick*="backToSubModule"]');
                    if (nextBtn) nextBtn.focus();
                }
            }
        }
    });
    function addHints() {
        QUIZ_PAGES.forEach(function(id) {
            var page = document.getElementById(id);
            if (!page) return;
            page.querySelectorAll('img[data-correct][draggable="true"]').forEach(function(im) {
                if (!im.closest('[data-slot]') && !im.hasAttribute('aria-pressed')) im.setAttribute('aria-pressed', 'false');
            });
            var h = page.querySelector('.tap-hint');
            if (!h) {
                var zone = page.querySelector('[data-slot]');
                if (!zone) return;
                h = document.createElement('p');
                h.className = 'tap-hint';
                h.setAttribute('role', 'status');
                var box = zone.parentNode;
                box.parentNode.insertBefore(h, box);
            }
            var txt = HINT[currentLang] || HINT.en;
            if (window.msiSetCompassHint) window.msiSetCompassHint(h, txt, 22);
            else h.textContent = txt;
        });
    }
    var origShow = window.showPage;
    window.showPage = function() { unpick(); var r = origShow.apply(this, arguments); addHints(); return r; };
    var origLang = window.updateLanguage;
    window.updateLanguage = function() { var r = origLang.apply(this, arguments); addHints(); return r; };
})();

document.getElementById('langBtn').parentNode.id = 'langBox';
// ===== Parent flow, undo toasts, autofocus, congratulations, relationship practice help =====
