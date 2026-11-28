// Storybook circular double-ring pastel badge icons matching icon-mod-*, icon-nav-*, and icon-game-* assets.
(function() {
    var RING =
        '<circle cx="32" cy="32" r="29" fill="none" stroke="#3d7277" stroke-width="4"/>' +
        '<circle cx="32" cy="32" r="26" fill="none" stroke="#73a8ad" stroke-width="2.2"/>' +
        '<circle cx="32" cy="32" r="24.5" fill="__BG__" stroke="#4a3b35" stroke-width="1.2"/>';

    var STROKE = 'stroke="#4a3b35" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';

    var ART = {
        // Module 1 topics
        '1-1': {
            bg: '#c9e6e7',
            svg:
                '<circle cx="29" cy="24" r="4.5" fill="#fcf5eb" ' + STROKE + '/>' +
                '<path d="M21 43v-7c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5v7" fill="#a8c7e8" ' + STROKE + '/>' +
                '<circle cx="38" cy="34" r="6.5" fill="#fdf1c2" fill-opacity="0.85" ' + STROKE + '/>' +
                '<path d="m43 39 5 5" stroke="#4a3b35" stroke-width="2.8" stroke-linecap="round"/>'
        },
        '1-2': {
            bg: '#d7ebe9',
            svg:
                '<path d="M18 31 32 19l14 12" fill="none" ' + STROKE + '/>' +
                '<path d="M21 29v16h22V29" fill="#fcf5eb" ' + STROKE + '/>' +
                '<rect x="27" y="33" width="10" height="12" rx="2" fill="#f4a384" ' + STROKE + '/>' +
                '<circle cx="34.5" cy="39" r="1.3" fill="#4a3b35"/>' +
                '<path d="M32 24.5a2 2 0 0 1 2 2c0 1.3-2 2.8-2 2.8s-2-1.5-2-2.8a2 2 0 0 1 2-2z" fill="#f4a384" stroke="#4a3b35" stroke-width="1.5"/>'
        },
        // Module 2 topics
        '2-1': {
            bg: '#fae3d4',
            svg:
                '<path d="M22 43v-9c0-2.5 2-4.5 4.5-4.5h11c2.5 0 4.5 2 4.5 4.5v9" fill="#fcf5eb" ' + STROKE + '/>' +
                '<path d="M32 27.5c-1.8-2.2-5-2.2-6.5 0-1.4 2-.3 4.8 6.5 9.2 6.8-4.4 7.9-7.2 6.5-9.2-1.5-2.2-4.7-2.2-6.5 0z" fill="#f4a384" ' + STROKE + '/>' +
                '<circle cx="24" cy="23" r="2.2" fill="#b9dc9c" ' + STROKE + '/>' +
                '<circle cx="40" cy="23" r="2.2" fill="#f7df88" ' + STROKE + '/>'
        },
        '2-2': {
            bg: '#f7d8cc',
            svg:
                '<rect x="25" y="16" width="14" height="32" rx="5" fill="#7c8ea6" ' + STROKE + '/>' +
                '<circle cx="32" cy="23" r="3.6" fill="#eb7d73" ' + STROKE + '/>' +
                '<circle cx="32" cy="32" r="3.6" fill="#f7df88" ' + STROKE + '/>' +
                '<circle cx="32" cy="41" r="3.6" fill="#9bd38e" ' + STROKE + '/>'
        },
        '2-3': {
            bg: '#fdf1c2',
            svg:
                '<rect x="19" y="21" width="26" height="22" rx="4" fill="#fcf5eb" ' + STROKE + '/>' +
                '<circle cx="26" cy="29" r="3.2" fill="#9bd38e" ' + STROKE + '/>' +
                '<circle cx="38" cy="29" r="3.2" fill="#f7df88" ' + STROKE + '/>' +
                '<circle cx="32" cy="37" r="3.2" fill="#eb7d73" ' + STROKE + '/>' +
                '<path d="m22 18 3 3M42 18l-3 3" ' + STROKE + '/>'
        },
        '2-4': {
            bg: '#fae3d4',
            svg:
                '<path d="M23 36v-9a2 2 0 1 1 4 0v4M27 31v-7a2 2 0 1 1 4 0v7M31 31v-8a2 2 0 1 1 4 0v8M35 32v-5a2 2 0 1 1 4 0v10c0 5-3.5 8-8 8h-2c-3.5 0-6-2.2-6-6v-3z" fill="#fcf5eb" ' + STROKE + '/>' +
                '<path d="M42 23c2.5 2 2.5 6 0 8M45.5 20.5c3.5 3.2 3.5 9.8 0 13" fill="none" stroke="#3d7277" stroke-width="2" stroke-linecap="round"/>'
        },
        // Module 3 topics
        '3-1': {
            bg: '#fdf1c2',
            svg:
                '<circle cx="32" cy="33" r="12" fill="#fcd8be" ' + STROKE + '/>' +
                '<circle cx="27.5" cy="30.5" r="1.4" fill="#4a3b35"/>' +
                '<circle cx="36.5" cy="30.5" r="1.4" fill="#4a3b35"/>' +
                '<ellipse cx="25.5" cy="34" rx="2" ry="1.2" fill="#f4a384"/>' +
                '<ellipse cx="38.5" cy="34" rx="2" ry="1.2" fill="#f4a384"/>' +
                '<path d="M27.5 36.5c1.5 2 7.5 2 9 0" fill="none" ' + STROKE + '/>' +
                '<path d="M40 19l1.2 2.6 2.8.4-2 2 .5 2.8-2.5-1.3-2.5 1.3.5-2.8-2-2 2.8-.4z" fill="#f7df88" stroke="#4a3b35" stroke-width="1.5" stroke-linejoin="round"/>'
        },
        '3-2': {
            bg: '#fae3d4',
            svg:
                '<path d="M32 44s-12-7.4-12-15.4c0-4.2 3.3-7.4 7.3-7.4 2.3 0 4 1.2 4.7 2.6.7-1.4 2.4-2.6 4.7-2.6 4 0 7.3 3.2 7.3 7.4C44 36.6 32 44 32 44z" fill="#f4a384" ' + STROKE + '/>' +
                '<path d="M23 32h4l2-4.5 3.2 8 2.5-3.5h5.3" fill="none" stroke="#fcf5eb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
        },
        '3-3': {
            bg: '#dcebd8',
            svg:
                '<path d="M22 36c0-4.2 3.2-7 7-7h6c3.8 0 7 2.8 7 7 0 3.2-2.2 5.5-5.5 5.5H27.5C24.2 41.5 22 39.2 22 36z" fill="#fcf5eb" ' + STROKE + '/>' +
                '<circle cx="32" cy="23" r="4.5" fill="#fcd8be" ' + STROKE + '/>' +
                '<path d="M22 25c2-1.8 4-1.8 5.5 0M36.5 25c1.5-1.8 3.5-1.8 5.5 0" fill="none" stroke="#73a8ad" stroke-width="2" stroke-linecap="round"/>'
        },
        '3-4': {
            bg: '#e8e0f2',
            svg:
                '<path d="M32 20c3.5 4.5 4.5 9.5 0 15-4.5-5.5-3.5-10.5 0-15z" fill="#f6b4c6" ' + STROKE + '/>' +
                '<path d="M32 35c-5.5-1.5-9.5-5.5-10.5-10.5 5.5 1 9.5 4.5 10.5 10.5z" fill="#f9cfd9" ' + STROKE + '/>' +
                '<path d="M32 35c5.5-1.5 9.5-5.5 10.5-10.5-5.5 1-9.5 4.5-10.5 10.5z" fill="#f9cfd9" ' + STROKE + '/>' +
                '<path d="M22 41c3.5 1.8 6.5 1.8 10 0 3.5 1.8 6.5 1.8 10 0" fill="none" stroke="#73a8ad" stroke-width="2.2" stroke-linecap="round"/>'
        },
        // Module 4 topics
        '4-1': {
            bg: '#d6e8f5',
            svg:
                '<path d="M21 43h22" ' + STROKE + '/>' +
                '<path d="M27 43V31" ' + STROKE + '/>' +
                '<path d="M27 33c-4.5 0-7-2.8-7-6.5 4 0 7 2.5 7 6.5z" fill="#b9dc9c" ' + STROKE + '/>' +
                '<path d="M27 31c4.5 0 7.5-3.2 7.5-7.2-4.5 0-7.5 3-7.5 7.2z" fill="#9bd38e" ' + STROKE + '/>' +
                '<rect x="37" y="21" width="6" height="22" rx="1.5" fill="#fcf5eb" ' + STROKE + '/>' +
                '<path d="M37 26h2.5M37 31h3M37 36h2.5" stroke="#4a3b35" stroke-width="1.6" stroke-linecap="round"/>'
        },
        '4-1a': {
            bg: '#d4ece9',
            svg:
                '<rect x="21" y="29" width="22" height="13" rx="6" fill="#f9cfd9" ' + STROKE + '/>' +
                '<path d="M26 35.5h12" stroke="#fcf5eb" stroke-width="2.2" stroke-linecap="round"/>' +
                '<circle cx="25" cy="22" r="3" fill="#fcf5eb" ' + STROKE + '/>' +
                '<circle cx="34" cy="19.5" r="2.2" fill="#fcf5eb" ' + STROKE + '/>' +
                '<circle cx="40" cy="24" r="3.4" fill="#a8d8ea" ' + STROKE + '/>'
        },
        '4-2': {
            bg: '#d6e8f5',
            svg:
                '<circle cx="32" cy="30" r="9.5" fill="#fcd8be" ' + STROKE + '/>' +
                '<path d="M22.5 28c1-5.5 5-8.5 9.5-8.5s8.5 3 9.5 8.5c-2.5-2.2-6-3-9.5-3s-7 .8-9.5 3z" fill="#7c6252" ' + STROKE + '/>' +
                '<circle cx="28.8" cy="30.5" r="1.2" fill="#4a3b35"/>' +
                '<circle cx="35.2" cy="30.5" r="1.2" fill="#4a3b35"/>' +
                '<path d="M29 34.5c1.5 1.4 4.5 1.4 6 0" fill="none" ' + STROKE + '/>' +
                '<path d="M24 44c1.8-3 4.6-4.5 8-4.5s6.2 1.5 8 4.5" fill="#a8c7e8" ' + STROKE + '/>'
        },
        '4-3': {
            bg: '#f9dfe6',
            svg:
                '<path d="M21.5 37c0-9.5 4.2-17.5 10.5-17.5S42.5 27.5 42.5 37" fill="#7c6252" ' + STROKE + '/>' +
                '<circle cx="32" cy="30" r="8.8" fill="#fcd8be" ' + STROKE + '/>' +
                '<circle cx="29" cy="30.5" r="1.2" fill="#4a3b35"/>' +
                '<circle cx="35" cy="30.5" r="1.2" fill="#4a3b35"/>' +
                '<path d="M29.2 34.2c1.4 1.3 4.2 1.3 5.6 0" fill="none" ' + STROKE + '/>' +
                '<path d="M24 44c1.8-3 4.6-4.5 8-4.5s6.2 1.5 8 4.5" fill="#f7df88" ' + STROKE + '/>'
        },
        // Module 5 topics
        '5-1': {
            bg: '#e8e0f2',
            svg:
                '<circle cx="32" cy="32" r="14" fill="#d6e8f5" stroke="#73a8ad" stroke-width="1.8"/>' +
                '<circle cx="32" cy="32" r="9" fill="#dcebd8" stroke="#4a3b35" stroke-width="1.5"/>' +
                '<circle cx="32" cy="29.5" r="3" fill="#f4a384" stroke="#4a3b35" stroke-width="1.6"/>' +
                '<path d="M27.5 37c.8-2.3 2.5-3.4 4.5-3.4s3.7 1.1 4.5 3.4" fill="#fcf5eb" stroke="#4a3b35" stroke-width="1.6" stroke-linecap="round"/>'
        },
        '5-2': {
            bg: '#e8e0f2',
            svg:
                '<path d="M18 42h28" ' + STROKE + '/>' +
                '<rect x="20" y="29" width="5" height="13" rx="1.5" fill="#fcf5eb" ' + STROKE + '/>' +
                '<rect x="29.5" y="27" width="5" height="15" rx="1.5" fill="#fcf5eb" ' + STROKE + '/>' +
                '<rect x="39" y="29" width="5" height="13" rx="1.5" fill="#fcf5eb" ' + STROKE + '/>' +
                '<path d="M19 34h26" stroke="#b9dc9c" stroke-width="2.6" stroke-linecap="round"/>' +
                '<circle cx="32" cy="21" r="2.8" fill="#f4a384" stroke="#4a3b35" stroke-width="1.6"/>'
        },
        // Missing game badges (4-1-change, 5-1-people)
        'game-4-1-change': {
            bg: '#d6e8f5',
            svg:
                '<path d="M21 43h22M30 43V27" ' + STROKE + '/>' +
                '<path d="M30 33c-5 0-8-3.2-8-7.5 4.8 0 8 3 8 7.5z" fill="#b9dc9c" ' + STROKE + '/>' +
                '<path d="M30 29c5.2 0 8.5-3.4 8.5-7.8-5 0-8.5 3.2-8.5 7.8z" fill="#9bd38e" ' + STROKE + '/>'
        },
        'game-5-1-people': {
            bg: '#e8e0f2',
            svg:
                '<circle cx="26" cy="27" r="4.2" fill="#fcd8be" ' + STROKE + '/>' +
                '<circle cx="38" cy="28.5" r="3.6" fill="#fcd8be" ' + STROKE + '/>' +
                '<path d="M18.5 42c.8-4.5 3.8-7 7.5-7s6.7 2.5 7.5 7z" fill="#a8c7e8" ' + STROKE + '/>' +
                '<path d="M32.5 42c.6-3.8 2.8-5.8 5.5-5.8s4.9 2 5.5 5.8z" fill="#b9dc9c" ' + STROKE + '/>'
        },
        'game-1-1-privacy': {
            bg: '#d7ebe9',
            svg:
                '<rect x="23" y="29" width="18" height="15" rx="3" fill="#fcf5eb" ' + STROKE + '/>' +
                '<path d="M26.5 29v-4a5.5 5.5 0 0 1 11 0v4" fill="none" ' + STROKE + '/>' +
                '<circle cx="32" cy="36" r="2" fill="#f4a384" stroke="#4a3b35" stroke-width="1.5"/>'
        },
        'game-1-2-order': {
            bg: '#c9e6e7',
            svg:
                '<rect x="20" y="21" width="14" height="22" rx="2.5" fill="#fcf5eb" ' + STROKE + '/>' +
                '<circle cx="30" cy="32" r="1.4" fill="#4a3b35"/>' +
                '<path d="M38 25h7M38 32h7M38 39h7" ' + STROKE + '/>' +
                '<circle cx="38" cy="25" r="1.5" fill="#9bd38e"/>' +
                '<circle cx="38" cy="32" r="1.5" fill="#f7df88"/>' +
                '<circle cx="38" cy="39" r="1.5" fill="#a8c7e8"/>'
        },
        'game-3-1a-match': {
            bg: '#fdf1c2',
            svg:
                '<rect x="19" y="21" width="13" height="15" rx="3" fill="#fcf5eb" ' + STROKE + '/>' +
                '<circle cx="23.5" cy="27" r="1.2" fill="#4a3b35"/>' +
                '<circle cx="27.5" cy="27" r="1.2" fill="#4a3b35"/>' +
                '<path d="M23 30.5c1.3 1.5 3.7 1.5 5 0" fill="none" stroke="#4a3b35" stroke-width="1.6" stroke-linecap="round"/>' +
                '<rect x="33" y="28" width="13" height="15" rx="3" fill="#f9cfd9" ' + STROKE + '/>' +
                '<path d="M36 33.5h7M36 37.5h5" stroke="#4a3b35" stroke-width="1.8" stroke-linecap="round"/>' +
                '<path d="M33 24c3 0 5 1.5 6.5 3.5" fill="none" stroke="#3d7277" stroke-width="2" stroke-linecap="round"/>'
        },
        'game-3-4-meter': {
            bg: '#fdf1c2',
            svg:
                '<rect x="28" y="18" width="8" height="20" rx="4" fill="#fcf5eb" ' + STROKE + '/>' +
                '<circle cx="32" cy="40" r="6" fill="#f4a384" ' + STROKE + '/>' +
                '<rect x="30.5" y="25" width="3" height="12" rx="1.5" fill="#f4a384"/>' +
                '<path d="M39 23h4M39 29h3M39 35h4" ' + STROKE + '/>'
        },
        'game-3-5-calm': {
            bg: '#dcebd8',
            svg:
                '<path d="M20 35c3.5-3 7.5-3 12 0 4.5 3 8.5 3 12 0" fill="none" stroke="#3d7277" stroke-width="2.4" stroke-linecap="round"/>' +
                '<path d="M20 27c3.5-3 7.5-3 12 0 4.5 3 8.5 3 12 0" fill="none" stroke="#73a8ad" stroke-width="2.2" stroke-linecap="round"/>' +
                '<circle cx="32" cy="41.5" r="3" fill="#f7df88" stroke="#4a3b35" stroke-width="1.6"/>'
        },
        'game-4-1a-hygiene': {
            bg: '#d4ece9',
            svg:
                '<rect x="21" y="30" width="22" height="12" rx="5.5" fill="#f9cfd9" ' + STROKE + '/>' +
                '<circle cx="26" cy="23" r="3" fill="#fcf5eb" ' + STROKE + '/>' +
                '<circle cx="34" cy="20" r="2.3" fill="#a8d8ea" ' + STROKE + '/>' +
                '<circle cx="40" cy="24.5" r="3.2" fill="#fcf5eb" ' + STROKE + '/>'
        },
        'game-4-1b-care': {
            bg: '#d6e8f5',
            svg:
                '<path d="M22 39c0-5.5 4-10 8-13 4 3 8 7.5 8 13a8 8 0 0 1-16 0z" fill="#a8d8ea" ' + STROKE + '/>' +
                '<path d="M36 22l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.2-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z" fill="#f7df88" stroke="#4a3b35" stroke-width="1.4" stroke-linejoin="round"/>'
        },
        'game-4-2-care': {
            bg: '#f9dfe6',
            svg:
                '<path d="M32 43s-11-6.5-11-14.2c0-3.8 3-6.8 6.6-6.8 2.1 0 3.7 1.1 4.4 2.4.7-1.3 2.3-2.4 4.4-2.4 3.6 0 6.6 3 6.6 6.8C43 36.5 32 43 32 43z" fill="#f6b4c6" ' + STROKE + '/>' +
                '<path d="M32 28v7M28.5 31.5h7" stroke="#fcf5eb" stroke-width="2.4" stroke-linecap="round"/>'
        },
        'game-5-3-consent': {
            bg: '#e8e0f2',
            svg:
                '<path d="M21 24a4 4 0 0 1 4-4h14a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4h-8l-5 4v-4h-1a4 4 0 0 1-4-4z" fill="#fcf5eb" ' + STROKE + '/>' +
                '<path d="M28 28.5c0-1.6 1.2-2.6 2.7-2.6 1.3 0 2.3.8 2.3 2 0 1.4-1.8 1.9-1.8 3.2" fill="none" stroke="#3d7277" stroke-width="2" stroke-linecap="round"/>' +
                '<circle cx="31.2" cy="34.2" r="1.2" fill="#3d7277"/>'
        },
        // Parent Portal extra cards & settings
        'portal-photos': {
            bg: '#fce9c9',
            svg:
                '<rect x="19" y="24" width="26" height="18" rx="4" fill="#fcf5eb" ' + STROKE + '/>' +
                '<path d="M26 24l2.2-3.5h7.6L38 24" fill="#f4a384" ' + STROKE + '/>' +
                '<circle cx="32" cy="33" r="5.5" fill="#a8c7e8" ' + STROKE + '/>' +
                '<circle cx="40.5" cy="28" r="1.4" fill="#f4a384"/>'
        },
        'portal-feedback': {
            bg: '#dcebd8',
            svg:
                '<path d="M20 24a4 4 0 0 1 4-4h16a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H29l-6 4.5V40h-1a2 2 0 0 1-2-2z" fill="#fcf5eb" ' + STROKE + '/>' +
                '<path d="M32 27.5c-1.2-1.4-3.3-1.4-4.3 0-.9 1.4-.2 3.2 4.3 6 4.5-2.8 5.2-4.6 4.3-6-1-1.4-3.1-1.4-4.3 0z" fill="#f4a384" stroke="#4a3b35" stroke-width="1.6"/>'
        },
        'setting-focus': {
            bg: '#dcebd8',
            svg:
                '<circle cx="32" cy="32" r="12" fill="#fcf5eb" ' + STROKE + '/>' +
                '<circle cx="32" cy="32" r="7.5" fill="#f4a384" ' + STROKE + '/>' +
                '<circle cx="32" cy="32" r="3" fill="#fdf1c2" ' + STROKE + '/>'
        },
        'setting-idle': {
            bg: '#fdf1c2',
            svg:
                '<path d="M27 36V23a2.4 2.4 0 1 1 4.8 0v8.5h1.5a2 2 0 0 1 2 2v1h1.2a2 2 0 0 1 2 2v3.5c0 4-2.8 6.5-6.8 6.5h-2.2c-3.5 0-6-2.5-6-6v-4.5z" fill="#fcf5eb" ' + STROKE + '/>' +
                '<circle cx="29.4" cy="18" r="1.5" fill="#f4a384"/>'
        },
        'setting-fx': {
            bg: '#d6e8f5',
            svg:
                '<path d="M24 37c0-6 3-11 8-11s8 5 8 11l2.5 3h-21z" fill="#f7df88" ' + STROKE + '/>' +
                '<path d="M29.5 41.5a2.8 2.8 0 0 0 5 0" fill="none" ' + STROKE + '/>' +
                '<circle cx="32" cy="23.5" r="2" fill="#f4a384" stroke="#4a3b35" stroke-width="1.6"/>'
        },
        'guided': {
            bg: '#fce9c9',
            svg:
                '<circle cx="26" cy="27" r="4" fill="#fcd8be" ' + STROKE + '/>' +
                '<circle cx="37.5" cy="30" r="3.2" fill="#fcd8be" ' + STROKE + '/>' +
                '<path d="M19 42c.7-4.5 3.4-6.8 7-6.8s6.3 2.3 7 6.8z" fill="#b9dc9c" ' + STROKE + '/>' +
                '<path d="M32.5 42c.5-3.4 2.4-5 5-5s4.5 1.6 5 5z" fill="#f7df88" ' + STROKE + '/>'
        }
    };

    function svgHtml(key, size) {
        var s = size || 52;
        var item = ART[key];
        if (!item) return '';
        return '<svg class="msi-badge-svg" width="' + s + '" height="' + s + '" viewBox="0 0 64 64" aria-hidden="true">' +
            RING.replace('__BG__', item.bg) + item.svg + '</svg>';
    }

    function imgHtml(src, size) {
        var s = size || 52;
        return '<img class="msi-badge-img" src="' + src + '" width="' + s + '" height="' + s + '" alt="" aria-hidden="true">';
    }

    window.msiBadgeIcon = svgHtml;
    window.msiBadgeImg = imgHtml;

    // Enhance static Portal & Settings cards once DOM is ready, and photos/feedback cards if appended dynamically
    function enhanceStaticBadges() {
        var portalImgs = {
            report: 'icon-portal-report.jpg',
            handbook: 'icon-portal-handbook.jpg',
            topics: 'icon-portal-topics.jpg',
            voice: 'icon-portal-voice.jpg'
        };
        Object.keys(portalImgs).forEach(function(k) {
            var card = document.querySelector('#parentPortal .portal-card[data-portal="' + k + '"]');
            if (card && card.firstElementChild && !card.firstElementChild.querySelector('.msi-badge-img')) {
                card.firstElementChild.innerHTML = imgHtml(portalImgs[k], 56);
                card.firstElementChild.classList.add('msi-badge-slot');
            }
        });

        var extraPortals = {
            photos: 'portal-photos',
            feedback: 'portal-feedback'
        };
        Object.keys(extraPortals).forEach(function(k) {
            var card = document.querySelector('#parentPortal .portal-card[data-portal="' + k + '"]');
            if (card && card.firstElementChild && !card.firstElementChild.querySelector('.msi-badge-svg')) {
                card.firstElementChild.innerHTML = svgHtml(extraPortals[k], 56);
                card.firstElementChild.classList.add('msi-badge-slot');
            }
        });

        var settings = {
            focusToggle: 'setting-focus',
            idleToggle: 'setting-idle',
            fxToggle: 'setting-fx'
        };
        Object.keys(settings).forEach(function(id) {
            var lbl = document.querySelector('label[for="' + id + '"]');
            if (lbl && lbl.firstElementChild && !lbl.firstElementChild.querySelector('.msi-badge-svg')) {
                lbl.firstElementChild.innerHTML = svgHtml(settings[id], 46);
                lbl.firstElementChild.classList.add('msi-badge-slot');
            }
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enhanceStaticBadges);
    else enhanceStaticBadges();
    window.addEventListener('load', enhanceStaticBadges);
})();
