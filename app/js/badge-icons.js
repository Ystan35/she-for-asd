// Storybook circular double-ring pastel badge icons matching icon-mod-*, icon-nav-*, and icon-game-* assets.
(function() {
    var RING =
        '<circle cx="32" cy="32" r="29" fill="none" stroke="var(--nu-green)" stroke-width="4"/>' +
        '<circle cx="32" cy="32" r="26" fill="none" stroke="#e2a572" stroke-width="2.2"/>' +
        '<circle cx="32" cy="32" r="24.5" fill="__BG__" stroke="#4a3b35" stroke-width="1.2"/>';

    var STROKE = 'stroke="#4a3b35" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';

    var ART = {
        // Module 1 topics
        '1-1': {
            bg: '#fdecd8',
            svg:
                '<circle cx="29" cy="24" r="4.5" fill="#fcf5eb" ' + STROKE + '/>' +
                '<path d="M21 43v-7c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5v7" fill="#e8b896" ' + STROKE + '/>' +
                '<circle cx="38" cy="34" r="6.5" fill="#fdf1c2" fill-opacity="0.9" ' + STROKE + '/>' +
                '<path d="m43 39 5 5" stroke="#4a3b35" stroke-width="2.8" stroke-linecap="round"/>'
        },
        '1-2': {
            bg: '#fae3d4',
            svg:
                '<path d="M18 31 32 19l14 12" fill="none" ' + STROKE + '/>' +
                '<path d="M21 29v16h22V29" fill="#fcf5eb" ' + STROKE + '/>' +
                '<rect x="27" y="33" width="10" height="12" rx="2" fill="#f4a384" ' + STROKE + '/>' +
                '<circle cx="34.5" cy="39" r="1.3" fill="#4a3b35"/>' +
                '<path d="M32 24.5a2 2 0 0 1 2 2c0 1.3-2 2.8-2 2.8s-2-1.5-2-2.8a2 2 0 0 1 2-2z" fill="#f4a384" stroke="#4a3b35" stroke-width="1.5"/>'
        },
        '1-3': {
            bg: '#ece3f7',
            svg:
                '<path d="M17 31 32 18l15 13" fill="none" ' + STROKE + '/>' +
                '<path d="M20 29v17h24V29" fill="#fcf5eb" ' + STROKE + '/>' +
                '<rect x="26" y="34" width="6" height="12" rx="1.5" fill="#f4a384" ' + STROKE + '/>' +
                '<rect x="35" y="33" width="6" height="6" rx="1" fill="#b9dc9c" ' + STROKE + '/>'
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
                '<rect x="25" y="16" width="14" height="32" rx="5" fill="#8b7365" ' + STROKE + '/>' +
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
                '<path d="M42 23c2.5 2 2.5 6 0 8M45.5 20.5c3.5 3.2 3.5 9.8 0 13" fill="none" stroke="var(--nu-green)" stroke-width="2" stroke-linecap="round"/>'
        },
        '2-5': {
            bg: '#d9f2ee',
            svg:
                '<polygon points="27,18 37,18 45,26 45,38 37,46 27,46 19,38 19,26" fill="#eb7d73" ' + STROKE + '/>' +
                '<path d="M25.5 36v-6.5a1.6 1.6 0 1 1 3.2 0v3M28.7 32.5v-6a1.6 1.6 0 1 1 3.2 0v6M31.9 32.5v-6.5a1.6 1.6 0 1 1 3.2 0v6.5M35.1 33v-4.5a1.6 1.6 0 1 1 3.2 0v7.5c0 3.6-2.6 5.8-6.4 5.8-3.8 0-6.4-2.2-6.4-5.8z" fill="#fcf5eb" stroke="#4a3b35" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'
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
            bg: '#fce9c9',
            svg:
                '<path d="M22 36c0-4.2 3.2-7 7-7h6c3.8 0 7 2.8 7 7 0 3.2-2.2 5.5-5.5 5.5H27.5C24.2 41.5 22 39.2 22 36z" fill="#fcf5eb" ' + STROKE + '/>' +
                '<circle cx="32" cy="23" r="4.5" fill="#fcd8be" ' + STROKE + '/>' +
                '<path d="M22 25c2-1.8 4-1.8 5.5 0M36.5 25c1.5-1.8 3.5-1.8 5.5 0" fill="none" stroke="var(--nu-green)" stroke-width="2" stroke-linecap="round"/>'
        },
        '3-4': {
            bg: '#f9dfe6',
            svg:
                '<path d="M32 20c3.5 4.5 4.5 9.5 0 15-4.5-5.5-3.5-10.5 0-15z" fill="#f6b4c6" ' + STROKE + '/>' +
                '<path d="M32 35c-5.5-1.5-9.5-5.5-10.5-10.5 5.5 1 9.5 4.5 10.5 10.5z" fill="#f9cfd9" ' + STROKE + '/>' +
                '<path d="M32 35c5.5-1.5 9.5-5.5 10.5-10.5-5.5 1-9.5 4.5-10.5 10.5z" fill="#f9cfd9" ' + STROKE + '/>' +
                '<path d="M22 41c3.5 1.8 6.5 1.8 10 0 3.5 1.8 6.5 1.8 10 0" fill="none" stroke="var(--nu-green)" stroke-width="2.2" stroke-linecap="round"/>'
        },
        '3-5': {
            bg: '#ecdff5',
            svg:
                '<ellipse cx="32" cy="29" rx="10" ry="13" fill="#f3ecf9" ' + STROKE + '/>' +
                '<path d="M27 25c1.5-2.5 3.5-3.5 6-3.5" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>' +
                '<path d="M28 42l-3 7M36 42l3 7" fill="none" stroke="var(--nu-green)" stroke-width="2.2" stroke-linecap="round"/>'
        },
        // Module 4 topics (no sprouts — wooden ruler + child/teen height growth)
        '4-1': {
            bg: '#fdecd8',
            svg:
                '<rect x="19" y="20" width="6" height="24" rx="1.5" fill="#f5c98c" ' + STROKE + '/>' +
                '<path d="M19 25h2.5M19 30h3M19 35h2.5M19 40h2.5" stroke="#4a3b35" stroke-width="1.5" stroke-linecap="round"/>' +
                '<circle cx="30" cy="31" r="2.8" fill="#fcd8be" ' + STROKE + '/>' +
                '<path d="M26.5 44v-7c0-1.6 1.5-2.8 3.5-2.8s3.5 1.2 3.5 2.8v7z" fill="#f7df88" ' + STROKE + '/>' +
                '<circle cx="40.5" cy="23.5" r="3.4" fill="#fcd8be" ' + STROKE + '/>' +
                '<path d="M36 44V32c0-2.2 2-3.8 4.5-3.8s4.5 1.6 4.5 3.8v12z" fill="#f4a384" ' + STROKE + '/>'
        },
        '4-1a': {
            bg: '#fce9c9',
            svg:
                '<rect x="21" y="29" width="22" height="13" rx="6" fill="#f9cfd9" ' + STROKE + '/>' +
                '<path d="M26 35.5h12" stroke="#fcf5eb" stroke-width="2.2" stroke-linecap="round"/>' +
                '<circle cx="25" cy="22" r="3" fill="#fcf5eb" ' + STROKE + '/>' +
                '<circle cx="34" cy="19.5" r="2.2" fill="#fcf5eb" ' + STROKE + '/>' +
                '<circle cx="40" cy="24" r="3.4" fill="#f7df88" ' + STROKE + '/>'
        },
        '4-2': {
            bg: '#fae3d4',
            svg:
                '<circle cx="32" cy="30" r="9.5" fill="#fcd8be" ' + STROKE + '/>' +
                '<path d="M22.5 28c1-5.5 5-8.5 9.5-8.5s8.5 3 9.5 8.5c-2.5-2.2-6-3-9.5-3s-7 .8-9.5 3z" fill="#7c6252" ' + STROKE + '/>' +
                '<circle cx="28.8" cy="30.5" r="1.2" fill="#4a3b35"/>' +
                '<circle cx="35.2" cy="30.5" r="1.2" fill="#4a3b35"/>' +
                '<path d="M29 34.5c1.5 1.4 4.5 1.4 6 0" fill="none" ' + STROKE + '/>' +
                '<path d="M24 44c1.8-3 4.6-4.5 8-4.5s6.2 1.5 8 4.5" fill="#f4a384" ' + STROKE + '/>'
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
            bg: '#f5ebd6',
            svg:
                '<circle cx="32" cy="32" r="14" fill="#fae3d4" stroke="var(--nu-green)" stroke-width="1.8"/>' +
                '<circle cx="32" cy="32" r="9" fill="#fdf1c2" stroke="#4a3b35" stroke-width="1.5"/>' +
                '<circle cx="32" cy="29.5" r="3" fill="#f4a384" stroke="#4a3b35" stroke-width="1.6"/>' +
                '<path d="M27.5 37c.8-2.3 2.5-3.4 4.5-3.4s3.7 1.1 4.5 3.4" fill="#fcf5eb" stroke="#4a3b35" stroke-width="1.6" stroke-linecap="round"/>'
        },
        '5-2': {
            bg: '#f5ebd6',
            svg:
                '<path d="M18 42h28" ' + STROKE + '/>' +
                '<rect x="20" y="29" width="5" height="13" rx="1.5" fill="#fcf5eb" ' + STROKE + '/>' +
                '<rect x="29.5" y="27" width="5" height="15" rx="1.5" fill="#fcf5eb" ' + STROKE + '/>' +
                '<rect x="39" y="29" width="5" height="13" rx="1.5" fill="#fcf5eb" ' + STROKE + '/>' +
                '<path d="M19 34h26" stroke="#b9dc9c" stroke-width="2.6" stroke-linecap="round"/>' +
                '<circle cx="32" cy="21" r="2.8" fill="#f4a384" stroke="#4a3b35" stroke-width="1.6"/>'
        },
        // Game badges (4-1-change uses height ruler + growing person, no sprout)
        'game-4-1-change': {
            bg: '#fdecd8',
            svg:
                '<rect x="19" y="20" width="6.5" height="24" rx="1.5" fill="#f5c98c" ' + STROKE + '/>' +
                '<path d="M19 25h2.5M19 30h3M19 35h2.5M19 40h2.5" stroke="#4a3b35" stroke-width="1.5" stroke-linecap="round"/>' +
                '<circle cx="35" cy="25" r="4" fill="#fcd8be" ' + STROKE + '/>' +
                '<path d="M29.5 44v-9.5c0-2.5 2.4-4.5 5.5-4.5s5.5 2 5.5 4.5V44z" fill="#f4a384" ' + STROKE + '/>' +
                '<path d="M43 32V21m0 0-3 3m3-3 3 3" fill="none" stroke="var(--nu-green)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
        },
        'game-5-1-people': {
            bg: '#f5ebd6',
            svg:
                '<circle cx="26" cy="27" r="4.2" fill="#fcd8be" ' + STROKE + '/>' +
                '<circle cx="38" cy="28.5" r="3.6" fill="#fcd8be" ' + STROKE + '/>' +
                '<path d="M18.5 42c.8-4.5 3.8-7 7.5-7s6.7 2.5 7.5 7z" fill="#f4a384" ' + STROKE + '/>' +
                '<path d="M32.5 42c.6-3.8 2.8-5.8 5.5-5.8s4.9 2 5.5 5.8z" fill="#f7df88" ' + STROKE + '/>'
        },
        'game-1-1-privacy': {
            bg: '#fae3d4',
            svg:
                '<rect x="23" y="29" width="18" height="15" rx="3" fill="#fcf5eb" ' + STROKE + '/>' +
                '<path d="M26.5 29v-4a5.5 5.5 0 0 1 11 0v4" fill="none" ' + STROKE + '/>' +
                '<circle cx="32" cy="36" r="2" fill="#f4a384" stroke="#4a3b35" stroke-width="1.5"/>'
        },
        'game-1-2-order': {
            bg: '#fdecd8',
            svg:
                '<rect x="20" y="21" width="14" height="22" rx="2.5" fill="#fcf5eb" ' + STROKE + '/>' +
                '<circle cx="30" cy="32" r="1.4" fill="#4a3b35"/>' +
                '<path d="M38 25h7M38 32h7M38 39h7" ' + STROKE + '/>' +
                '<circle cx="38" cy="25" r="1.5" fill="#9bd38e"/>' +
                '<circle cx="38" cy="32" r="1.5" fill="#f7df88"/>' +
                '<circle cx="38" cy="39" r="1.5" fill="#f4a384"/>'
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
                '<path d="M33 24c3 0 5 1.5 6.5 3.5" fill="none" stroke="var(--nu-green)" stroke-width="2" stroke-linecap="round"/>'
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
            bg: '#fce9c9',
            svg:
                '<path d="M20 35c3.5-3 7.5-3 12 0 4.5 3 8.5 3 12 0" fill="none" stroke="var(--nu-green)" stroke-width="2.4" stroke-linecap="round"/>' +
                '<path d="M20 27c3.5-3 7.5-3 12 0 4.5 3 8.5 3 12 0" fill="none" stroke="#e2a572" stroke-width="2.2" stroke-linecap="round"/>' +
                '<circle cx="32" cy="41.5" r="3" fill="#f7df88" stroke="#4a3b35" stroke-width="1.6"/>'
        },
        'game-4-1a-hygiene': {
            bg: '#fdecd8',
            svg:
                '<rect x="21" y="30" width="22" height="12" rx="5.5" fill="#f9cfd9" ' + STROKE + '/>' +
                '<circle cx="26" cy="23" r="3" fill="#fcf5eb" ' + STROKE + '/>' +
                '<circle cx="34" cy="20" r="2.3" fill="#f7df88" ' + STROKE + '/>' +
                '<circle cx="40" cy="24.5" r="3.2" fill="#fcf5eb" ' + STROKE + '/>'
        },
        'game-4-1b-care': {
            bg: '#fce9c9',
            svg:
                '<path d="M22 39c0-5.5 4-10 8-13 4 3 8 7.5 8 13a8 8 0 0 1-16 0z" fill="#f7df88" ' + STROKE + '/>' +
                '<path d="M36 22l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.2-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z" fill="#f4a384" stroke="#4a3b35" stroke-width="1.4" stroke-linejoin="round"/>'
        },
        'game-4-2-care': {
            bg: '#f9dfe6',
            svg:
                '<path d="M32 43s-11-6.5-11-14.2c0-3.8 3-6.8 6.6-6.8 2.1 0 3.7 1.1 4.4 2.4.7-1.3 2.3-2.4 4.4-2.4 3.6 0 6.6 3 6.6 6.8C43 36.5 32 43 32 43z" fill="#f6b4c6" ' + STROKE + '/>' +
                '<path d="M32 28v7M28.5 31.5h7" stroke="#fcf5eb" stroke-width="2.4" stroke-linecap="round"/>'
        },
        'game-5-3-consent': {
            bg: '#f5ebd6',
            svg:
                '<path d="M21 24a4 4 0 0 1 4-4h14a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4h-8l-5 4v-4h-1a4 4 0 0 1-4-4z" fill="#fcf5eb" ' + STROKE + '/>' +
                '<path d="M28 28.5c0-1.6 1.2-2.6 2.7-2.6 1.3 0 2.3.8 2.3 2 0 1.4-1.8 1.9-1.8 3.2" fill="none" stroke="var(--nu-green)" stroke-width="2" stroke-linecap="round"/>' +
                '<circle cx="31.2" cy="34.2" r="1.2" fill="var(--nu-green)"/>'
        },
        // Parent Portal extra cards & settings (distinct accent rings for clear contrast)
        'portal-photos': {
            bg: '#e0f2fe', ring: '#0284c7', ring2: '#7dd3fc',
            svg:
                '<rect x="19" y="24" width="26" height="18" rx="4" fill="#ffffff" ' + STROKE + '/>' +
                '<path d="M26 24l2.2-3.5h7.6L38 24" fill="#38bdf8" ' + STROKE + '/>' +
                '<circle cx="32" cy="33" r="5.5" fill="#0284c7" ' + STROKE + '/>' +
                '<circle cx="32" cy="33" r="2.2" fill="#e0f2fe"/>' +
                '<circle cx="40.5" cy="28" r="1.6" fill="#f59e0b"/>'
        },
        'portal-feedback': {
            bg: '#e8f5e9', ring: '#2e7d32', ring2: '#81c784',
            svg:
                '<path d="M20 24a4 4 0 0 1 4-4h16a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H29l-6 4.5V40h-1a2 2 0 0 1-2-2z" fill="#ffffff" ' + STROKE + '/>' +
                '<path d="M32 27.5c-1.2-1.4-3.3-1.4-4.3 0-.9 1.4-.2 3.2 4.3 6 4.5-2.8 5.2-4.6 4.3-6-1-1.4-3.1-1.4-4.3 0z" fill="#e11d48" stroke="#4a3b35" stroke-width="1.5"/>'
        },
        'setting-focus': {
            bg: '#e0e7ff', ring: '#4338ca', ring2: '#a5b4fc',
            svg:
                '<circle cx="32" cy="32" r="12" fill="#ffffff" ' + STROKE + '/>' +
                '<circle cx="32" cy="32" r="7.5" fill="#6366f1" ' + STROKE + '/>' +
                '<circle cx="32" cy="32" r="3.2" fill="#fbbf24" ' + STROKE + '/>'
        },
        'setting-idle': {
            bg: '#ccfbf1', ring: '#0f766e', ring2: '#5eead4',
            svg:
                '<circle cx="32" cy="33" r="13.5" fill="#ffffff" stroke="#0f3d3e" stroke-width="2"/>' +
                '<circle cx="32" cy="33" r="9.8" fill="#f0fdfa" stroke="#0f766e" stroke-width="1.4"/>' +
                '<path d="M32 21.5v2.2M32 42.3v2.2M20.5 33h2.2M41.3 33h2.2" stroke="#0f3d3e" stroke-width="1.6" stroke-linecap="round"/>' +
                '<polygon points="32,23.5 35.8,33 32,31.2 28.2,33" fill="#d97706" stroke="#1e293b" stroke-width="1.5" stroke-linejoin="round"/>' +
                '<polygon points="32,42.5 35.8,33 32,34.8 28.2,33" fill="#1e293b" stroke="#1e293b" stroke-width="1.5" stroke-linejoin="round"/>' +
                '<circle cx="32" cy="33" r="2.2" fill="#fbbf24" stroke="#1e293b" stroke-width="1.4"/>' +
                '<path d="M27.5 17.5a6.5 6.5 0 0 1 9 0" fill="none" stroke="#0f766e" stroke-width="2" stroke-linecap="round"/>'
        },
        'setting-fx': {
            bg: '#fef3c7', ring: '#d97706', ring2: '#fcd34d',
            svg:
                '<path d="M24 37c0-6 3-11 8-11s8 5 8 11l2.5 3h-21z" fill="#fbbf24" ' + STROKE + '/>' +
                '<path d="M29.5 41.5a2.8 2.8 0 0 0 5 0" fill="none" ' + STROKE + '/>' +
                '<circle cx="32" cy="23.5" r="2.2" fill="#d97706" stroke="#4a3b35" stroke-width="1.6"/>'
        },
        'guided': {
            bg: '#fce9c9',
            svg:
                '<circle cx="26" cy="27" r="4" fill="#fcd8be" ' + STROKE + '/>' +
                '<circle cx="37.5" cy="30" r="3.2" fill="#fcd8be" ' + STROKE + '/>' +
                '<path d="M19 42c.7-4.5 3.4-6.8 7-6.8s6.3 2.3 7 6.8z" fill="#f4a384" ' + STROKE + '/>' +
                '<path d="M32.5 42c.5-3.4 2.4-5 5-5s4.5 1.6 5 5z" fill="#f7df88" ' + STROKE + '/>'
        }
    };

    function svgHtml(key, size) {
        var s = size || 52;
        var item = ART[key];
        if (!item) return '';
        var ring = RING.replace('__BG__', item.bg);
        if (item.ring) ring = ring.replace('var(--nu-green)', item.ring);
        if (item.ring2) ring = ring.replace('#e2a572', item.ring2);
        return '<svg class="msi-badge-svg" width="' + s + '" height="' + s + '" viewBox="0 0 64 64" aria-hidden="true">' +
            ring + item.svg + '</svg>';
    }

    function imgHtml(src, size) {
        var s = size || 52;
        return '<img class="msi-badge-img" src="' + src + '" width="' + s + '" height="' + s + '" alt="" aria-hidden="true">';
    }

    function compassSvg(size) {
        var s = size || 24;
        return '<svg class="msi-compass-ico" width="' + s + '" height="' + s + '" viewBox="0 0 32 32" aria-hidden="true">' +
            '<circle cx="16" cy="16" r="14" fill="#ccfbf1" stroke="#0f766e" stroke-width="2.2"/>' +
            '<circle cx="16" cy="16" r="10.2" fill="#ffffff" stroke="#14b8a6" stroke-width="1.3"/>' +
            '<path d="M16 4.5v2M16 25.5v2M4.5 16h2M25.5 16h2" stroke="#0f3d3e" stroke-width="1.5" stroke-linecap="round"/>' +
            '<polygon points="16,6.8 19.6,16 16,14.2 12.4,16" fill="#f59e0b" stroke="#1e293b" stroke-width="1.2" stroke-linejoin="round"/>' +
            '<polygon points="16,25.2 19.6,16 16,17.8 12.4,16" fill="#1e293b" stroke="#1e293b" stroke-width="1.2" stroke-linejoin="round"/>' +
            '<circle cx="16" cy="16" r="2" fill="#fde047" stroke="#1e293b" stroke-width="1.2"/>' +
            '</svg>';
    }

    function setCompassHint(el, text, size) {
        if (!el) return;
        el.innerHTML = compassSvg(size || 22);
        var span = document.createElement('span');
        span.className = 'msi-hint-text';
        span.textContent = text || '';
        el.appendChild(span);
    }

    window.msiBadgeIcon = svgHtml;
    window.msiBadgeImg = imgHtml;
    window.msiCompassIcon = compassSvg;
    window.msiSetCompassHint = setCompassHint;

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
