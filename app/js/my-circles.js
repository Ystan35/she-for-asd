(function() {
    var page = document.getElementById('relationshipCategorisationPage');
    var oldList = page.querySelector('div[style*="max-width: 500px"]');
    var oldNext = page.querySelector('button[onclick="goToNextRelationship()"]');
    if (!oldList || !oldNext) return;
    oldList.style.display = 'none'; oldNext.style.display = 'none';

    var IMG = ['5.1 family.jpg', '5.1 friend.jpg', '5.1 classmate.jpg', '5.1 teacher.jpg', '5.1 deliveryman.jpg'];
    var ICON = ['🤗', '✋', '👋', '🤝', '🚫'];
    var COL = [{ f: '#F8BBD0', s: '#AD1457' }, { f: '#B2DFDB', s: '#00695C' }, { f: '#FFE0B2', s: '#a43a00' }, { f: '#D1C4E9', s: '#4527A0' }, { f: '#E0E0E0', s: '#424242' }];
    var TXT = {
        en: { me: 'Me', next: 'Next', back: 'Back', practice: 'Practice',
              who: ['They live with you or are your family: Mom, Dad, grandparents, brothers and sisters.', 'You play with them and you like them.', 'You see them at school.', 'Teachers, doctors and coaches help you. It is their job.', 'People you do not know, like a delivery rider or a taxi driver.'],
              touch: ['You can hug them.', 'A high five is OK. Ask before a hug.', 'Wave or say hi.', 'A handshake. A doctor checks you only with Mom or Dad there.', 'No touch. Keep a safe distance.'] },
        my: { me: 'Saya', next: 'Seterusnya', back: 'Kembali', practice: 'Latihan',
              who: ['Mereka tinggal bersama anda atau keluarga anda: Emak, Ayah, datuk, nenek, adik-beradik.', 'Anda bermain dengan mereka dan anda suka mereka.', 'Anda berjumpa mereka di sekolah.', 'Guru, doktor dan jurulatih membantu anda. Itu kerja mereka.', 'Orang yang anda tidak kenal, seperti penghantar makanan atau pemandu teksi.'],
              touch: ['Anda boleh memeluk mereka.', 'High five OK. Tanya dulu sebelum memeluk.', 'Lambai atau kata hai.', 'Berjabat tangan. Doktor memeriksa anda hanya dengan Emak atau Ayah ada bersama.', 'Jangan sentuh. Jaga jarak selamat.'] },
        zh: { me: '我', next: '下一步', back: '上一步', practice: '练习',
              who: ['和你住在一起或是你的家人：妈妈、爸爸、爷爷奶奶、兄弟姐妹。', '你和他们一起玩，你喜欢他们。', '你在学校见到他们。', '老师、医生和教练帮助你，这是他们的工作。', '你不认识的人，比如送餐员或出租车司机。'],
              touch: ['可以拥抱他们。', '可以击掌。拥抱前先问一问。', '挥挥手或打招呼。', '可以握手。医生检查时，要有爸爸妈妈在场。', '不要触碰，保持安全距离。'] }
    };
    function X() { return TXT[currentLang] || TXT.en; }
    function name(i) { return translations[currentLang]['relationshipTitle' + (i + 1)] || ''; }

    var box = document.createElement('div');
    box.id = 'relCircles';
    box.style.cssText = 'max-width: 460px; margin: 0 auto;';
    box.innerHTML =
        '<div style="position: relative; width: 100%; max-width: 270px; margin: 0 auto;">' +
            '<svg id="rcSvg" viewBox="0 0 300 300" style="display: block; width: 100%;" role="img"></svg>' +
            '<img id="rcMe" src="5.1 me.jpg" alt="" style="position: absolute; left: 50%; top: 50%; width: 19%; aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%; object-fit: cover; border: 3px solid #F9A825; background: white; pointer-events: none;">' +
        '</div>' +
        '<div id="rcCard" style="background: white; border-radius: 18px; padding: 16px; margin-top: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); display: flex; gap: 14px; align-items: center;">' +
            '<img id="rcImg" alt="" style="width: 96px; height: 96px; border-radius: 50%; object-fit: cover; flex: none; border: 4px solid #ccc;">' +
            '<div style="flex: 1; min-width: 0;">' +
                '<div style="display: flex; align-items: center; gap: 8px;"><h2 id="rcName" style="margin: 0; font-size: 22px;"></h2>' +
                '<button id="rcListen" type="button" aria-label="Listen" style="background: none; border: none; font-size: 24px; cursor: pointer; margin-left: auto;">🔊</button></div>' +
                '<p id="rcWho" style="margin: 6px 0; font-size: 15px; line-height: 1.5; color: #444;"></p>' +
                '<p id="rcTouch" style="margin: 0; font-size: 16px; font-weight: 700;"></p>' +
            '</div>' +
        '</div>' +
        '<div class="rc-nav" style="display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 14px;">' +
            '<button id="rcPrev" type="button" style="padding: 12px 20px; border: none; border-radius: 24px; background: white; font-size: 16px; font-weight: 600; cursor: pointer;"></button>' +
            '<div id="rcCount" style="font-weight: 700; color: #3F51B5;"></div>' +
            '<button id="rcNext" type="button" style="padding: 12px 24px; border: none; border-radius: 24px; background: #3F51B5; color: white; font-size: 16px; font-weight: 600; cursor: pointer;"></button>' +
        '</div>';
    oldList.parentNode.insertBefore(box, oldList);

    var step = 0; // 0..4 = Family..Strangers
    var R = [26, 52, 78, 104, 130, 148]; // Me, then the outer edge of each ring
    function draw() {
        var h = '';
        for (var i = 4; i >= 0; i--) {
            if (i > step) { // rings still to come: a faint dashed outline, so the whole shape is visible from the start
                h += '<circle cx="150" cy="150" r="' + R[i + 1] + '" fill="none" stroke="#9FA8DA" stroke-width="1.5" stroke-dasharray="5 5"/>';
                continue;
            }
            var on = i === step;
            h += '<circle cx="150" cy="150" r="' + R[i + 1] + '" fill="' + COL[i].f + '" stroke="' + COL[i].s + '" stroke-width="' + (on ? 3 : 1) + '" opacity="' + (on ? 1 : 0.55) + '" data-ring="' + i + '" role="button" tabindex="0" aria-label="' + name(i) + '" style="cursor: pointer;"/>';
        }
        h += '<circle cx="150" cy="150" r="' + R[0] + '" fill="#FFF59D" stroke="#F9A825" stroke-width="2"/>' +
             '<text x="150" y="' + (150 + R[0] + 10) + '" text-anchor="middle" dominant-baseline="central" font-size="12" font-weight="700" fill="#5D4037">' + X().me + '</text>';
        for (var j = 0; j <= step; j++) {
            var y = 150 - (R[j] + R[j + 1]) / 2;
            h += '<text x="150" y="' + y + '" text-anchor="middle" dominant-baseline="central" font-size="' + (j === step ? 13 : 11) + '" font-weight="700" fill="' + COL[j].s + '" style="pointer-events: none;">' + name(j) + '</text>';
        }
        var svg = document.getElementById('rcSvg');
        svg.innerHTML = h;
        svg.setAttribute('aria-label', name(step));
        svg.querySelectorAll('[data-ring]').forEach(function(c) {
            c.onclick = function() { show(+c.getAttribute('data-ring'), true); };
            c.onkeydown = function(e) {
                if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
                    e.preventDefault();
                    show(+c.getAttribute('data-ring'), true);
                }
            };
        });
    }
    function line(i) { return name(i) + '. ' + X().who[i] + ' ' + X().touch[i]; }
    function show(i, speakIt) {
        step = i;
        var x = X();
        draw();
        var img = document.getElementById('rcImg');
        img.src = IMG[i]; // the family-photos observer swaps in the girl version or a parent photo
        img.style.borderColor = COL[i].s;
        document.getElementById('rcName').textContent = name(i);
        document.getElementById('rcName').style.color = COL[i].s;
        document.getElementById('rcWho').textContent = x.who[i];
        document.getElementById('rcTouch').textContent = ICON[i] + ' ' + x.touch[i];
        document.getElementById('rcTouch').style.color = COL[i].s;
        document.getElementById('rcCount').textContent = (i + 1) + ' / 5';
        var prev = document.getElementById('rcPrev'), next = document.getElementById('rcNext');
        prev.textContent = '← ' + x.back;
        prev.style.visibility = i === 0 ? 'hidden' : 'visible';
        next.textContent = (i === 4 ? x.practice : x.next) + ' →';
        if (speakIt) speak(line(i));
    }
    document.getElementById('rcPrev').onclick = function() { if (step > 0) show(step - 1, true); };
    document.getElementById('rcNext').onclick = function() { if (step < 4) show(step + 1, true); else goToNextRelationship(); };
    document.getElementById('rcListen').onclick = function() { speak(line(step)); };

    var origUpd = window.updateRelationshipCategorisationPage;
    window.updateRelationshipCategorisationPage = function() {
        var r = origUpd.apply(this, arguments);
        show(step, false);
        return r;
    };
    var origShow = window.showPage;
    window.showPage = function(pageId) {
        var fresh = pageId === 'relationshipCategorisation' && currentPage !== 'relationshipCategorisation';
        var r = origShow.apply(this, arguments);
        if (fresh) { step = 0; show(0, false); setTimeout(function() { (window.msiAutoSpeak || speak)(document.getElementById('relationshipCategorisationSubtitle').textContent + ' ' + line(0)); }, 500); }
        return r;
    };
    show(0, false);
})();

(function() {
    var sp = window.showPage;
    window.showPage = function() {
        var b = document.getElementById('msiBadge');
        if (b && Date.now() - (+b.dataset.t || 0) > 400) b.remove();
        var fp = document.getElementById('feedbackPopup'); if (fp) fp.style.display = 'none';   // answer pop-ups must not follow the child to another page
        return sp.apply(this, arguments);
    };
})();

updateLanguage((window.msiProfile && msiProfile() && msiProfile().lang) || 'en');
