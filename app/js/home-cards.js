// Home topic cards (laptop layout). They mirror the Contents cards and click through to them.
(function() {
    var TXT = { en: 'Choose a topic', my: 'Pilih topik', zh: '选择一个主题' };
    function src(n) { return document.querySelector('#contents .menu-card[data-module="' + n + '"]'); }
    function sync() {
        var lang = (typeof currentLang !== 'undefined' && currentLang) || 'en';
        var h = document.getElementById('homeTopicsTitle');
        if (h) h.textContent = TXT[lang] || TXT.en;
        document.querySelectorAll('#homeTopics .ht-card').forEach(function(b) {
            var c = src(b.dataset.module);
            if (!c) return;
            var lab = c.querySelector('.menu-label'), ico = c.firstElementChild;
            b.querySelector('.ht-label').textContent = lab ? lab.textContent : '';
            var slot = b.querySelector('.ht-ico');
            slot.textContent = '';
            if (ico) {
                // mirror the Contents icon: an <img> for the illustrated set, or text for emoji
                if (ico.tagName === 'IMG') { if (!slot.querySelector('img')) { var im = document.createElement('img'); im.src = ico.src; im.alt = ''; im.width = 44; im.height = 44; im.setAttribute('aria-hidden', 'true'); im.style.flexShrink = '0'; slot.appendChild(im); } }
                else slot.textContent = ico.textContent;
            }
            var n = b.dataset.module, items = (typeof subModulesData !== 'undefined' && subModulesData[n]) ? subModulesData[n].items : null;
            b.hidden = items ? !items.some(function(it) { return typeof msiTopicMode !== 'function' || msiTopicMode(it.id) !== 'hide'; }) : c.style.display === 'none';
        });
    }
    document.querySelectorAll('#homeTopics .ht-card').forEach(function(b) {
        b.addEventListener('click', function() {
          var pr = window.msiProfile && msiProfile();
          if (pr && !pr.setupDone) { document.getElementById('startBtn').click(); return; }   // same gate as Start
          var c = src(b.dataset.module); if (c) c.click();
        });
    });
    var contents = document.getElementById('contents');
    if (contents && window.MutationObserver) {
        new MutationObserver(sync).observe(contents, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style', 'class'] });
    }
    var origShow = window.showPage;
    window.showPage = function(page) { var r = origShow.apply(this, arguments); if (page === 'welcome') sync(); return r; };
    sync();
})();
