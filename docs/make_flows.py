"""Draws one interface-flow diagram per user task: docs/flow-legend.png and docs/flow-T1.png ... flow-T7.png.
Screens come from docs/fig/flows/<code>.png (e.g. T2-07.png); a missing one shows a placeholder.
Style follows the app: cream paper, deep green, Manrope + DM Sans from app/fonts.
Run: python -X utf8 docs/make_flows.py   (needs playwright + Chrome)"""
import os, html, json, pathlib, tempfile

OUT = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(OUT, 'fig', 'flows')

# Each task: rows of steps. step = (code, screen name, action to the next step or None).
# alts = other ways into a screen (drawn dashed, green, above it). states = pop-ups / in-between states (orange, below it).
# note = a line drawn between rows (used for T5, where the parent's setting changes the child's flow).
TASKS = [
 ('T1', 'First-run setup', 'Parent', 'Data-driven',
  'Answers are saved on the device and decide the topics and voice the child gets.',
  [[('T1-01', 'Who is setting this up? (+ language)', 'tap Parent / Guardian / Teacher'),
    ('T1-02', 'Setup form: password, child, voice, hide topic', 'tap Start'),
    ('T1-03', 'Parent Portal + "Before your child starts" checklist', 'tap Start learning'),
    ('T1-04', 'Home, ready for the child', None)]],
  {'T1-02': ['"Change" button goes back to the role step'], 'T1-03': ['Later: Parent Portal → Topics / Voice to change answers']},
  {'T1-01': ['Tap Myself → confirm → form without password → Home'],
   'T1-02': ['Passwords do not match → error (T1-02b)', 'Child or voice not picked → error'],
   'T1-04': ['Toast: "All set! You can hand the device to your child."']}, None),
 ('T2', 'Traffic Light lesson + "Green, Yellow or Red?" game', 'Child', 'Both',
  'Taps, the speaker button and the idle hint are events; game results are saved and the help fades as the child gets rounds right.',
  [[('T2-01', 'Home', 'tap Start'),
    ('T2-02', 'Contents', 'tap Module 2'),
    ('T2-03', 'Module 2: OK and Not OK Touch', 'tap 2-2 Traffic Light'),
    ('T2-04', 'Green Light 1 (page 1 of 6)', 'Next × 5'),
    ('T2-05', 'Red Light 2 (page 6 of 6)', 'Back, tap Games')],
   [('T2-06', 'Games list: Module 2', 'tap the game'),
    ('T2-07', 'Game: scenario + 3 lights', 'tap a light'),
    ('T2-08', 'Feedback: correct', 'Next … last round'),
    ('T2-10', 'Finish + reward', None)]],
  {'T2-02': ['Sidebar / bottom bar: Contents'],
   'T2-03': ['Home topic card (skips Contents)', 'Breadcrumb: Module 2']},
  {'T2-03': ['Topic 2-3 opens its own scenario practice page (not this game)'],
   'T2-07': ['First time: worked example "Watch first" (T2-07a)', 'No tap for a while → gentle hint (T2-11)'],
   'T2-08': ['Wrong once → hint, try again (T2-09)', 'Wrong twice → right answer shown (T2-09b)']}, None),
 ('T3', 'Calm Down Tools → Deep Breathing', 'Child', 'Event-driven',
  'A timer drives breathe in / hold / out with voice; Start and Stop are taps. No stored data needed.',
  [[('T3-01', 'Module 3: My Feelings', 'tap 3-4 Calm Down Tools'),
    ('T3-02', 'Deep Breathing (ready)', 'tap Start'),
    ('T3-03', 'Breathing in progress', 'Next'),
    ('T3-04', 'Grounding 5-4-3-2-1', None)]],
  {'T3-01': ['Home topic card: My Feelings', 'Contents → Module 3'],
   'T3-02': ['Floating Calm button on any lesson page', 'Breadcrumb: Calm Down Tools']},
  {'T3-03': ['Tap Stop → pauses', 'Reduce motion on → no animation, voice only']}, None),
 ('T4', 'My Circles lesson + practice game', 'Child', 'Both',
  'Tap-to-place gives instant feedback (event); the level reached and results are saved for the Learning Report (data).',
  [[('T4-01', 'Module 5: People and Boundaries', 'tap 5-1 Kinds of People'),
    ('T4-02', 'My Circles lesson', 'Next'),
    ('T4-03', 'Practice: Level 1', 'tap person, tap circle'),
    ('T4-04', 'Wrong circle: "Try again!"', 'tap the right circle × 4'),
    ('T4-05', 'Level 1 complete → Next level', None)]],
  {'T4-01': ['Home topic card', 'Contents → Module 5'], 'T4-03': ['Games card on Module 5 (skips the lesson)']},
  {'T4-05': ['Levels 2 and 3 follow the same steps']}, None),
 ('T5', 'Lock a topic "With parent" → child meets the password gate', 'Parent + Child', 'Both',
  'The stored topic setting changes what the child\'s tap does: it opens a password gate instead of the lesson.',
  [[('T5-01', 'Enter Password pop-up', 'correct password'),
    ('T5-02', 'Parent Portal', 'tap Topics'),
    ('T5-03', 'Topics: Changes for Boys = With parent', None)],
   [('T5-04', 'Module 4: Growing Up', 'child taps Changes for Boys'),
    ('T5-05', 'Learn together: password gate', 'correct password'),
    ('T5-07', 'Lesson opens: Voice Changes', None)]],
  {'T5-01': ['Sidebar / bottom bar: Parent Portal (any screen)'], 'T5-04': ['Contents → Module 4', 'Home topic card']},
  {'T5-01': ['Wrong password → error'], 'T5-03': ['Set to Hide → topic not shown (T5-06)'],
   'T5-05': ['Cancel / tap outside → back to Module 4', 'Wrong password → error']},
  'The saved setting is read every time Module 4 opens'),
 ('T6', 'Find the weak topic in the Learning Report', 'Parent', 'Data-driven',
  'Every number and picture on this page is built from the child\'s saved progress.',
  [[('T6-01', 'Parent Portal', 'tap Learning Report'),
    ('T6-02', 'Learning Progress: time, days, topics, accuracy', 'scroll'),
    ('T6-03', 'Needs practice + most-missed questions', None)]],
  {'T6-01': ['Sidebar / bottom bar: Parent Portal → password']},
  {'T6-02': ['No data yet → empty report (T6-04)'], 'T6-03': ['Reset progress → confirm pop-up (T6-05)']}, None),
 ('T7', 'Record your own voice for a lesson line', 'Parent', 'Both',
  'Record / Stop are microphone events; the recording is saved and replaces the computer voice for that line.',
  [[('T7-01', 'Voice settings', 'turn on Recording Mode'),
    ('T7-02', 'Recording Mode on', 'open any lesson'),
    ('T7-03', 'Lesson: tapped line appears in the bar', 'tap Record'),
    ('T7-04', 'Recording…', 'tap Stop'),
    ('T7-05', 'Saved: Listen / Delete / re-record', None)]],
  {'T7-01': ['Sidebar / bottom bar: Parent Portal → password → Voice'], 'T7-03': ['Contents → any module → lesson']},
  {'T7-01': ['Delete all recordings → confirm pop-up'], 'T7-03': ['Tap the speaker on another line to bring it into the bar', 'Microphone blocked → explanation message'],
   'T7-05': ['Finish → Recording Mode off, lessons play the parent voice']}, None),
]



# ---------------------------------------------------------------- rendering
# Each diagram is laid out as HTML (the app's own fonts and colours), the path is drawn after layout,
# and Chrome saves it as a PNG at 2x for slides and the report.

ICONS = {  # authored 24px stroke icons, one weight
    'tap': '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v4.5A6.5 6.5 0 0 1 11.5 21h-.6a6 6 0 0 1-5-2.7L3.6 14.8a1.6 1.6 0 0 1 2.6-1.9L9 15.5"/>',
    'enter': '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M3 12h11m-4-4 4 4-4 4"/>',
    'note': '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5m0 3.5v.01"/>',
    'data': '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>',
    'event': '<path d="M13 2.5 4.5 13.5H11l-1 8 8.5-11H12z"/>',
    'person': '<circle cx="12" cy="7.5" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    'camera': '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
    'home': '<path d="M3.5 10.5 12 4l8.5 6.5V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z"/>',
    'list': '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    'users': '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6"/>',
    'crumbs': '<path d="m4 7 5 5-5 5M11 7l5 5-5 5"/><path d="M19 7v10"/>',
    'back': '<path d="M20 12H4m6-6-6 6 6 6"/>',
    'phone': '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
    'close': '<path d="M6 6l12 12M18 6 6 18"/>',
    'globe': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
    'flower': '<circle cx="12" cy="12" r="2.5"/><path d="M12 9.5C9 7 9.5 3 12 3s3 4 0 6.5zM12 14.5c3 2.5 2.5 6.5 0 6.5s-3-4 0-6.5zM9.5 12C7 15 3 14.5 3 12s4-3 6.5 0zM14.5 12c2.5-3 6.5-2.5 6.5 0s-4 3-6.5 0z"/>',
    'hint': '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
}
TYPES = {'Data-driven': ('#dbe8e6', '#1d5559', ['data']), 'Event-driven': ('#f6e3d6', '#8a4f12', ['event']),
         'Both': ('#ece3ef', '#5a3a6b', ['event', 'data'])}
FONTS = pathlib.Path(OUT).parent / 'app' / 'fonts'


def ic(name, size=18):
    return (f'<svg class="ic" width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            f'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICONS[name]}</svg>')


def esc(t): return html.escape(t)


CSS = """
@font-face{font-family:Manrope;font-weight:700;src:url(%(f)s/manrope-700.ttf)}
@font-face{font-family:Manrope;font-weight:800;src:url(%(f)s/manrope-800.ttf)}
@font-face{font-family:'DM Sans';font-weight:400;src:url(%(f)s/dmsans-400.ttf)}
@font-face{font-family:'DM Sans';font-weight:700;src:url(%(f)s/dmsans-700.ttf)}
:root{--ink:#293e38;--muted:#5d6e67;--green:#285d4f;--bg:#fafbf7;--line:#e3e7df;--soft:#edf3e9;--sage:#b9c9b4;
 --peach:#fbeee4;--peach-line:#ecc9ad;--peach-ink:#7a4413;--W:300px;--G:156px;--side:175px}
*{box-sizing:border-box;margin:0}
body{background:var(--bg);font-family:'DM Sans',sans-serif;color:var(--ink)}
#c{position:relative;--N:5;width:max(1500px,calc(var(--side)*2 + var(--W)*var(--N) + var(--G)*(var(--N) - 1)));padding:56px var(--side) 40px;background:var(--bg)}
.ic{flex:none;display:block}
header{display:flex;gap:28px;align-items:center;margin-bottom:34px}
.tid{width:104px;height:104px;border-radius:28px;background:var(--green);color:#fff;font:800 44px/1 Manrope;display:grid;place-items:center;letter-spacing:-1px;flex:none}
h1{font:800 40px/1.15 Manrope;letter-spacing:-.8px;text-wrap:balance;max-width:1500px}
.meta{display:flex;gap:10px;align-items:center;margin-top:14px;flex-wrap:wrap}
.chip{display:inline-flex;gap:8px;align-items:center;padding:7px 14px 7px 11px;border-radius:999px;font:700 16px/1 'DM Sans'}
.who{background:#fff;border:1.5px solid var(--line);color:var(--ink)}
.why{font-size:18px;color:var(--muted);margin-left:8px;max-width:75ch;line-height:1.4}
.row{display:grid;grid-template-columns:repeat(var(--N),var(--W));grid-template-rows:repeat(5,auto);column-gap:var(--G);position:relative;margin-top:26px}
.lane{display:flex;gap:8px;align-items:center;position:absolute;left:calc(var(--side)*-1 + 18px);top:var(--alt);
 font:800 18px/1 Manrope;color:var(--green);writing-mode:vertical-rl;transform:rotate(180deg);height:150px;justify-content:center}
.step{display:grid;grid-template-rows:subgrid;grid-row:1 / span 5}
.alts{display:flex;flex-direction:column;justify-content:flex-end;gap:8px;padding-bottom:16px;position:relative}
.alt{display:flex;gap:8px;align-items:flex-start;background:var(--soft);border:1.5px solid var(--sage);color:var(--green);
 border-radius:12px;padding:8px 11px;font:700 14px/1.3 'DM Sans'}
.alt .ic{margin-top:1px}
.alts.has::after{content:"";position:absolute;left:50%;bottom:0;height:16px;border-left:2px dashed var(--sage)}
.frame{position:relative;background:var(--ink);border-radius:14px;padding:7px;box-shadow:0 14px 28px -10px rgba(41,62,56,.35),0 2px 4px rgba(41,62,56,.12)}
.screen{border-radius:8px;overflow:hidden;aspect-ratio:1366/768;background:#fff}
.screen img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.ph{height:100%;display:grid;place-content:center;justify-items:center;gap:6px;color:var(--muted);font:700 15px 'DM Sans';background:#f1f4ee}
.base{height:10px;margin:0 -14px;background:#d3dccf;border-radius:0 0 12px 12px;position:relative}
.base::after{content:"";position:absolute;left:50%;top:0;width:54px;height:4px;margin-left:-27px;background:#bfcab9;border-radius:0 0 4px 4px}
.stone{position:absolute;left:-20px;top:-20px;width:46px;height:46px;border-radius:50%;background:var(--green);color:#fff;
 font:800 20px/1 Manrope;display:grid;place-items:center;border:4px solid var(--bg);z-index:2}
figcaption{margin-top:16px;font:800 17px/1.3 Manrope;text-wrap:balance}
figcaption small{display:block;font:700 13px/1 'DM Sans';color:var(--muted);margin-top:6px;letter-spacing:.3px}
.states{display:flex;flex-direction:column;gap:8px;margin-top:12px}
.state{display:flex;gap:8px;align-items:flex-start;background:var(--peach);border:1.5px solid var(--peach-line);color:var(--peach-ink);
 border-radius:12px;padding:8px 11px;font:400 14px/1.35 'DM Sans'}
.state .ic{margin-top:1px}
#paths{position:absolute;inset:0;pointer-events:none;overflow:visible}
.act{position:absolute;transform:translate(-50%,-50%);display:flex;gap:7px;align-items:center;max-width:150px;
 background:var(--bg);color:var(--green);font:700 15px/1.25 'DM Sans';padding:6px 8px;border-radius:10px;text-align:left}
.act.turn{max-width:150px}
.bridge{display:flex;gap:10px;align-items:center;margin:30px 0 0;padding:12px 18px;border-radius:14px;background:#dbe8e6;color:#1d5559;font:700 16px 'DM Sans';width:max-content}
footer{display:flex;gap:34px;align-items:center;margin-top:44px;padding-top:22px;border-top:1.5px solid var(--line);font-size:15px;color:var(--muted)}
footer{flex-wrap:wrap;row-gap:14px}footer .k{display:flex;gap:10px;align-items:center;white-space:nowrap}
footer .alt,footer .state{padding:5px 10px}
footer .stone{position:static;width:34px;height:34px;font-size:15px;border-width:0}
footer .src{margin-left:auto}
/* global navigation sheet */
.nav{display:grid;grid-template-columns:720px 1fr;gap:70px;align-items:start}
.routes{display:grid;grid-template-columns:1fr 1fr;gap:14px 18px}
.route{display:flex;gap:14px;align-items:flex-start;background:#fff;border:1.5px solid var(--line);border-radius:16px;padding:16px 18px}
.route .ib{width:42px;height:42px;border-radius:12px;background:var(--soft);color:var(--green);display:grid;place-items:center;flex:none}
.route b{font:800 17px/1.25 Manrope;display:block}
.route span{font-size:15px;color:var(--muted);line-height:1.4;display:block;margin-top:4px}
"""

JS = """
async () => {
  await document.fonts.ready;
  const c = document.getElementById('c'), svg = document.getElementById('paths'), cr = c.getBoundingClientRect();
  svg.setAttribute('width', cr.width); svg.setAttribute('height', cr.height);
  const R = el => { const r = el.getBoundingClientRect(); return {l:r.left-cr.left, r:r.right-cr.left, t:r.top-cr.top, b:r.bottom-cr.top, cy:(r.top+r.bottom)/2-cr.top, cx:(r.left+r.right)/2-cr.left}; };
  const NS = 'http://www.w3.org/2000/svg';
  for (const [a, b, label, turn] of window.LINKS) {
    const A = R(document.querySelector(`[data-code="${a}"] .frame`)), B = R(document.querySelector(`[data-code="${b}"] .frame`));
    let d;
    if (turn) {                       // U-turn down to the next row, on the side the row ends
      const right = turn === 'right', x = right ? A.r + 6 : A.l - 6, bulge = right ? 104 : -104;
      d = `M${x},${A.cy} C${x+bulge},${A.cy} ${x+bulge},${B.cy} ${x},${B.cy}`;
    } else {
      const fwd = B.l > A.l, x1 = fwd ? A.r + 8 : A.l - 8, x2 = fwd ? B.l - 10 : B.r + 10, m = (x1 + x2) / 2;
      d = `M${x1},${A.cy} C${m},${A.cy-34} ${m},${A.cy+34} ${x2},${B.cy}`;
    }
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#285d4f'); p.setAttribute('stroke-width', '4.5');
    p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-dasharray', '0 11'); svg.appendChild(p);
    const L = p.getTotalLength(), e = p.getPointAtLength(L), e0 = p.getPointAtLength(L - 12);
    const ang = Math.atan2(e.y - e0.y, e.x - e0.x) * 180 / Math.PI, h = document.createElementNS(NS, 'path');
    h.setAttribute('d', 'M-9,-8 L3,0 L-9,8'); h.setAttribute('fill', 'none'); h.setAttribute('stroke', '#285d4f'); h.setAttribute('stroke-width', '4');
    h.setAttribute('stroke-linecap', 'round'); h.setAttribute('stroke-linejoin', 'round');
    h.setAttribute('transform', `translate(${e.x},${e.y}) rotate(${ang})`); svg.appendChild(h);
    if (label) {
      const mid = p.getPointAtLength(L / 2), t = document.createElement('div');
      t.className = 'act' + (turn ? ' turn' : ''); t.innerHTML = window.TAP + '<span>' + label + '</span>';
      t.style.left = mid.x + 'px'; t.style.top = (turn ? mid.y : mid.y - 34) + 'px'; c.appendChild(t);
    }
  }
}
"""


def shot_html(code):
    p = pathlib.Path(SHOTS) / (code + '.png')
    if p.exists():
        return f'<img src="{p.as_uri()}" alt="">'
    return f'<div class="ph">{ic("camera", 26)}<span>Screenshot {esc(code)}</span></div>'


def step_html(code, name, n, alts, states, col, alt_h):
    a = ''.join(f'<div class="alt">{ic("enter", 16)}<span>{esc(x)}</span></div>' for x in alts)
    s = ''.join(f'<div class="state">{ic("note", 16)}<span>{esc(x)}</span></div>' for x in states)
    return (f'<figure class="step" data-code="{code}" style="grid-column:{col}">'
            f'<div class="alts{" has" if alts else ""}" style="--alt:{alt_h}px">{a}</div>'
            f'<div class="frame"><span class="stone">{n}</span><div class="screen">{shot_html(code)}</div></div><div class="base"></div>'
            f'<figcaption>{esc(name)}<small>{esc(code)}</small></figcaption><div class="states">{s}</div></figure>')


def legend_html():
    return (f'<footer><div class="k"><span class="stone">1</span>Step order</div>'
            f'<div class="k"><svg width="70" height="14"><path d="M4,7 H58" stroke="#285d4f" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="0 11"/>'
            f'<path d="M55,1 L64,7 L55,13" fill="none" stroke="#285d4f" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>What the user does next</div>'
            f'<div class="k"><span class="alt">{ic("enter", 16)}Another way in</span></div>'
            f'<div class="k"><span class="state">{ic("note", 16)}In-between state or pop-up</span></div>'
            f'<div class="src">My Safety Island · screens captured at 1366 × 768</div></footer>')


def page(body, links=(), N=5):
    return (f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS.replace("%(f)s", FONTS.as_uri())}</style></head><body>'
            f'<div id="c" style="--N:{N}">{body}<svg id="paths"></svg></div>'
            f'<script>window.LINKS={json.dumps(list(links))};window.TAP={json.dumps(ic("tap", 17))}</script></body></html>')


def task(tid, title, user, kind, why, rows, alts, states, note):
    bg, fg, icons = TYPES[kind]
    head = (f'<header><div class="tid">{tid}</div><div><h1>{esc(title)}</h1><div class="meta">'
            f'<span class="chip who">{ic("person", 17)}{esc(user)}</span>'
            f'<span class="chip" style="background:{bg};color:{fg}">{"".join(ic(i, 17) for i in icons)}{esc(kind)}</span>'
            f'<p class="why">{esc(why)}</p></div></div></header>')
    lanes = user.split(' + ') if note else None
    body, links, n = head, [], 0
    N = max(len(r) for r in rows)
    for ri, row in enumerate(rows):
        rev = ri % 2 == 1 and not lanes             # snake: every second row runs right to left
        alt_h = max([0] + [len(alts.get(c, [])) for c, _, _ in row]) * 50 + 12
        cells = ''
        for i, (code, name, act) in enumerate(row):
            n += 1
            cells += step_html(code, name, n, alts.get(code, []), states.get(code, []), N - i if rev else i + 1, alt_h)
            if act and i < len(row) - 1:
                links.append((code, row[i + 1][0], esc(act), None))
        lane = f'<div class="lane" style="--alt:{alt_h}px">{ic("person", 16)}{esc(lanes[ri])}</div>' if lanes else ''
        body += f'<section class="row" style="--alt:{alt_h}px">{lane}{cells}</section>'
        if ri < len(rows) - 1:
            if lanes:
                body += f'<div class="bridge">{ic("data", 20)}{esc(note)}</div>'
            elif row[-1][2]:
                links.append((row[-1][0], rows[ri + 1][0][0], esc(row[-1][2]), 'left' if rev else 'right'))
    return page(body + legend_html(), links, N)


NAV = [('home', 'Home', 'Back to the Home screen from anywhere'), ('list', 'Contents', 'The five modules'),
       ('users', 'Parent Portal', 'Asks for the parent password, then opens the portal'),
       ('crumbs', 'Breadcrumb', 'Home › Module › Topic › Page 2 of 5. Tap any level to jump back'),
       ('back', 'Back button', 'One step back, on every page'), ('phone', 'Phone or browser Back', 'One step back inside the app, never leaves it'),
       ('close', 'Cancel or tap outside', 'Closes any pop-up'), ('globe', 'Language', 'English, Bahasa Melayu or 中文 on any screen'),
       ('flower', 'Calm button', 'Floats on lesson pages and opens a breathing screen'),
       ('hint', 'Gentle hint', 'After a quiet spell the screen softens and the next step says "Tap here"')]


def global_nav():
    head = ('<header><div class="tid">' + ic('crumbs', 46).replace('class="ic"', 'class="ic" style="color:#fff"') + '</div><div><h1>Getting around: works from almost every screen</h1>'
            '<div class="meta"><p class="why" style="margin:0">Drawn once here, so each task flow only shows its own extra ways in.</p></div></div></header>')
    routes = ''.join(f'<div class="route"><div class="ib">{ic(i, 22)}</div><div><b>{esc(k)}</b><span>{esc(v)}</span></div></div>' for i, k, v in NAV)
    shot = (f'<figure class="navshot" data-code="G-01"><div class="frame"><div class="screen">{shot_html("G-01")}</div></div><div class="base"></div>'
            f'<figcaption>Sidebar on a laptop, bottom bar on a phone, breadcrumb on top<small>G-01</small></figcaption></figure>')
    return page(head + f'<div class="nav">{shot}<div class="routes">{routes}</div></div>')


if __name__ == '__main__':
    from playwright.sync_api import sync_playwright
    jobs = [('flow-legend', global_nav())] + [(f'flow-{t[0]}', task(*t)) for t in TASKS]
    tmp = pathlib.Path(tempfile.mkdtemp())
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
        for name, doc in jobs:
            f = tmp / (name + '.html'); f.write_text(doc, encoding='utf-8')
            pg = br.new_page(viewport={'width': 2400, 'height': 1200}, device_scale_factor=2)
            pg.goto(f.as_uri()); pg.evaluate(JS)
            pg.locator('#c').screenshot(path=os.path.join(OUT, name + '.png')); pg.close()
        br.close()
    print('done', len(jobs))
