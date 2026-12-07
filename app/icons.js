// Interface icons: swaps the emoji used as buttons and labels for drawn line icons (one stroke, one weight, inherits the text colour).
// The emoji stays in the DOM text (pushed out of view), so speech, tests and copy keep working. Only the people figures (child, man, woman) stay as emoji.
(function() {
    var C = '<circle cx="12" cy="12" r="10"/>';
    var P = {
        speaker: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
        check: '<path d="M20 6 9 17l-5-5"/>',
        x: '<path d="M18 6 6 18M6 6l12 12"/>',
        bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z"/>',
        home: '<path d="M3 11 12 3l9 8M5 10v10h14V10M10 20v-6h4v6"/>',
        lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
        mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>',
        search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
        trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 10v7M14 10v7"/>',
        star: '<path d="m12 2 3 6.5 7 .9-5 4.8 1.3 7-6.3-3.4L5.7 21.2l1.3-7-5-4.8 7-.9z"/>',
        sparkle: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
        game: '<rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4M15 12h.01M18 12h.01"/>',
        globe: C + '<path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20"/>',
        book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/>',
        bookopen: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
        chart: '<path d="M18 20V10M12 20V4M6 20v-6"/>',
        target: C + '<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
        help: C + '<path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
        okcircle: C + '<path d="m8 12 3 3 5-6"/>',
        nocircle: C + '<path d="m15 9-6 6M9 9l6 6"/>',
        hand: '<path d="M18 11V6a2 2 0 0 0-4 0M14 10V4a2 2 0 0 0-4 0v2M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-5.9-2.4L3.4 16a2 2 0 0 1 3.2-2.4L8 15"/>',
        smile: C + '<path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
        sad: C + '<path d="M16 16s-1.5-2-4-2-4 2-4 2M9 9h.01M15 9h.01"/>',
        angry: C + '<path d="M16 16s-1.5-2-4-2-4 2-4 2M7.5 7.5 10 9M16.5 7.5 14 9"/>',
        scared: C + '<path d="M9 9h.01M15 9h.01"/><circle cx="12" cy="16" r="2"/>',
        ruler: '<path d="M5 4h5v16H5z"/><path d="M5 8h2M5 12h3M5 16h2M16 14V5m0 0-3 3m3-3 3 3"/>',
        sprout: '<path d="M7 20h10M12 20v-9M12 11c0-4 3-6 7-6 0 4-3 6-7 6zM12 14c0-3-2-5-6-5 0 3 2 5 6 5z"/>',
        shake: '<path d="m11 17 2 2a1 1 0 1 0 3-3M14 14l2.5 2.5a1 1 0 1 0 3-3l-3.9-3.9a3 3 0 0 0-4.2 0l-.9.9a1 1 0 0 1-1.4 0L7 8.3M21 12l-2.7-2.7M3 12l2.7-2.7M8 8.3 6.3 6.6a2 2 0 0 0-2.8 0L2 8v7l4 4"/>',
        users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/><circle cx="9" cy="7" r="4"/>',
        ban: C + '<path d="m4.9 4.9 14.2 14.2"/>',
        heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
        chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
        eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
        stop: '<path d="M7.9 2h8.2L22 7.9v8.2L16.1 22H7.9L2 16.1V7.9z"/>',
        dot: '<circle cx="12" cy="12" r="8" fill="#000"/>',
        lifebuoy: C + '<circle cx="12" cy="12" r="4"/><path d="m4.9 4.9 4.2 4.2M14.9 14.9l4.2 4.2M14.9 9.1l4.2-4.2M4.9 19.1l4.2-4.2"/>',
        clip: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
        palm: '<path d="M2 20c3 0 3-2 6-2s3 2 6 2 3-2 8-2M12 17V8M12 8c-3 0-5-1-6-3 3-1 5 0 6 3zM12 8c3 0 5-1 6-3-3-1-5 0-6 3z"/>',
        camera: '<path d="M4 7h3l2-3h6l2 3h3v13H4z"/><circle cx="12" cy="13" r="4"/>'
    };
    var MAP = { '👨‍👩‍👧‍👦': 'users', '👨‍👩‍👧': 'users', '🏝': 'palm', '📋': 'clip', '🆘': 'lifebuoy', '🔊': 'speaker', '✓': 'check', '✔': 'check', '✗': 'x', '💡': 'bulb', '🏠': 'home', '🔒': 'lock', '🎙': 'mic', '🔎': 'search', '🔍': 'search', '🗑': 'trash', '⭐': 'star', '🌟': 'star', '🎉': 'sparkle', '🎮': 'game', '🌐': 'globe', '📚': 'book', '📖': 'bookopen', '📊': 'chart', '🎯': 'target', '❓': 'help', '✅': 'okcircle', '❌': 'nocircle', '📷': 'camera', '✋': 'hand', '👋': 'hand', '🙋': 'hand', '😊': 'smile', '🙂': 'smile', '😢': 'sad', '😟': 'sad', '😠': 'angry', '😨': 'scared', '😬': 'scared', '📏': 'ruler', '🌱': 'ruler', '🌿': 'sprout', '🤝': 'shake', '👥': 'users', '👪': 'users', '🚫': 'ban', '🩺': 'heart', '💬': 'chat', '👀': 'eye', '🛑': 'stop', '⏹': 'stop', '🟢': 'dot dg', '🟡': 'dot dy', '🔴': 'dot dr' };
    var css = '.ic{display:inline-block;width:1.1em;height:1.1em;vertical-align:-.18em;overflow:hidden;white-space:nowrap;text-indent:-100em;background:currentColor;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat}' +
        '.ic-star,.ic-sparkle{color:#9a5b13}.ic-dg{background:#2e7d32}.ic-dy{background:#f2a900}.ic-dr{background:#c62828}' +
        '.ic-palm{background:var(--nu-green)}' +
        // module tiles and navigation get their own colour; buttons keep the text colour so they stay readable
        '.ht-card .ic-lock,.menu-card .ic-lock{background:#c2410c}.ht-card .ic-hand,.menu-card .ic-hand{background:#2e7d32}.ht-card .ic-smile,.menu-card .ic-smile{background:#b45309}.ht-card .ic-ruler,.menu-card .ic-ruler{background:var(--nu-green)}.ht-card .ic-shake,.menu-card .ic-shake{background:#8d4e85}' +
        '.ht-card .ic,.menu-card .ic{width:1.45em;height:1.45em;vertical-align:-.3em}nav .ic-home{background:var(--nu-green)}nav .ic-clip{background:#9a5b13}nav .ic-lifebuoy{background:#c62828}nav .ic-users{background:#8d4e85}' +
        '#crumbs .ic-home,#msiCrumbs .ic-home{background:var(--nu-green)}';
    Object.keys(P).forEach(function(n) {
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + P[n] + '</svg>';
        css += '.ic-' + n + '{--m:url("data:image/svg+xml,' + encodeURIComponent(svg) + '")}';
    });
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

    var re = new RegExp('(' + Object.keys(MAP).join('|') + ')️?', 'g');
    var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, OPTION: 1, TITLE: 1, NOSCRIPT: 1 };
    function swap(node) {
        var p = node.parentNode;
        if (!p || SKIP[p.nodeName] || p.namespaceURI !== 'http://www.w3.org/1999/xhtml' || (p.classList && p.classList.contains('ic')) || !re.test(node.nodeValue)) { re.lastIndex = 0; return; }
        re.lastIndex = 0;
        var frag = document.createDocumentFragment(), s = node.nodeValue, last = 0, m;
        while ((m = re.exec(s))) {
            if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
            var span = document.createElement('span');
            span.className = 'ic ' + MAP[m[1]].split(' ').map(function(c) { return 'ic-' + c; }).join(' '); span.setAttribute('aria-hidden', 'true'); span.textContent = m[0];
            frag.appendChild(span); last = m.index + m[0].length;
        }
        if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
        p.replaceChild(frag, node);
    }
    function sweep(root) {
        if (root.nodeType === 3) return swap(root);
        if (root.nodeType !== 1 || SKIP[root.nodeName]) return;
        var w = document.createTreeWalker(root, 4), n, list = [];
        while ((n = w.nextNode())) list.push(n);
        list.forEach(swap);
    }
    sweep(document.body);
    new MutationObserver(function(ms) {
        ms.forEach(function(m) {
            if (m.type === 'characterData') swap(m.target);
            else m.addedNodes.forEach(sweep);
        });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
