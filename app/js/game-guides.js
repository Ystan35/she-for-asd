/* How-to-play guides for each game, and a visible response when a picture goes in the wrong box. */
(function() {
  var TYPE = {};
  [['order', ['handWashingQuizPage', 'toothBrushingQuizPage', 'showeringQuizPage']],
   ['pick2', ['situationsPage', 'toiletPage', 'showerPage', 'underwearPage', 'discussPage', 'picturePage', 'videoPage']],
   ['social', ['socialScenarioPage', 'socialScenario2Page', 'socialScenario3Page', 'socialScenario4Page']],
   ['faces', ['emotionMatchPage', 'emotionSadMatchPage', 'emotionAngryMatchPage', 'emotionScaredMatchPage']],
   ['light', ['scenarioPage']], ['circle', ['relationshipPracticePage']], ['body', ['practiceMode']]
  ].forEach(function(r) { r[1].forEach(function(id) { TYPE[id] = r[0]; }); });
  var ACT = {
    privacyHousePage: 'privacy-house',
    stopSignPage: 'stop-sign',
    emotionMirrorPage: 'emotion-mirror',
    bbPanel: 'balloon',
    cbbPanel: 'balloon'
  };
  var TX = {
    en: { title: 'How to play', got: 'Got it', open: 'Steps', listen: 'Listen', show: 'Show me', replay: 'Replay', stop: 'Stop',
      ld: {
        drag: 'Watch: drag the picture to its box.',
        tap: 'Or: tap the picture, then tap its box.',
        pick2: 'Tap the picture you choose.',
        social: 'Tap the answer you choose.',
        faces: 'Tap each face that shows this feeling.',
        light: 'Tap a colour.',
        circle: 'Tap the circle where they belong.',
        body: 'Tap each private body part on the picture.',
        tryit: 'Now you try!',
        done: 'All pictures are in place.'
      },
      order: ['Tap a picture, then tap its box. Or drag the picture to its box.', 'Right box: the picture stays. Wrong box: try another box.', 'Put all the pictures in order.'],
      pick2: ['Look at the two pictures.', 'Tap the picture that answers the question.', 'Read why. Then press Next.'],
      social: ['Read the story.', 'Tap A or B. Pick the reaction you think is better.', 'Read why. Then press Next.'],
      faces: ['Look at all the faces.', 'Tap each face that shows this feeling.', 'The counter shows how many you found.'],
      light: ['Read the situation. Press Listen if you want to hear it.', 'Tap a colour. Green means OK. Yellow means be careful. Red means not OK: tell a safe adult.'],
      circle: ['Look at the person.', 'Tap the circle where they belong.', 'Not right? Try another circle. There is no rush.'],
      body: ['Tap each private body part on the picture.', 'The counter shows how many you found.'],
      'privacy-house': ['Tap a picture.', 'Close the door of a private room.', 'Tap the room.'],
      'stop-sign': ['Press Start camera.', 'Hold up your open hand like this \u270B.', 'Say: Stop, I don\'t like that!'],
      'emotion-mirror': ['Pick a face.', 'Press Start camera.', 'Copy the face.'],
      balloon: ['Press Start microphone.', 'Blow slowly like blowing a candle.', 'Or press and hold the balloon.'],
      wrong: 'Not this box. Try another box.' },
    my: { title: 'Cara bermain', got: 'Faham', open: 'Langkah', listen: 'Dengar', show: 'Tunjukkan', replay: 'Ulang', stop: 'Berhenti',
      ld: {
        drag: 'Lihat: seret gambar ke kotaknya.',
        tap: 'Atau: tekan gambar, kemudian tekan kotaknya.',
        pick2: 'Tekan gambar yang anda pilih.',
        social: 'Tekan jawapan yang anda pilih.',
        faces: 'Tekan setiap muka yang menunjukkan perasaan ini.',
        light: 'Tekan satu warna.',
        circle: 'Tekan bulatan tempat mereka berada.',
        body: 'Tekan setiap bahagian badan peribadi pada gambar.',
        tryit: 'Sekarang giliran anda!',
        done: 'Semua gambar sudah di tempatnya.'
      },
      order: ['Tekan gambar, kemudian tekan kotaknya. Atau seret gambar ke kotaknya.', 'Kotak betul: gambar kekal. Kotak salah: cuba kotak lain.', 'Susun semua gambar mengikut urutan.'],
      pick2: ['Lihat dua gambar itu.', 'Tekan gambar yang menjawab soalan.', 'Baca sebabnya. Kemudian tekan Seterusnya.'],
      social: ['Baca cerita itu.', 'Tekan A atau B. Pilih reaksi yang anda rasa lebih baik.', 'Baca sebabnya. Kemudian tekan Seterusnya.'],
      faces: ['Lihat semua muka.', 'Tekan setiap muka yang menunjukkan perasaan ini.', 'Pembilang menunjukkan berapa banyak yang anda jumpa.'],
      light: ['Baca situasi itu. Tekan Dengar jika mahu mendengarnya.', 'Tekan satu warna. Hijau bermaksud OK. Kuning bermaksud berhati-hati. Merah bermaksud tidak OK: beritahu orang dewasa yang selamat.'],
      circle: ['Lihat orang itu.', 'Tekan bulatan tempat mereka berada.', 'Tidak betul? Cuba bulatan lain. Tidak perlu tergesa-gesa.'],
      body: ['Tekan setiap bahagian badan peribadi pada gambar.', 'Pembilang menunjukkan berapa banyak yang anda jumpa.'],
      'privacy-house': ['Ketik satu gambar.', 'Tutup pintu bilik peribadi.', 'Ketik bilik itu.'],
      'stop-sign': ['Tekan Mulakan kamera.', 'Angkat tapak tangan terbuka begini \u270B.', 'Sebut: Berhenti, saya tidak suka itu!'],
      'emotion-mirror': ['Pilih satu muka.', 'Tekan Mulakan kamera.', 'Tiru muka itu.'],
      balloon: ['Tekan Mulakan mikrofon.', 'Tiup perlahan seperti meniup lilin.', 'Atau tekan dan tahan belon.'],
      wrong: 'Bukan kotak ini. Cuba kotak lain.' },
    zh: { title: '怎么玩', got: '知道了', open: '步骤', listen: '听一听', show: '演示', replay: '再看一次', stop: '停止',
      ld: {
        drag: '请看：把图片拖到它的格子里。',
        tap: '或者：先点图片，再点它的格子。',
        pick2: '点你选的图片。',
        social: '点你选的答案。',
        faces: '点每一张表现这种心情的脸。',
        light: '点一个颜色。',
        circle: '点他们所在的圆圈。',
        body: '在图片上点出每一个隐私部位。',
        tryit: '现在轮到你啦！',
        done: '图片都放好了。'
      },
      order: ['先点图片，再点它的格子。也可以把图片拖到格子里。', '格子对了：图片会留下。格子不对：试试别的格子。', '把所有图片按顺序放好。'],
      pick2: ['看一看这两张图片。', '点一下能回答问题的那张图片。', '读一读原因，然后按“下一步”。'],
      social: ['读一读这个故事。', '点 A 或 B，选你觉得更好的做法。', '读一读原因，然后按“下一步”。'],
      faces: ['看一看所有的脸。', '点每一张表现这种心情的脸。', '计数器会显示你找到了几个。'],
      light: ['读一读这个情况。想听的话，按“听一听”。', '点一个颜色。绿色是可以。黄色是要小心。红色是不可以：告诉安全的大人。'],
      circle: ['看一看这个人。', '点一下他们所在的圆圈。', '不对吗？再试别的圆圈，不用着急。'],
      body: ['在图片上点出每一个隐私部位。', '计数器会显示你找到了几个。'],
      'privacy-house': ['点一张图片。', '关上私密房间的门。', '点这个房间。'],
      'stop-sign': ['按“打开摄像头”。', '像这样举起张开的手掌 \u270B。', '说：停下来，我不喜欢这样！'],
      'emotion-mirror': ['选一个表情。', '按“打开摄像头”。', '模仿这个表情。'],
      balloon: ['按“打开麦克风”。', '像吹蜡烛一样慢慢吹气。', '或者按住气球。'],
      wrong: '不是这个格子，试试别的格子。' }
  };
  var tries = {}, activeAuto = null, autoTimer = null, actHintTimer = null;
  var hintedBaseline = {}, dismissedAt = {}, activeHintState = null;
  window.msiAutoDemoDelayMs = 12000;
  window.msiActivityHintDelayMs = 8000;
  function T() { return TX[window.currentLang] || TX.en; }
  function seen() { try { return JSON.parse(localStorage.getItem('msiHowSeen') || '{}') || {}; } catch (e) { return {}; } }
  function markSeen(t) { try { var s = seen(); s[t] = 1; localStorage.setItem('msiHowSeen', JSON.stringify(s)); } catch (e) {} }
  function calmMotion() {
    return document.documentElement.classList.contains('msi-soft') ||
      (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function isActType(t) { return t === 'privacy-house' || t === 'stop-sign' || t === 'emotion-mirror' || t === 'balloon'; }
  function hostForBox(box) {
    return (box && (box.closest('#privacyHousePage, #stopSignPage, #emotionMirrorPage, #cbbPanel, #bbPanel') || box.parentNode)) || null;
  }

  function render(box, open, activeStep, staticIcon) {
    var x = T(), t = box.dataset.type, watched = !!seen()[t], isAct = isActType(t);
    var playLbl = watched ? ('\uD83D\uDD01 ' + x.replay) : ('\uD83D\uDC46 ' + x.show);
    var stepIdx = (typeof activeStep === 'number' && activeStep >= 0 && activeStep < x[t].length) ? activeStep : -1;
    if (stepIdx >= 0) box.dataset.activeStep = String(stepIdx);
    else delete box.dataset.activeStep;
    if (staticIcon) box.dataset.staticIcon = staticIcon;
    else delete box.dataset.staticIcon;
    if (!open) {
      box.className = 'howto howto-bar' + (isAct ? ' howto-activity' : '');
      box.innerHTML = '<div class="howto-head"><span>' +
        '<button type="button" class="howto-replay">' + playLbl + '</button>' +
        '<button type="button" class="howto-listen">\uD83D\uDD0A ' + x.listen + '</button>' +
        '<button type="button" class="howto-open" aria-expanded="false" aria-label="' + x.open + ' \u2013 ' + x.title + '">\u2753 ' + x.open + '</button>' +
        '</span></div>';
    } else {
      box.className = 'howto' + (isAct ? ' howto-activity' : '');
      box.innerHTML = '<div class="howto-head"><strong>\uD83C\uDFAE ' + x.title + '</strong><span>' +
        '<button type="button" class="howto-replay">' + playLbl + '</button>' +
        '<button type="button" class="howto-listen">\uD83D\uDD0A ' + x.listen + '</button>' +
        '<button type="button" class="howto-got" aria-expanded="true">' + x.got + '</button></span></div>' +
        '<ol class="howto-steps">' + x[t].map(function(s, i) {
          var cls = i === stepIdx ? ' class="howto-step-active" aria-current="step"' : '';
          var badge = (i === stepIdx && staticIcon) ? ' <span class="howto-static-cue" aria-hidden="true">' + staticIcon + '</span>' : '';
          return '<li' + cls + '>' + s + badge + '</li>';
        }).join('') + '</ol>';
    }
  }
  function cancelAuto() {
    clearTimeout(autoTimer);
    autoTimer = null;
    if (activeAuto) activeAuto.interacted = true;
  }
  function dialogBlocking(allowCalmHost) {
    var openDlgs = document.querySelectorAll('.modal-overlay.active, [data-msi-open]');
    for (var i = 0; i < openDlgs.length; i++) {
      var el = openDlgs[i];
      if (!el.getClientRects().length) continue;
      if (allowCalmHost && el.id === 'calmNow') continue;
      return true;
    }
    var wiz = document.getElementById('setupWizard'), rec = document.getElementById('recBar'),
        pop = document.getElementById('feedbackPopup'), cq = document.getElementById('consequenceModal');
    if (wiz && wiz.style.display !== 'none') return true;
    if (rec && rec.style.display === 'block') return true;
    if (pop && pop.style.display && pop.style.display !== 'none') return true;
    if (cq && cq.style.display && cq.style.display !== 'none') return true;
    var anyInline = [].some.call(document.querySelectorAll('body > div[id*="Modal"], main > div[id*="Modal"]'), function(m) { return m.style.display && m.style.display !== 'none'; });
    return anyInline;
  }
  function autoBlocked() {
    if (document.hidden || demo) return true;
    return dialogBlocking(false);
  }
  function scheduleAuto(page, t, delay) {
    clearTimeout(autoTimer);
    if (!page || seen()[t] || document.documentElement.classList.contains('msi-soft')) return;
    autoTimer = setTimeout(function tick() {
      if (!activeAuto || activeAuto.page !== page || activeAuto.interacted) return;
      if (!page.getClientRects().length || page.offsetParent === null) return;
      if (autoBlocked()) { autoTimer = setTimeout(tick, 1000); return; }
      var talking = ('speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending)) || (window.msiVoicePlaying && window.msiVoicePlaying());
      if (talking) { autoTimer = setTimeout(tick, 1000); return; }
      activeAuto.interacted = true;
      markSeen(t);
      refresh();
      window.liveDemo(page, t).catch(function() {});
    }, delay != null ? delay : window.msiAutoDemoDelayMs);
  }
  document.addEventListener('click', function(e) {
    var b = e.target.closest && e.target.closest('.howto button'); if (!b) return;
    var box = b.closest('.howto'), t = box.dataset.type, host = hostForBox(box);
    cancelAuto();
    if (b.classList.contains('howto-open')) {
      markSeen('open_' + t);
      render(box, true);
      var g = box.querySelector('.howto-got'); if (g) g.focus();
    } else if (b.classList.contains('howto-got')) {
      markSeen('open_' + t);
      if (isActType(t)) {
        dismissedAt[t] = Date.now();
        window.msiClearActivityHint(t);
      }
      render(box, false);
      var o = box.querySelector('.howto-open'); if (o) o.focus();
    } else if (b.classList.contains('howto-replay')) {
      if (isActType(t)) window.msiClearActivityHint(t);
      markSeen(t); refresh();
      window.liveDemo(host, t).catch(function() {});
    } else if (b.classList.contains('howto-listen') && window.speak) {
      (window.msiAutoSpeak || window.speak)(T()[t].join(' '));
    }
  });
  document.addEventListener('pointerdown', function(e) {
    if (!activeAuto || activeAuto.interacted) return;
    if (e.target && e.target.closest && activeAuto.page.contains(e.target) && !e.target.closest('.howto')) cancelAuto();
  }, true);
  function ensure(id) {
    var page = document.getElementById(id), t = TYPE[id];
    if (!page || !t) return null;
    if (page.querySelector(':scope > .howto')) return page;
    var box = document.createElement('div'); box.dataset.type = t;
    var first = page.firstElementChild;
    var h1 = page.querySelector('h1'), top = h1;
    while (top && top.parentNode !== page) top = top.parentNode;
    if (first && first.tagName === 'BUTTON') page.insertBefore(box, first.nextSibling);
    else if (top) page.insertBefore(box, top.nextSibling);
    else page.insertBefore(box, page.firstChild);
    render(box, false);
    return page;
  }
  var actWasVisible = {};
  function ensureAct(id) {
    var host = document.getElementById(id), t = ACT[id];
    if (!host || !t || !host.getClientRects().length) return null;
    var existing = host.querySelector('.howto[data-type="' + t + '"]');
    var entering = !actWasVisible[id];
    actWasVisible[id] = true;
    if (existing) {
      if (entering) {
        var firstRe = !seen()['open_' + t];
        if (firstRe) markSeen('open_' + t);
        render(existing, firstRe, -1, '');
      }
      return host;
    }
    var box = document.createElement('div'); box.dataset.type = t;
    if (id === 'privacyHousePage') {
      var phMain = host.querySelector('#phMain'), phCount = host.querySelector('#phCount');
      if (phMain && phCount) phMain.insertBefore(box, phCount);
      else host.insertBefore(box, host.firstChild);
    } else if (id === 'stopSignPage') {
      var ssMain = host.querySelector('#ssMain'), ssTitle = host.querySelector('#ssTitle');
      if (ssMain && ssTitle) ssMain.insertBefore(box, ssTitle.nextSibling);
      else host.insertBefore(box, host.firstChild);
    } else if (id === 'emotionMirrorPage') {
      var emMain = host.querySelector('#emMain'), emTitle = host.querySelector('#emTitle');
      if (emMain && emTitle) emMain.insertBefore(box, emTitle.nextSibling);
      else host.insertBefore(box, host.firstChild);
    } else {
      host.insertBefore(box, host.firstChild);
    }
    var firstVisit = !seen()['open_' + t];
    if (firstVisit) markSeen('open_' + t);
    render(box, firstVisit);
    return host;
  }
  function refresh() {
    var ae = document.activeElement, cls = ae && ae.closest && ae.closest('.howto') && ae.classList && ae.classList[0];
    document.querySelectorAll('.howto').forEach(function(b) {
      var step = b.dataset.activeStep !== undefined ? parseInt(b.dataset.activeStep, 10) : -1;
      var icon = b.dataset.staticIcon || '';
      render(b, !!b.querySelector('.howto-steps'), step, icon);
    });
    if (cls) { var nb = document.querySelector('.howto .' + cls); if (nb && nb !== document.activeElement) { try { nb.focus(); } catch (e) {} } }
  }
  var origShow = window.showPage;
  function scan() {
    var visibleId = null, visibleEl = null;
    Object.keys(TYPE).forEach(function(id) {
      var el = document.getElementById(id);
      if (el && el.getClientRects().length) {
        ensure(id);
        visibleId = id;
        visibleEl = el;
      }
    });
    Object.keys(ACT).forEach(function(id) {
      var el = document.getElementById(id);
      if (el && el.getClientRects().length) ensureAct(id);
      else delete actWasVisible[id];
    });
    if (visibleEl) {
      if (!activeAuto || activeAuto.page !== visibleEl) {
        activeAuto = { id: visibleId, page: visibleEl, type: TYPE[visibleId], interacted: false };
        scheduleAuto(visibleEl, TYPE[visibleId]);
      }
    } else if (activeAuto) {
      clearTimeout(autoTimer);
      autoTimer = null;
      activeAuto = null;
    }
  }
  window.msiGuideScan = scan;

  function activeActHost(activity) {
    var list = activity ? [activity] : ['balloon', 'privacy-house', 'stop-sign', 'emotion-mirror'];
    for (var i = 0; i < list.length; i++) {
      var act = list[i];
      var ids = Object.keys(ACT).filter(function(k) { return ACT[k] === act; });
      for (var j = 0; j < ids.length; j++) {
        var el = document.getElementById(ids[j]);
        if (el && el.getClientRects().length) {
          ensureAct(ids[j]);
          return { act: act, id: ids[j], host: el, box: el.querySelector('.howto[data-type="' + act + '"]') };
        }
      }
    }
    return null;
  }

  function palmSvgHtml() {
    return '<svg viewBox="0 0 64 64" width="44" height="44" aria-hidden="true" focusable="false">' +
      '<path d="M20 34V18a3 3 0 0 1 6 0v12h2V12a3 3 0 0 1 6 0v18h2V14a3 3 0 0 1 6 0v16h2V19a3 3 0 0 1 6 0v22c0 9-6 16-15 16s-15-6-15-15V34z" fill="#FFB74D" stroke="#6D4C41" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M20 36l-4-6a2.8 2.8 0 0 0-4.8 2.8L17 44" fill="#FFB74D" stroke="#6D4C41" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';
  }

  function clearVisualCues(scope) {
    var root = scope || document;
    root.querySelectorAll('.howto-cue-ring').forEach(function(el) { el.classList.remove('howto-cue-ring'); });
    root.querySelectorAll('.howto-float-hand, .howto-palm-cue, #emPartCue').forEach(function(el) { el.remove(); });
  }

  function addFloatHand(target) {
    if (!target || !target.parentNode || calmMotion()) return;
    var r = target.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var h = document.createElement('span');
    h.className = 'howto-float-hand';
    h.setAttribute('aria-hidden', 'true');
    h.textContent = '\uD83D\uDC46';
    h.style.left = Math.round(Math.min(window.innerWidth - 44, r.left + r.width * 0.56)) + 'px';
    h.style.top = Math.round(Math.min(window.innerHeight - 44, r.top + r.height * 0.42)) + 'px';
    document.body.appendChild(h);
  }

  function showStopPalmCue(host, captionText) {
    var calmMode = calmMotion();
    var boxWrap = host.querySelector('#ssBox'), cardWrap = host.querySelector('#ssSceneCard') || host.querySelector('#ssScene');
    var anchorAfter = (boxWrap && boxWrap.style.display !== 'none') ? boxWrap : cardWrap;
    if (!anchorAfter || !anchorAfter.parentNode) return;
    var cue = document.createElement('div');
    cue.id = 'ssPalmCue';
    cue.className = 'howto-palm-cue' + (calmMode ? ' is-still' : '');
    cue.setAttribute('role', 'status');
    cue.innerHTML =
      '<div class="howto-palm-vis" aria-hidden="true">' +
        palmSvgHtml() +
        '<svg class="howto-palm-ring" viewBox="0 0 64 64" width="56" height="56"><circle cx="32" cy="32" r="27" fill="none" stroke="rgba(46,125,50,.22)" stroke-width="5"/><circle class="howto-palm-arc" cx="32" cy="32" r="27" fill="none" stroke="var(--nu-hint, #b8521f)" stroke-width="5" stroke-linecap="round" stroke-dasharray="169.65" stroke-dashoffset="' + (calmMode ? '0' : '169.65') + '"/></svg>' +
      '</div>' +
      '<div class="howto-palm-cap">' + captionText + '</div>';
    anchorAfter.parentNode.insertBefore(cue, anchorAfter.nextSibling);
  }

  function showMirrorPartCue(host, captionText) {
    var tgt = host.querySelector('#emTarget');
    if (!tgt || !tgt.parentNode) return;
    tgt.classList.add('howto-cue-ring');
    var cue = document.createElement('div');
    cue.id = 'emPartCue';
    cue.className = 'howto-part-cue' + (calmMotion() ? ' is-still' : '');
    cue.setAttribute('aria-hidden', 'true');
    var emo = window.msiMirrorTarget ? window.msiMirrorTarget() : 'Happy';
    var msgEl = host.querySelector('#emMsg');
    var msgTxt = (msgEl && msgEl.textContent) ? msgEl.textContent : captionText;
    cue.innerHTML = window.msiFaceSvg ? window.msiFaceSvg(emo) : '';
    var span = document.createElement('span');
    span.textContent = msgTxt;
    cue.appendChild(span);
    tgt.parentNode.insertBefore(cue, tgt.nextSibling);
  }

  window.msiClearActivityHint = function(activity) {
    if (!activity) {
      clearVisualCues(document);
      document.querySelectorAll('.howto-activity').forEach(function(b) {
        if (b.dataset.activeStep !== undefined || b.dataset.staticIcon) {
          render(b, !!b.querySelector('.howto-steps'), -1, '');
        }
      });
      activeHintState = null;
      return;
    }
    var ids = Object.keys(ACT).filter(function(k) { return ACT[k] === activity; });
    ids.forEach(function(id) {
      var host = document.getElementById(id);
      if (!host) return;
      clearVisualCues(host);
      host.querySelectorAll('.howto-float-hand').forEach(function(el) { el.remove(); });
      var b = host.querySelector('.howto[data-type="' + activity + '"]');
      if (b && (b.dataset.activeStep !== undefined || b.dataset.staticIcon)) {
        render(b, !!b.querySelector('.howto-steps'), -1, '');
      }
    });
    document.querySelectorAll('.howto-float-hand').forEach(function(el) { el.remove(); });
    if (activeHintState && activeHintState.act === activity) activeHintState = null;
  };

  window.msiGuideHint = function(activity, stepIndex, opts) {
    var found = activeActHost(activity);
    if (!found || !found.box) return false;
    var act = found.act, host = found.host, box = found.box;
    var steps = T()[act] || [];
    var idx = Math.max(0, Math.min(steps.length - 1, typeof stepIndex === 'number' ? stepIndex : 0));
    clearVisualCues(document);
    var calmMode = calmMotion();
    var staticIcon = calmMode ? (act === 'stop-sign' ? '\u270B' : act === 'emotion-mirror' ? '\uD83D\uDE0A' : act === 'balloon' ? '\uD83D\uDC46\uD83C\uDF88' : '\uD83D\uDC46') : '';
    render(box, true, idx, staticIcon);
    activeHintState = { act: act, step: idx };

    if (act === 'privacy-house') {
      if (idx === 0) {
        var card = host.querySelector('#phCard');
        if (card) { card.classList.add('howto-cue-ring'); addFloatHand(card); }
      } else if (idx === 1) {
        var db = host.querySelector('#phDoor-bedroom'), dt = host.querySelector('#phDoor-bathroom');
        if (db) db.classList.add('howto-cue-ring');
        if (dt) dt.classList.add('howto-cue-ring');
        if (db || dt) addFloatHand(db || dt);
      } else {
        var rb = host.querySelector('#phRoom-bedroom'), rt = host.querySelector('#phRoom-bathroom');
        if (rb) rb.classList.add('howto-cue-ring');
        if (rt) rt.classList.add('howto-cue-ring');
        if (rb || rt) addFloatHand(rb || rt);
      }
    } else if (act === 'stop-sign') {
      if (idx === 0) {
        var ssBtn = host.querySelector('#ssStart');
        if (ssBtn && ssBtn.style.display !== 'none') { ssBtn.classList.add('howto-cue-ring'); addFloatHand(ssBtn); }
      } else {
        showStopPalmCue(host, steps[idx]);
      }
    } else if (act === 'emotion-mirror') {
      if (idx === 0) {
        var facesEl = host.querySelector('#emFaces'), f1 = host.querySelector('.em-face');
        if (facesEl) facesEl.classList.add('howto-cue-ring');
        if (f1) addFloatHand(f1);
      } else if (idx === 1) {
        var emBtn = host.querySelector('#emStart');
        if (emBtn && emBtn.style.display !== 'none') { emBtn.classList.add('howto-cue-ring'); addFloatHand(emBtn); }
      } else {
        showMirrorPartCue(host, steps[idx]);
      }
    } else if (act === 'balloon') {
      if (idx === 0) {
        var bs = host.querySelector('button[id$="Start"]');
        if (bs) { bs.classList.add('howto-cue-ring'); addFloatHand(bs); }
      } else {
        var bal = host.querySelector('.bb-balloon');
        if (bal) { bal.classList.add('howto-cue-ring'); addFloatHand(bal); }
      }
    }

    if (!(opts && opts.silent)) {
      var sp = window.msiAutoSpeak || window.speak;
      if (sp) { try { sp(steps[idx]); } catch (e) {} }
    }
    return true;
  };

  function checkActivityHesitation() {
    if (document.hidden || demo) return;
    var found = activeActHost();
    if (!found || !found.box) return;
    var act = found.act, host = found.host, box = found.box;
    var allowCalm = found.id === 'cbbPanel';
    if (dialogBlocking(allowCalm)) return;
    if (box.querySelector('.howto-steps')) return; // never show a hesitation hint while the guide is already open
    var talking = ('speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending)) || (window.msiVoicePlaying && window.msiVoicePlaying());
    if (talking) return;

    var now = Date.now(), since = 0, delay = window.msiAutoDemoDelayMs, step = 0;
    if (act === 'privacy-house') {
      since = window.msiPrivacyHouseLastActAt ? window.msiPrivacyHouseLastActAt() : 0;
      step = window.msiPrivacyHouseStep ? window.msiPrivacyHouseStep() : 0;
      delay = window.msiAutoDemoDelayMs;
    } else if (act === 'stop-sign') {
      step = window.msiStopSignStep ? window.msiStopSignStep() : -1;
      if (step < 0 || step >= 2) return;
      if (step === 1) {
        since = window.msiStopSignLastPalmAt ? window.msiStopSignLastPalmAt() : 0;
        if (!since && window.msiStopSignIdleSince) since = window.msiStopSignIdleSince(); // no palm yet: count from the camera start
        delay = window.msiActivityHintDelayMs;
      } else {
        since = window.msiStopSignIdleSince ? window.msiStopSignIdleSince() : 0;
        delay = window.msiAutoDemoDelayMs;
      }
    } else if (act === 'emotion-mirror') {
      step = window.msiMirrorStep ? window.msiMirrorStep() : -1;
      if (step < 0) return;
      since = window.msiMirrorLastProgressAt ? window.msiMirrorLastProgressAt() : 0;
      delay = step === 2 ? window.msiActivityHintDelayMs : window.msiAutoDemoDelayMs;
    } else if (act === 'balloon') {
      since = window.msiBalloonLastBlowAt ? window.msiBalloonLastBlowAt() : 0;
      delay = window.msiActivityHintDelayMs;
      step = 2;
    }
    if (!since) return;
    var effSince = Math.max(since, dismissedAt[act] || 0);
    if (now - effSince < delay) return;
    var key = act + '|' + host.id + '|' + step + '|' + effSince;
    if (hintedBaseline[act] === key) return;
    hintedBaseline[act] = key;
    window.msiGuideHint(act, step);
  }
  actHintTimer = setInterval(checkActivityHesitation, 500);

  window.showPage = function() {
    var r = origShow.apply(this, arguments);
    stopDemo();
    clearTimeout(autoTimer);
    autoTimer = null;
    activeAuto = null;
    tries = {};
    hintedBaseline = {};
    window.msiClearActivityHint();
    document.querySelectorAll('.tap-hintbox, .tap-wrong').forEach(function(z) { z.classList.remove('tap-hintbox', 'tap-wrong'); });
    scan();
    return r;
  };
  document.addEventListener('click', function() { setTimeout(scan, 80); }, true);   // some games open without showPage
  var origLang = window.updateLanguage;
  window.updateLanguage = function() {
    var r = origLang.apply(this, arguments);
    stopDemo();
    window.msiClearActivityHint();
    refresh();
    scan();
    if (window.msiUpdateSelfLock) msiUpdateSelfLock();
    if (window.msiFxPaint) msiFxPaint();
    return r;
  };

  // ---- live demo: a finger works the real game on the real screen ----
  var demo = null, FX = 25, FY = 6, opener = null;
  function calm() { return calmMotion(); }
  function restoreDemoSpot(d) {
    if (!d || !d.demoSpot) return;
    if (d.demoPrevOp === null || d.demoPrevOp === undefined) d.demoSpot.setAttribute('fill-opacity', '0');
    else d.demoSpot.setAttribute('fill-opacity', d.demoPrevOp);
    d.demoSpot = null;
  }
  function stopDemo() {
    var d = demo; if (!d) return; demo = null;
    d.anims.forEach(function(a) { try { a.cancel(); } catch (e) {} });
    d.timers.forEach(clearTimeout);
    restoreDemoSpot(d);
    if (d.ghost) d.ghost.remove();
    if (d.img) d.img.style.opacity = '';
    document.querySelectorAll('.ld-zone').forEach(function(z) { z.classList.remove('ld-zone'); });
    d.ov.remove();
    if (opener && opener.isConnected) { try { opener.focus(); } catch (e) {} }
    opener = null;
    if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) {}
  }
  function tf(x, y, s) { return 'translate(' + (x - FX) + 'px,' + (y - FY) + 'px) scale(' + s + ')'; }
  function centre(el) { var r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  function pick(root, sel, n, min) {
    return [].slice.call(root.querySelectorAll(sel)).filter(function(e) {
      var r = e.getBoundingClientRect(); return e.getClientRects().length && !e.closest('.howto') && r.width >= (min || 30) && r.height >= (min || 30);
    }).slice(0, n || 1);
  }
  function wait(d, ms) { return new Promise(function(res) { d.timers.push(setTimeout(res, ms)); }); }
  async function go(d, x, y, ms, carry) {
    if (calm()) ms = 1;
    x = Math.min(Math.max(x, 30), window.innerWidth - 30); y = Math.min(Math.max(y, 100), window.innerHeight - 30);
    var a = d.f.animate([{ transform: tf(d.x, d.y, 1) }, { transform: tf(x, y, 1) }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
    d.anims.push(a);
    if (carry) { var b = d.ghost.animate([{ transform: 'translate(' + (d.x - carry[0]) + 'px,' + (d.y - carry[1]) + 'px)' }, { transform: 'translate(' + (x - carry[0]) + 'px,' + (y - carry[1]) + 'px)' }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' }); d.anims.push(b); }
    d.x = x; d.y = y;
    try { await a.finished; } catch (e) {}
  }
  async function press(d) {
    if (calm()) return;
    var ring = document.createElement('span'); ring.className = 'ld-ring'; ring.style.left = d.x + 'px'; ring.style.top = d.y + 'px'; d.ov.appendChild(ring);
    d.anims.push(ring.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: .9 }, { transform: 'translate(-50%,-50%) scale(1.5)', opacity: 0 }], { duration: 700, easing: 'ease-out' }));
    var a = d.f.animate([{ transform: tf(d.x, d.y, 1) }, { transform: tf(d.x, d.y, .82) }, { transform: tf(d.x, d.y, 1) }], { duration: 320 });
    d.anims.push(a);
    try { await a.finished; } catch (e) {}
    d.timers.push(setTimeout(function() { ring.remove(); }, 800));
  }
  function speakWait(d, text) {
    d.cap.textContent = text;
    var sp = window.msiAutoSpeak || window.speak;
    if (!sp) return wait(d, 1600);
    return new Promise(function(res) {
      var settled = false;
      function finish() {
        if (settled) return;
        settled = true;
        clearTimeout(capTimer);
        clearTimeout(quietTimer);
        res();
      }
      var str = String(text || '');
      var maxCap = Math.min(12000, Math.max(2800, str.length * 140));
      var capTimer = setTimeout(finish, maxCap);
      d.timers.push(capTimer);
      var quietCap = Math.min(3500, Math.max(1800, str.length * 70));
      var quietTimer = setTimeout(function() {
        var speaking = ('speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending)) || (window.msiVoicePlaying && window.msiVoicePlaying());
        if (!speaking) finish();
      }, Math.max(350, quietCap));
      d.timers.push(quietTimer);
      try { sp(text, finish); } catch (e) { finish(); }
    });
  }

  async function tapDemoEl(d, el, stepText, alive) {
    if (!el || !el.getClientRects().length) return false;
    el.scrollIntoView({ block: 'nearest' }); await wait(d, 60); if (!alive()) return false;
    el.classList.add('ld-zone');
    var sp = speakWait(d, stepText);
    if (!calm()) {
      var c = centre(el);
      await go(d, c[0], c[1], 850); if (!alive()) { el.classList.remove('ld-zone'); return false; }
      await press(d); if (!alive()) { el.classList.remove('ld-zone'); return false; }
    }
    await wait(d, 400); if (!alive()) { el.classList.remove('ld-zone'); return false; }
    await sp; if (!alive()) { el.classList.remove('ld-zone'); return false; }
    el.classList.remove('ld-zone');
    return true;
  }

  window.liveDemo = async function(page, type) {
    stopDemo();
    cancelAuto();
    markSeen(type);
    refresh();
    opener = document.activeElement;
    var tx = T(), L = tx.ld, ov = document.createElement('div'), d = { ov: ov, anims: [], timers: [], x: window.innerWidth - 70, y: window.innerHeight - 70 };
    var calmMode = calm();
    ov.id = 'liveDemo'; ov.setAttribute('data-msi-open', '1');
    ov.innerHTML = '<div class="ld-bar"><div class="ld-cap" role="status"></div><button type="button" class="ld-stop">■ ' + tx.stop + '</button></div>' +
      (calmMode ? '' : '<span class="ld-f" aria-hidden="true">👆</span>');
    document.body.appendChild(ov);
    d.cap = ov.querySelector('.ld-cap'); d.f = ov.querySelector('.ld-f');
    if (d.f) d.f.style.transform = tf(d.x, d.y, 1);
    ov.addEventListener('click', stopDemo); ov.addEventListener('wheel', stopDemo, { passive: true }); ov.addEventListener('touchmove', stopDemo, { passive: true });
    ov.querySelector('.ld-stop').focus();
    demo = d;
    var alive = function() { return demo === d; };
    try {
      if (type === 'order') {
        var img = pick(page, 'img[data-correct][draggable="true"]', 9).filter(function(i) { return !i.closest('[data-slot]'); })[0];
        var zone = img && page.querySelector('[data-slot="' + img.getAttribute('data-correct') + '"]');
        if (!img || !zone) { await speakWait(d, L.done); return stopDemo(); }
        img.scrollIntoView({ block: 'center' }); await wait(d, 80); if (!alive()) return;
        var p = centre(img), z = centre(zone), r = img.getBoundingClientRect();
        // 1. drag
        var spDrag = speakWait(d, L.drag);
        if (!calmMode) {
          await go(d, p[0], p[1], 900); if (!alive()) return;
          await press(d); if (!alive()) return;
          var g = img.cloneNode(false); g.removeAttribute('id'); g.className = 'ld-ghost';
          g.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;';
          ov.insertBefore(g, d.f); d.ghost = g; d.img = img; img.style.opacity = '.3';
          await go(d, z[0], z[1], 1500, p); if (!alive()) return;
          zone.classList.add('ld-zone'); await wait(d, 700); if (!alive()) return;
          await spDrag; if (!alive()) return;
          zone.classList.remove('ld-zone'); g.remove(); d.ghost = null; img.style.opacity = '';
          // 2. tap, then tap
          var spTap = speakWait(d, L.tap);
          await go(d, p[0], p[1], 1000); if (!alive()) return;
          await press(d); if (!alive()) return;
          img.classList.add('ld-zone'); await wait(d, 500); if (!alive()) return;
          await go(d, z[0], z[1], 1000); if (!alive()) return;
          img.classList.remove('ld-zone'); await press(d); if (!alive()) return;
          zone.classList.add('ld-zone'); await wait(d, 600); if (!alive()) return;
          await spTap; if (!alive()) return;
          zone.classList.remove('ld-zone');
        } else {
          img.classList.add('ld-zone'); zone.classList.add('ld-zone');
          await spDrag; if (!alive()) return;
          await speakWait(d, L.tap); if (!alive()) return;
          img.classList.remove('ld-zone'); zone.classList.remove('ld-zone');
        }
      } else if (type === 'body') {
        var spot = page.querySelector('#practiceBodySvg circle[data-part="mouth"]') || page.querySelector('#practiceBodySvg circle[data-part]');
        var fallbackBody = spot || pick(page, 'img, svg', 1, 120)[0];
        if (!fallbackBody) return stopDemo();
        (spot ? (page.querySelector('#practiceImageContainer') || fallbackBody) : fallbackBody).scrollIntoView({ block: 'center' });
        await wait(d, 80); if (!alive()) return;
        var spBody = speakWait(d, L.body);
        var cBody = centre(fallbackBody);
        if (!spot) { var br = fallbackBody.getBoundingClientRect(); cBody = [br.left + br.width / 2, br.top + br.height * 0.30]; }
        if (!calmMode) { await go(d, cBody[0], cBody[1], 1100); if (!alive()) return; }
        if (spot) {
          d.demoSpot = spot;
          d.demoPrevOp = spot.getAttribute('fill-opacity');
          spot.setAttribute('fill-opacity', '0.55');
        }
        await press(d); if (!alive()) return;
        await wait(d, 650); if (!alive()) return;
        await spBody; if (!alive()) return;
        restoreDemoSpot(d);
      } else if (type === 'privacy-house') {
        var phSteps = tx['privacy-house'];
        var cardEl = page.querySelector('#phCard'), doorEl = page.querySelector('#phDoor-bedroom'), roomEl = page.querySelector('#phRoom-bedroom');
        if (!cardEl || !cardEl.getClientRects().length) { await speakWait(d, phSteps[0]); return stopDemo(); }
        if (!(await tapDemoEl(d, cardEl, phSteps[0], alive))) return;
        if (!(await tapDemoEl(d, doorEl, phSteps[1], alive))) return;
        if (!(await tapDemoEl(d, roomEl, phSteps[2], alive))) return;
      } else if (type === 'stop-sign') {
        var ssSteps = tx['stop-sign'];
        var ssStartBtn = page.querySelector('#ssStart');
        if (ssStartBtn && ssStartBtn.style.display !== 'none' && ssStartBtn.getClientRects().length) {
          if (!(await tapDemoEl(d, ssStartBtn, ssSteps[0], alive))) return;
        }
        var card = document.createElement('div');
        card.className = 'ld-palm-demo' + (calmMode ? ' is-still' : '');
        card.innerHTML =
          '<div class="howto-palm-vis" aria-hidden="true">' +
            palmSvgHtml() +
            '<svg class="howto-palm-ring" viewBox="0 0 64 64" width="64" height="64"><circle cx="32" cy="32" r="27" fill="none" stroke="rgba(46,125,50,.22)" stroke-width="5"/><circle class="howto-palm-arc" cx="32" cy="32" r="27" fill="none" stroke="var(--nu-hint, #b8521f)" stroke-width="5" stroke-linecap="round" stroke-dasharray="169.65" stroke-dashoffset="' + (calmMode ? '0' : '169.65') + '"/></svg>' +
          '</div>' +
          '<div class="ld-palm-txt">' + ssSteps[1] + '</div>';
        ov.appendChild(card);
        await speakWait(d, ssSteps[1]); if (!alive()) return;
        await wait(d, calmMode ? 500 : 1000); if (!alive()) return;
        card.remove();
        await speakWait(d, ssSteps[2]); if (!alive()) return;
      } else if (type === 'emotion-mirror') {
        var emSteps = tx['emotion-mirror'];
        var emFace = page.querySelector('.em-face'), emStart = page.querySelector('#emStart'), emTgt = page.querySelector('#emTarget');
        if (emFace && emFace.getClientRects().length) {
          if (!(await tapDemoEl(d, emFace, emSteps[0], alive))) return;
        }
        if (emStart && emStart.style.display !== 'none' && emStart.getClientRects().length) {
          if (!(await tapDemoEl(d, emStart, emSteps[1], alive))) return;
        }
        if (emTgt && emTgt.getClientRects().length) {
          if (!(await tapDemoEl(d, emTgt, emSteps[2], alive))) return;
        } else {
          await speakWait(d, emSteps[2]); if (!alive()) return;
        }
      } else if (type === 'balloon') {
        var bbSteps = tx.balloon;
        var bbStart = page.querySelector('button[id$="Start"]'), bbBall = page.querySelector('.bb-balloon');
        if (bbStart && bbStart.getClientRects().length) {
          if (!(await tapDemoEl(d, bbStart, bbSteps[0], alive))) return;
        }
        await speakWait(d, bbSteps[1]); if (!alive()) return;
        if (bbBall && bbBall.getClientRects().length) {
          if (!(await tapDemoEl(d, bbBall, bbSteps[2], alive))) return;
        }
      } else {
        var SEL = { pick2: '.situation-card', social: '[onclick*="electSocialScenario"]', faces: 'img', light: '[onclick^="selectAnswer"]', circle: '#rpChips [data-ring]' };
        var targets = pick(page, SEL[type], (type === 'faces' || type === 'pick2' || type === 'social') ? 2 : 1, type === 'faces' ? 50 : 30);
        if (!targets.length) return stopDemo();
        targets[0].scrollIntoView({ block: 'center' }); await wait(d, 80); if (!alive()) return;
        var spMain = speakWait(d, L[type]);
        if (!calmMode) {
          for (var i = 0; i < targets.length; i++) {
            var c = centre(targets[i]);
            await go(d, c[0], c[1], 1100); if (!alive()) return;
            await press(d); if (!alive()) return;
            await wait(d, 500); if (!alive()) return;
          }
        } else {
          targets.forEach(function(tg) { tg.classList.add('ld-zone'); });
        }
        await spMain; if (!alive()) return;
        targets.forEach(function(tg) { tg.classList.remove('ld-zone'); });
      }
      await speakWait(d, L.tryit);
    } finally { if (alive()) stopDemo(); }
  };
  window.addEventListener('keydown', function(e) { if (e.key === 'Escape' && demo) { e.stopImmediatePropagation(); e.preventDefault(); stopDemo(); } }, true);

  // ---- wrong box: a visible cue, not only a sound ----
  var timer = null;
  window.msiWrongBox = function(zone, pic) {
    var page = zone.closest('body > div[id], main > div[id]'); if (!page || zone.classList.contains('filled')) return;
    document.querySelectorAll('.tap-wrong').forEach(function(z) { z.classList.remove('tap-wrong'); });
    zone.classList.add('tap-wrong');
    var hint = page.querySelector('.tap-hint');
    if (hint) { hint.textContent = '💡 ' + T().wrong; hint.classList.add('tap-hint-wrong'); }
    clearTimeout(timer);
    timer = setTimeout(function() {
      zone.classList.remove('tap-wrong');
      if (hint) {
        hint.classList.remove('tap-hint-wrong');
        var h = { en: 'Tap a picture, then tap its box.', my: 'Tekan gambar, kemudian tekan kotaknya.', zh: '先点图片，再点它的格子。' };
        var txt = h[window.currentLang] || h.en;
        if (window.msiSetCompassHint) window.msiSetCompassHint(hint, txt, 22);
        else hint.textContent = txt;
      }
    }, 2600);
    var key = page.id + '|' + (pic ? pic.getAttribute('data-correct') : '');
    tries[key] = (tries[key] || 0) + 1;
    if (tries[key] >= 2 && pic) {           // two misses: show where it goes
      var right = page.querySelector('[data-slot="' + pic.getAttribute('data-correct') + '"]');
      if (right) right.classList.add('tap-hintbox');
    }
  };
  document.addEventListener('drop', function() {
    setTimeout(function() { document.querySelectorAll('.tap-hintbox.filled').forEach(function(z) { z.classList.remove('tap-hintbox'); }); }, 0);
  }, false);
})();
// ===== Two-card questions: the right answer is not always on the same side =====
(function() {
    var os = window.showPage;
    function shuffle() {
        var seen = [];
        [].forEach.call(document.querySelectorAll('.situation-card'), function(c) {
            var g = c.parentNode; if (seen.indexOf(g) !== -1) return; seen.push(g);
            var cards = g.querySelectorAll(':scope > .situation-card');
            if (cards.length !== 2) return;
            cards[0].style.order = ''; cards[1].style.order = '';
            if (Math.random() < 0.5) g.appendChild(cards[0]);
        });
    }
    window.showPage = function() { var r = os.apply(this, arguments); shuffle(); return r; };
    shuffle();
})();
// ===== 5-4-3-2-1 grounding: tap a circle for each thing you find; the next sense is highlighted =====
(function() {
    var gp = document.getElementById('groundingPage'); if (!gp) return;
    var W = {
        en: { tap: 'Tap a circle each time you find one. Go one sense at a time.', done: 'Done!', all: 'Well done! You are here, now.' },
        my: { tap: 'Ketik satu bulatan setiap kali anda menjumpainya. Satu deria pada satu masa.', done: 'Siap!', all: 'Bagus! Anda berada di sini, sekarang.' },
        zh: { tap: '每找到一个，就点一个圆点。一次只做一种感官。', done: '完成！', all: '做得好！你就在这里，在当下。' }
    };
    function w() { return W[window.currentLang] || W.en; }
    var COUNTS = [5, 4, 3, 2, 1], cards = [], hint, allMsg;
    function cardOf(k) { var t = document.getElementById('groundStep' + (k + 1) + 'Title'); return t && t.parentNode.parentNode; }
    function spoken(txt) { try { if (window.speak) speak(txt); } catch (e) {} }
    function refresh() {
        var cur = -1;
        cards.forEach(function(c, k) {
            var row = c.row, n = COUNTS[k], got = row.querySelectorAll('button[aria-pressed="true"]').length, done = got === n;
            row.querySelector('.gd-msg').textContent = done ? w().done : got + ' / ' + n;
            c.el.style.outline = ''; c.el.style.opacity = '';
            if (!done && cur < 0) cur = k;
        });
        cards.forEach(function(c, k) {
            if (cur === -1) { c.el.style.opacity = ''; return; }
            if (k === cur) { c.el.style.outline = '4px solid #1565C0'; c.el.style.outlineOffset = '2px'; }
            else if (k > cur) c.el.style.opacity = '0.6';
        });
        allMsg.textContent = cur === -1 ? w().all : '';
        hint.textContent = w().tap;
    }
    function build() {
        COUNTS.forEach(function(n, k) {
            var el = cardOf(k); if (!el) return;
            var row = document.createElement('div');
            row.style.cssText = 'display:flex;gap:10px;margin-top:10px;flex-wrap:wrap;align-items:center;';
            for (var j = 0; j < n; j++) {
                var b = document.createElement('button');
                b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', (j + 1) + ' / ' + n);
                b.style.cssText = 'width:44px;height:44px;border-radius:50%;border:3px solid #1565C0;background:white;cursor:pointer;font-size:20px;font-weight:800;color:white;';
                b.onclick = function() {
                    var on = this.getAttribute('aria-pressed') !== 'true';
                    this.setAttribute('aria-pressed', on ? 'true' : 'false'); this.textContent = on ? '✓' : '';
                    this.style.background = on ? '#276a2b' : 'white'; this.style.borderColor = on ? '#276a2b' : '#1565C0';
                    var before = cards.map(function(c) { return c.row.querySelectorAll('button[aria-pressed="true"]').length; });
                    refresh();
                    var allOn = cards.every(function(c, i) { return before[i] === COUNTS[i]; });
                    if (allOn) spoken(w().all);
                };
                row.appendChild(b);
            }
            var m = document.createElement('span'); m.className = 'gd-msg'; m.setAttribute('role', 'status'); m.style.cssText = 'font-weight:700;color:#276a2b;';
            row.appendChild(m); el.querySelector('div').appendChild(row);
            cards.push({ el: el, row: row });
        });
        var sub = document.getElementById('groundingSubtitle');
        hint = document.createElement('p'); hint.style.cssText = 'text-align:center;font-weight:700;color:#0D47A1;margin:-10px auto 16px;max-width:520px;';
        if (sub) sub.parentNode.insertBefore(hint, sub.nextSibling);
        allMsg = document.createElement('p'); allMsg.setAttribute('role', 'status'); allMsg.style.cssText = 'text-align:center;font-weight:800;font-size:20px;color:#276a2b;margin:6px 0 0;';
        var wrap = cards[cards.length - 1] && cards[cards.length - 1].el.parentNode; if (wrap) wrap.appendChild(allMsg);
        refresh();
    }
    build();
    function reset() { cards.forEach(function(c) { [].forEach.call(c.row.querySelectorAll('button'), function(b) { b.setAttribute('aria-pressed', 'false'); b.textContent = ''; b.style.background = 'white'; b.style.borderColor = '#1565C0'; }); }); refresh(); }
    var os = window.showPage;
    window.showPage = function(pg) { var r = os.apply(this, arguments); if (pg === 'grounding' || pg === 'groundingPage') reset(); return r; };
    var ol = window.updateLanguage;
    window.updateLanguage = function() { var r = ol.apply(this, arguments); refresh(); return r; };
})();
// ===== Breathing tool: words + count under the flower; the flower moves even in Focus Mode =====
(function() {
    var W = {
        en: { inh: 'Breathe in', exh: 'Breathe out', idle: 'Press Start, then follow the flower' },
        my: { inh: 'Tarik nafas', exh: 'Hembus nafas', idle: 'Tekan Mula, kemudian ikut bunga' },
        zh: { inh: '吸气', exh: '呼气', idle: '按“开始”，然后跟着花朵呼吸' }
    };
    function w() { return W[window.currentLang] || W.en; }
    function calm() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }
    var flower = document.getElementById('breathingFlower'); if (!flower) return;
    var cue = document.createElement('div');
    cue.id = 'breathCue'; cue.setAttribute('role', 'status');
    cue.style.cssText = 'text-align:center;margin:-6px 0 18px;font-weight:800;font-size:26px;color:#276a2b;min-height:76px;';
    flower.parentNode.parentNode.insertBefore(cue, flower.parentNode.nextSibling);
    var anim = null, tick = null, run = 0, timer = null;
    function idle() { cue.innerHTML = '<span style="font-size:16px;font-weight:600;color:#33691E;">' + w().idle + '</span>'; }
    function stopAll() {
        run++; clearInterval(tick); clearTimeout(timer);
        if (anim) { try { anim.cancel(); } catch (e) {} anim = null; }
        flower.style.transform = 'scale(1)'; idle();
        var b = document.getElementById('startStopBtn'), bt = document.getElementById('startStopText'), tr = window.translations && translations[window.currentLang] || {};
        if (bt) bt.textContent = tr.startBtn || 'Start';
        if (b) b.style.background = 'linear-gradient(145deg, #7E57C2, #5E35B1)';
    }
    window.startBreathingCycle = function() {
        var id = ++run, phases = [{ k: 'inh', ms: 4000, to: 1.8 }, { k: 'exh', ms: 6000, to: 1 }], i = 0, from = 1;
        (function next() {
            if (id !== run || !window.breathingActive) return;
            var p = phases[i], left = p.ms / 1000, t = w();
            cue.innerHTML = '<div>' + t[p.k] + '</div><div style="font-size:40px;line-height:1.1" id="breathNum" aria-hidden="true">' + left + '</div>';
            if (window.speak) { try { speak(t[p.k]); } catch (e) {} }
            if (anim) anim.cancel();
            anim = flower.animate([{ transform: 'scale(' + from + ')' }, { transform: 'scale(' + p.to + ')' }], { duration: calm() ? 1 : p.ms, easing: 'ease-in-out', fill: 'forwards' });
            from = p.to;
            clearInterval(tick);
            tick = setInterval(function() { left--; var n = document.getElementById('breathNum'); if (n && left > 0) n.textContent = left; }, 1000);
            timer = setTimeout(function() { i = (i + 1) % phases.length; next(); }, p.ms);
        })();
    };
    window.stopBreathingCycle = stopAll;
    idle();
    var ou = window.updateDeepBreathingPage;
    window.updateDeepBreathingPage = function() { var r = ou && ou.apply(this, arguments); stopAll(); var b = document.getElementById('startStopBtn'); if (b) b.style.background = 'linear-gradient(145deg, #7E57C2, #5E35B1)'; return r; };
    var os = window.showPage;
    window.showPage = function(pg) { var r = os.apply(this, arguments); if (pg !== 'deepBreathing' && window.breathingActive) { window.breathingActive = false; stopAll(); } return r; };
    var ol = window.updateLanguage;
    window.updateLanguage = function() { var r = ol.apply(this, arguments); if (!window.breathingActive) idle(); return r; };
})();
// ===== Parent Portal: change who uses the app, and a "forgot password" way out =====
(function() {
    var X = {
        en: { roleT: 'Who is using this app?', roleD: 'Change this if the person using the app changes. A password is needed for Parent, Guardian and Teacher.', roles: { parent: 'Parent', guardian: 'Guardian', teacher: 'Teacher', user: 'Myself' },
              forgot: 'Forgot password?', warn: 'This erases the password AND all progress, settings, photos and recordings on this device, then starts setup again. Type RESET to continue.', go: 'Erase and start over', bad: 'Please type RESET exactly.' },
        my: { roleT: 'Siapa yang menggunakan aplikasi ini?', roleD: 'Tukar jika orang yang menggunakan aplikasi berubah. Kata laluan diperlukan untuk Ibu bapa, Penjaga dan Guru.', roles: { parent: 'Ibu bapa', guardian: 'Penjaga', teacher: 'Guru', user: 'Saya sendiri' },
              forgot: 'Lupa kata laluan?', warn: 'Ini memadam kata laluan DAN semua kemajuan, tetapan, foto dan rakaman pada peranti ini, kemudian memulakan persediaan semula. Taip RESET untuk meneruskan.', go: 'Padam dan mula semula', bad: 'Sila taip RESET dengan tepat.' },
        zh: { roleT: '谁在使用这个应用？', roleD: '使用者改变时可以在这里更改。家长、监护人和老师需要设置密码。', roles: { parent: '家长', guardian: '监护人', teacher: '老师', user: '我自己' },
              forgot: '忘记密码？', warn: '这会清除密码以及这台设备上的所有进度、设置、照片和录音，然后重新开始设置。请输入 RESET 继续。', go: '清除并重新开始', bad: '请准确输入 RESET。' }
    };
    function t() { return X[window.currentLang] || X.en; }

    // ---- who is using the app ----
    function renderRole() {
        var portal = document.getElementById('parentPortal'); if (!portal || !window.msiProfile) return;
        var pr = msiProfile() || {}, cur = pr.role || 'parent', el = document.getElementById('roleSwitch'), x = t();
        if (!el) {
            el = document.createElement('div'); el.id = 'roleSwitch'; el.className = 'pr-card';
            var colRight = document.getElementById('portalColRight'), anchor = portal.querySelector('label[for="focusToggle"]');
            if (colRight) colRight.appendChild(el);
            else if (anchor) anchor.parentNode.insertBefore(el, anchor);
            else portal.appendChild(el);
        }
        var opts = ['parent', 'guardian', 'teacher', 'user'].map(function(r) { return '<option value="' + r + '"' + (r === cur ? ' selected' : '') + '>' + x.roles[r] + '</option>'; }).join('');
        el.innerHTML = '<h2 class="pr-h2">🙋 ' + x.roleT + '</h2><p style="margin:6px 0 12px;">' + x.roleD + '</p><select id="roleSelect" aria-label="' + x.roleT + '" style="width:100%;box-sizing:border-box;padding:10px 14px;border:1.5px solid var(--nu-line2);border-radius:12px;font-size:15px;background:var(--nu-surface);color:var(--nu-ink);">' + opts + '</select>';
        document.getElementById('roleSelect').onchange = function() {
            var sel = this, next = sel.value, prev = cur;
            var apply = function() { msiEditProfile('role', next); if (next === 'user' && !msiPwHas()) msiEditProfile('setupDone', true); if (window.msiUpdateSelfLock) msiUpdateSelfLock(); showPage('parentPortal'); };
            if (next !== 'user' && !msiPwHas()) { sel.value = prev; msiOpenSetPassword(apply); }
            else apply();
        };
    }

    // ---- forgot password ----
    function addForgot() {
        var m = document.getElementById('enterPasswordModal'); if (!m || document.getElementById('forgotPw')) return;
        var x = t(), box = document.createElement('div'); box.id = 'forgotPw'; box.style.cssText = 'margin-top:14px;text-align:center;';
        box.innerHTML = '<button type="button" id="forgotBtn" style="background:none;border:none;color:#1565C0;text-decoration:underline;font-size:14px;cursor:pointer;padding:8px;"></button>' +
            '<div id="forgotPanel" style="display:none;margin-top:8px;text-align:left;"><p id="forgotWarn" style="font-size:14px;line-height:1.5;margin:0 0 8px;"></p>' +
            '<input type="text" id="forgotType" autocomplete="off" style="width:100%;box-sizing:border-box;padding:10px;border:2px solid #CFD8DC;border-radius:10px;font-size:16px;" aria-label="RESET">' +
            '<p id="forgotErr" class="error-msg" style="margin:6px 0;"></p><button type="button" id="forgotGo" style="margin-top:4px;background:#C62828;"></button></div>';
        m.querySelector('.modal').appendChild(box);
        document.getElementById('forgotBtn').onclick = function() { var p = document.getElementById('forgotPanel'); p.style.display = p.style.display === 'none' ? 'block' : 'none'; };
        document.getElementById('forgotGo').onclick = function() {
            if (document.getElementById('forgotType').value.trim() !== 'RESET') { var e = document.getElementById('forgotErr'); e.textContent = t().bad; e.style.display = 'block'; return; }
            try { localStorage.clear(); } catch (e) {}
            try { indexedDB.deleteDatabase('msiPhotos'); indexedDB.deleteDatabase('msiVoice'); } catch (e) {}
            setTimeout(function() { location.reload(); }, 400);
        };
        paintForgot();
    }
    function paintForgot() {
        var x = t(), a = document.getElementById('forgotBtn'); if (!a) return;
        a.textContent = x.forgot; document.getElementById('forgotWarn').textContent = x.warn; document.getElementById('forgotGo').textContent = x.go;
    }
    addForgot();

    var os = window.showPage;
    window.showPage = function(pg) { var r = os.apply(this, arguments); if (pg === 'parentPortal') renderRole(); return r; };
    var ol = window.updateLanguage;
    window.updateLanguage = function() { var r = ol.apply(this, arguments); paintForgot(); if (document.getElementById('roleSwitch')) renderRole(); return r; };
})();
// ===== Social scenario pages: neutral A/B headers, and the right answer is not always on the left =====
(function() {
    var os = window.showPage;
    function shuffle() {
        [].forEach.call(document.querySelectorAll('[id^="socialScenario"][id$="Options"]'), function(box) {
            var row = box.firstElementChild; if (!row) return;
            var cards = [].filter.call(row.children, function(c) { return /Option[AB]$/.test(c.id); });
            if (cards.length !== 2) return;
            cards.forEach(function(c) { c.style.order = ''; });
            if (Math.random() < 0.5) row.appendChild(cards[0]);
            var ordered = [].filter.call(row.children, function(c) { return /Option[AB]$/.test(c.id); });
            ordered.forEach(function(c, i) {
                var head = c.firstElementChild; if (head) head.textContent = i === 0 ? 'A' : 'B';   // the letter names the position, the click still knows the card
            });
        });
    }
    window.showPage = function() { var r = os.apply(this, arguments); shuffle(); return r; };
    shuffle();
})();
