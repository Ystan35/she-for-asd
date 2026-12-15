(function() {
    // Lesson feedback pop-up: dialog semantics plus focus in on open and back to the opener on close
    var fbPop = document.getElementById('feedbackPopup');
    if (fbPop) {
        fbPop.setAttribute('role', 'dialog');
        fbPop.setAttribute('aria-modal', 'true');
        fbPop.setAttribute('aria-labelledby', 'feedbackPopupText');
        fbPop.setAttribute('tabindex', '-1');
        var fbOpener = null, fbWasOpen = false;
        function fbOpen() { return fbPop.style.display && fbPop.style.display !== 'none'; }
        new MutationObserver(function() {
            var on = fbOpen();
            if (on && !fbWasOpen) {
                fbOpener = document.activeElement;
                setTimeout(function() { fbPop.focus(); }, 0);
            } else if (!on && fbWasOpen) {
                if (fbOpener && (document.activeElement === fbPop || fbPop.contains(document.activeElement))) { try { fbOpener.focus(); } catch (e) {} }
                fbOpener = null;
            }
            fbWasOpen = on;
        }).observe(fbPop, { attributes: true, attributeFilter: ['style'] });
    }

    var KEY = 'msiIdleHints', DELAY_KEY = 'msiIdleDelay';
    function idleMs() { try { return (parseInt(localStorage.getItem(DELAY_KEY), 10) || 45) * 1000; } catch (e) { return 45000; } }
    var TXT = { en: { tap: 'Tap here', title: 'Gentle hints', desc: 'If your child does not tap for a while, gently highlight what to do next.', wait: 'Wait', sec: 's' },
                my: { tap: 'Tekan di sini', title: 'Petunjuk lembut', desc: 'Jika anak anda tidak menekan untuk seketika, serlahkan langkah seterusnya dengan lembut.', wait: 'Tunggu', sec: 's' },
                zh: { tap: '点这里', title: '温和提示', desc: '如果孩子一段时间没有点击，温和地高亮下一步。', wait: '等待', sec: '秒' } };
    function T() { return TXT[currentLang] || TXT.en; }
    function enabled() { try { return localStorage.getItem(KEY) !== '0'; } catch (e) { return true; } }
    var SKIP = /^(parent|progressReport|setupWizard|recBar|deepBreathingPage|groundingPage|emotionMirrorPage|privacyHousePage|stopSignPage)/;
    var last = Date.now(), active = false, layer = [], handAnims = [], handTimers = [], spokenAt = 0, repeats = 0;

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
        var fp = document.getElementById('feedbackPopup');
        if (fp && fp.style.display && fp.style.display !== 'none' && usable(fp)) return fp;

        var all = [].slice.call(page.querySelectorAll('button, [onclick], .menu-card, .submenu-card, .situation-card')).filter(usable).filter(function(el) { return !el.closest('.howto'); });
        var isBack = function(el) { return /back|←/i.test((el.id || '').replace(/feedback/gi, '') + ' ' + (el.getAttribute('onclick') || '') + ' ' + el.textContent.slice(0, 20)); };
        var fm = page.querySelector('.fm-next:not([disabled])');
        if (usable(fm)) return fm;

        // Body Parts page: guide through every unexplored red & green dot in Learning Mode before Next Page,
        // and every unfound private spot in Practice Mode before Done.
        if (page.id === 'bodyPartsPage') {
            var pm = document.getElementById('practiceMode');
            if (pm && pm.style.display !== 'none' && usable(pm)) {
                var spots = [].slice.call(pm.querySelectorAll('#practiceBodySvg circle[data-part]')).filter(usable);
                var unfound = spots.find(function(c) {
                    return !c.hasAttribute('data-msi-visited') && c.getAttribute('fill-opacity') !== '0.5';
                });
                if (unfound) return unfound;
                var doneBtn = document.getElementById('backToHomeBtn');
                if (usable(doneBtn)) return doneBtn;
            }
            var lm = document.getElementById('learningMode');
            if (lm && lm.style.display !== 'none' && usable(lm)) {
                var dots = [].slice.call(lm.querySelectorAll('circle.bp-sparkle')).filter(usable);
                var unvisited = dots.find(function(c) { return !c.hasAttribute('data-msi-visited'); });
                if (unvisited) return unvisited;
                var nextBp = document.getElementById('nextPageBtn');
                if (usable(nextBp)) return nextBp;
            }
        }

        // Ordering quizzes: guide unplaced picture -> matching empty slot before Next
        if (/^(handWashingQuizPage|toothBrushingQuizPage|showeringQuizPage)$/.test(page.id)) {
            var pickedImg = page.querySelector('img[data-correct][draggable="true"].tap-picked');
            if (pickedImg && usable(pickedImg)) {
                var slot = page.querySelector('[data-slot="' + pickedImg.getAttribute('data-correct') + '"]:not(.filled)');
                if (usable(slot)) return slot;
            }
            var unplaced = [].slice.call(page.querySelectorAll('img[data-correct][draggable="true"]')).filter(function(im) {
                return !im.closest('[data-slot]') && usable(im);
            })[0];
            if (unplaced) return unplaced;
        }

        // Relationship practice (My Circles): finish current person before Next
        if (page.id === 'relationshipPracticePage') {
            var rpNext = page.querySelector('#rpNext, #rpGo');
            if (usable(rpNext)) return rpNext;
            var rpChips = document.getElementById('rpChips');
            if (usable(rpChips)) return rpChips;
        }

        // Mini-games host (games.js)
        if (page.id === 'gamePlayPage') {
            var gNext = page.querySelector('#sortNext, #pickNext, #matchNext, #meterNext, #orderNext, #gameResult button');
            if (usable(gNext)) return gNext;
            var gItem = [].slice.call(page.querySelectorAll('#gamePlayHost .order-card:not(.done), #gamePlayHost .match-pic:not(.done), #gamePlayHost .sort-bucket, #gamePlayHost .pick-choice, #gamePlayHost .meter-size, #gamePlayHost button:not([disabled])')).filter(usable)[0];
            if (gItem) return gItem;
            var gEx = document.getElementById('gameExampleBtn');
            if (usable(gEx)) return gEx;
        }

        var isExercise = /^(scenario|socialScenario\d?|emotion\w*Match|relationshipPractice|boundariesRules|situations|toilet|shower|underwear|discuss|picture|video|\w+QuizPage|showeringQuiz)/.test(page.id) && !/^showerSteps/.test(page.id);
        if (isExercise) {
            var answered = [].some.call(page.querySelectorAll('[id*="Feedback"], [id*="feedback"], .match-count.all'), function(f) {
                return !/WrongFeedback/i.test(f.id || '') && f.offsetParent !== null && f.textContent.trim().length > 3;
            });
            if (!answered) {
                if (/^emotion\w*MatchPage$/.test(page.id)) {
                    var grid = page.querySelector('[id$="MatchGrid"]');
                    if (usable(grid)) return grid;
                }
                var cardsRow = page.querySelector('.situation-card');
                if (cardsRow && usable(cardsRow.parentNode)) return cardsRow.parentNode;
                var socialOpts = page.querySelector('[id$="Options"]');
                if (usable(socialOpts)) return socialOpts;
                var lightBtns = page.querySelector('[onclick^="selectAnswer"]');
                if (lightBtns && usable(lightBtns.parentNode)) return lightBtns.parentNode;
                var q = all.find(function(el) { return /speak\w*Question|Scenario\w*Btn|^speakText/i.test((el.id || '') + ' ' + (el.getAttribute('onclick') || '')) && /🔊|listen|听|dengar/i.test(el.textContent + (el.getAttribute('aria-label') || '')); })
                    || all.find(function(el) { return el.getAttribute('aria-label') === 'Listen' || /🔊/.test(el.textContent); });
                if (q) return q;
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
    function isInteractiveTarget(page, target) {
        if (!target || target.id === 'feedbackPopup') return false;
        // My Circles: the hint rings the whole row of circle buttons; a hand in its middle would land on one answer (often the wrong one)
        if (target.id === 'rpChips') return false;
        if (target.classList && (target.classList.contains('menu-card') || target.classList.contains('submenu-card') || target.classList.contains('portal-card'))) return false;
        if (/^(nextPageBtn|backToHomeBtn|backToLearningBtn|backBtn|backToSubBtn|startBtn|homeBtn|contentsBtn|parentBtn)$/i.test(target.id || '')) return false;
        if (/next|start|continue|complete|back|done|←|下一|开始|继续|完成|seterusnya|mula|lengkap|selesai/i.test((target.id || '') + ' ' + (target.tagName === 'BUTTON' ? target.textContent.slice(0, 24) : ''))) return false;
        if (target.matches && target.matches('circle.bp-sparkle, circle[data-part], img[data-correct], [data-slot], .situation-card, #rpChips, [data-ring], .order-card, .match-pic, .pick-choice, .sort-bucket, .meter-size, [id$="Grid"], [id$="Options"]')) return true;
        if (target.querySelector && target.querySelector('.situation-card, [onclick^="selectAnswer"], [onclick*="electSocialScenario"]')) return true;
        if (target.closest && target.closest('#learningMode, #practiceMode, #gamePlayHost, #rpGame')) return true;
        return false;
    }
    function calmMotion() {
        return document.documentElement.classList.contains('msi-soft') ||
            (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    }
    function handTf(x, y, s) { return 'translate(' + (x - 21) + 'px,' + (y - 5) + 'px) scale(' + s + ')'; }
    function piece(css) {
        var d = document.createElement('div');
        d.className = 'idle-blur';
        d.style.cssText = css;
        document.body.appendChild(d);
        layer.push(d);
        return d;
    }
    function viewportSafeBounds() {
        var safeTop = 10, safeBottom = innerHeight - 10, safeLeft = 10, safeRight = innerWidth - 10;
        var crumbs = document.getElementById('msiCrumbs');
        if (crumbs && crumbs.getClientRects().length) {
            var cs = getComputedStyle(crumbs);
            if (cs.display !== 'none' && cs.visibility !== 'hidden') {
                var cr = crumbs.getBoundingClientRect();
                if (cr.height > 0 && cr.top <= 8 && cr.bottom > 0 && cr.bottom < innerHeight * 0.55) {
                    safeTop = Math.max(safeTop, Math.ceil(cr.bottom) + 6);
                }
            }
        }
        var nav = document.querySelector('body > nav');
        if (nav && nav.getClientRects().length) {
            var ns = getComputedStyle(nav);
            if (ns.display !== 'none' && ns.visibility !== 'hidden') {
                var nr = nav.getBoundingClientRect();
                if (nr.width > 0 && nr.width < innerWidth * 0.45 && nr.left <= 4 && nr.height >= innerHeight * 0.6) {
                    safeLeft = Math.max(safeLeft, Math.ceil(nr.right) + 8);
                } else if (nr.height > 0 && nr.top > innerHeight * 0.5 && nr.bottom >= innerHeight - 6 && nr.width >= innerWidth * 0.5) {
                    safeBottom = Math.min(safeBottom, Math.floor(nr.top) - 6);
                }
            }
        }
        return { top: safeTop, bottom: safeBottom, left: safeLeft, right: safeRight };
    }
    function scrollIntoSafeBand(target, bounds) {
        var r = target.getBoundingClientRect();
        var availH = Math.max(60, bounds.bottom - bounds.top);
        var tipSlot = availH < 320 ? 68 : 74;
        var desiredTop;
        if (r.height > availH) {
            desiredTop = bounds.top + 8;
        } else {
            desiredTop = bounds.top + (availH - r.height) / 2;
            if (r.height + tipSlot + 6 <= availH) {
                var padRoom = (availH - r.height) / 2;
                if (padRoom < tipSlot) {
                    if (bounds.bottom - 6 - (bounds.top + tipSlot + r.height) >= 0) {
                        desiredTop = bounds.top + tipSlot;
                    } else {
                        desiredTop = Math.max(bounds.top + 6, bounds.bottom - tipSlot - r.height);
                    }
                }
            }
        }
        var deltaY = Math.round(r.top - desiredTop);
        if (Math.abs(deltaY) > 2) {
            try { window.scrollBy(0, deltaY); } catch (e) {}
            var rAfter = target.getBoundingClientRect();
            if (Math.abs(deltaY) > 12 && Math.abs(rAfter.top - r.top) < 2) {
                try { target.scrollIntoView({ block: 'nearest' }); } catch (e) {}
            }
        }
    }
    function show() {
        var page = currentPageEl();
        if (!page || SKIP.test(page.id)) return;
        var target = findTarget(page);
        if (!target) return;
        clear();
        active = true;
        document.body.classList.add('msi-idle-active');
        scrollIntoSafeBand(target, viewportSafeBounds());
        setTimeout(function() {
            if (!active) return;
            var bounds = viewportSafeBounds();
            scrollIntoSafeBand(target, bounds);
            var r = target.getBoundingClientRect();
            if (!r.width || !r.height) { clear(); return; }
            var pad = Math.min(r.width, r.height) < 40 ? 14 : 8;
            var x1 = Math.max(bounds.left - 4, r.left - pad);
            var y1 = Math.max(bounds.top - 2, r.top - pad);
            var x2 = Math.min(bounds.right + 4, r.right + pad);
            var y2 = Math.min(bounds.bottom + 2, r.bottom + pad);
            if (y2 - y1 < 24 || x2 - x1 < 24) {
                x1 = Math.max(0, r.left - pad); y1 = Math.max(0, r.top - pad);
                x2 = Math.min(innerWidth, r.right + pad); y2 = Math.min(innerHeight, r.bottom + pad);
            }
            // four blurred panels around the target so the target itself stays sharp and tappable
            piece('top:0;left:0;right:0;height:' + y1 + 'px');
            piece('top:' + y2 + 'px;left:0;right:0;bottom:0');
            piece('top:' + y1 + 'px;left:0;width:' + x1 + 'px;height:' + (y2 - y1) + 'px');
            piece('top:' + y1 + 'px;left:' + x2 + 'px;right:0;height:' + (y2 - y1) + 'px');
            var ring = document.createElement('div');
            ring.className = 'idle-ring';
            ring.style.cssText = 'left:' + x1 + 'px;top:' + y1 + 'px;width:' + (x2 - x1) + 'px;height:' + (y2 - y1) + 'px;';
            document.body.appendChild(ring); layer.push(ring);

            var showHand = isInteractiveTarget(page, target) && !calmMotion();
            if (showHand) {
                var cx = Math.max(bounds.left + 18, Math.min(bounds.right - 22, (x1 + x2) / 2));
                var cy = Math.max(bounds.top + 18, Math.min(bounds.bottom - 22, (y1 + y2) / 2 + (Math.min(r.width, r.height) < 40 ? 6 : 0)));
                var sx = Math.min(bounds.right - 24, cx + 68);
                var sy = Math.min(bounds.bottom - 24, cy + 78);
                var hand = document.createElement('span');
                hand.className = 'idle-hand';
                hand.setAttribute('aria-hidden', 'true');
                hand.textContent = '👆';
                hand.style.transform = handTf(sx, sy, 1);
                document.body.appendChild(hand); layer.push(hand);
                if (hand.animate) {
                    var glide = hand.animate([
                        { transform: handTf(sx, sy, 1), opacity: 0.2 },
                        { transform: handTf(cx, cy, 1), opacity: 1 }
                    ], { duration: 750, easing: 'ease-out', fill: 'forwards' });
                    handAnims.push(glide);
                    var pulse = function() {
                        if (!active || !hand.isConnected) return;
                        var pAnim = hand.animate([
                            { transform: handTf(cx, cy, 1) },
                            { transform: handTf(cx, cy, 0.84) },
                            { transform: handTf(cx, cy, 1) }
                        ], { duration: 420, easing: 'ease-in-out' });
                        handAnims.push(pAnim);
                        if (handAnims.length > 6) handAnims = handAnims.filter(function(a) { return a.playState !== 'finished' || a === glide; });
                    };
                    handTimers.push(setTimeout(pulse, 800));
                    handTimers.push(setInterval(pulse, 2600));
                } else {
                    hand.style.transform = handTf(cx, cy, 1);
                }
            }

            var tip = document.createElement('div');
            tip.className = 'idle-tip';
            if (window.msiSetCompassHint) window.msiSetCompassHint(tip, T().tap, 24);
            else tip.textContent = T().tap;
            document.body.appendChild(tip); layer.push(tip);
            var tipW = tip.offsetWidth, tipH = tip.offsetHeight;
            var gap = (bounds.bottom - bounds.top) < 320 ? 10 : 14;
            var handExtra = (showHand && (bounds.bottom - y2) >= tipH + 56) ? 46 : gap;
            var aboveTop = y1 - tipH - gap;
            var belowTop = y2 + handExtra;
            var aboveFits = aboveTop >= bounds.top;
            var belowFits = belowTop + tipH <= bounds.bottom;
            var pos;
            if (showHand) {
                pos = aboveFits ? 'above' : (belowFits ? 'below' : 'inside');
            } else {
                pos = belowFits ? 'below' : (aboveFits ? 'above' : 'inside');
            }
            var tipTop;
            if (pos === 'above') tipTop = aboveTop;
            else if (pos === 'below') tipTop = belowTop;
            else tipTop = Math.max(bounds.top + 4, bounds.bottom - tipH - 4);
            tipTop = Math.max(bounds.top, Math.min(bounds.bottom - tipH, tipTop));
            tip.setAttribute('data-pos', pos);
            tip.style.top = Math.round(tipTop) + 'px';
            var left = Math.max(bounds.left, Math.min(bounds.right - tipW, (x1 + x2) / 2 - tipW / 2));
            tip.style.left = Math.round(left) + 'px';
            var beakX = Math.max(20, Math.min(tipW - 20, (x1 + x2) / 2 - left));
            tip.style.setProperty('--beak-x', Math.round(beakX) + 'px');
            speak(T().tap); spokenAt = Date.now(); repeats = 0;
        }, 350);
    }
    function clear() {
        active = false;
        document.body.classList.remove('msi-idle-active');
        handAnims.forEach(function(a) { try { a.cancel(); } catch (e) {} });
        handAnims = [];
        handTimers.forEach(function(t) { clearTimeout(t); clearInterval(t); });
        handTimers = [];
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
    window.msiIdleTarget = findTarget; // for testing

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
            // These popups have their own close logic (Continue flow, listeners); run it instead of only hiding
            if (top.id === 'consequenceModal' && window.msiConsequence) { msiConsequence.hide(false); return true; }
            if (top.id === 'cgSummary') { var cg = document.getElementById('cgClose'); if (cg) { cg.click(); return true; } }
            if (top.id === 'moodStart') { var ms = document.getElementById('mdSkip'); if (ms) { ms.click(); return true; } }
            // .modal-overlay elements reopen via the .active class; inline display:none would keep them hidden forever
            if (top.classList.contains('modal-overlay')) { top.classList.remove('active'); top.style.display = ''; }
            else top.style.display = 'none';
            top.removeAttribute('data-msi-open'); return true;
        }
        var open = document.querySelector('.modal-overlay.active');
        if (open) {
            if (open.id === 'photoPreviewModal' && window.msiClosePhotoPreview) window.msiClosePhotoPreview();
            else { open.classList.remove('active'); open.style.display = ''; }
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
