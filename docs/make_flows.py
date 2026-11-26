"""Draws one interface-flow diagram per user task (docs/flow-T1.svg/png ... flow-T7, flow-legend).
Each screen is a landscape screenshot slot. Drop a screenshot at docs/fig/flows/<code>.png (e.g. T2-07.png)
and run again: the slot shows the picture instead of the placeholder.
Run: python -X utf8 docs/make_flows.py   (PNG step needs playwright + Chrome; set NOPNG=1 to skip)"""
import os, sys, base64, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_sitemap import S, INK, LINE, MUTED, OUT

SHOTS = os.path.join(OUT, 'fig', 'flows')
SW, SH, GAP, PER_ROW, LM = 220, 124, 110, 5, 70   # screen w/h, gap between screens, screens per row, left margin
ALT_H, STATE_H = 96, 120                           # space above (other ways in) / below (states) each screen
TYPE_C = {'Data-driven': '#1E6FD9', 'Event-driven': '#E8590C', 'Both': '#7B3FC4'}
DEFS = ('<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">'
        f'<path d="M0,0 L10,5 L0,10 z" fill="{INK}"/></marker>'
        '<marker id="ahd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">'
        '<path d="M0,0 L10,5 L0,10 z" fill="#2F9E44"/></marker></defs>')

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
  'Taps, 🔊 and the idle hint are events; game results are saved and the help fades as the child gets rounds right.',
  [[('T2-01', 'Home', 'tap Start'),
    ('T2-02', 'Contents', 'tap Module 2'),
    ('T2-03', 'Module 2: OK and Not OK Touch', 'tap 2-2 Traffic Light'),
    ('T2-04', 'Green Light 1 (page 1 of 6)', 'Next × 5'),
    ('T2-05', 'Red Light 2 (page 6 of 6)', 'Back, tap 🎮 Games')],
   [('T2-06', 'Games list: Module 2', 'tap the game'),
    ('T2-07', 'Game: scenario + 3 lights', 'tap a light'),
    ('T2-08', 'Feedback: correct ✓', 'Next … last round'),
    ('T2-10', 'Finish + reward ⭐', None)]],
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
  {'T4-01': ['Home topic card', 'Contents → Module 5'], 'T4-03': ['🎮 Games card on Module 5 (skips lesson)']},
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
  'PARENT ABOVE · CHILD BELOW: the saved setting is read every time Module 4 opens'),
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
    ('T7-03', 'Lesson: tapped line appears in the bar', 'tap ● Record'),
    ('T7-04', 'Recording…', 'tap ■ Stop'),
    ('T7-05', 'Saved: Listen / Delete / re-record', None)]],
  {'T7-01': ['Sidebar / bottom bar: Parent Portal → password → Voice'], 'T7-03': ['Contents → any module → lesson']},
  {'T7-01': ['Delete all recordings → confirm pop-up'], 'T7-03': ['Tap 🔊 on another line to bring it into the bar', 'Microphone blocked → explanation message'],
   'T7-05': ['✓ Finish → Recording Mode off, 🔊 plays parent voice']}, None),
]


def img(code):
    p = os.path.join(SHOTS, code + '.png')
    return 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode() if os.path.exists(p) else None


def screen(s, x, y, code, name):
    src = img(code)
    if src:
        s.p.append(f'<clipPath id="c{code}"><rect x="{x}" y="{y}" width="{SW}" height="{SH}" rx="8"/></clipPath>'
                   f'<image href="{src}" x="{x}" y="{y}" width="{SW}" height="{SH}" preserveAspectRatio="xMidYMin slice" clip-path="url(#c{code})"/>'
                   f'<rect x="{x}" y="{y}" width="{SW}" height="{SH}" rx="8" fill="none" stroke="{INK}" stroke-width="1.5"/>')
    else:
        s.p.append(f'<rect x="{x}" y="{y}" width="{SW}" height="{SH}" rx="8" fill="#F1F3F7" stroke="#9AA3B5" stroke-width="1.5" stroke-dasharray="6 4"/>')
        s.text(x + SW / 2, y + SH / 2 - 6, '📷 Screenshot', 13, 'middle', fill=MUTED)
        s.text(x + SW / 2, y + SH / 2 + 16, code, 16, 'middle', bold=True, fill=INK)
    s.p.append(f'<rect x="{x}" y="{y - 1}" width="58" height="22" rx="6" fill="{INK}"/>')
    s.text(x + 29, y + 15, code, 12, 'middle', bold=True, fill='#FFFFFF')
    s.box(x, y + SH + 6, SW, [name], '#FFFFFF', stroke='#FFFFFF', fs=13, bold=True, sw=0)


def label(s, cx, y, t, w=GAP - 8, fill=INK, fs=12, up=True):
    import textwrap
    ls = textwrap.wrap(t, max(8, int(w / (fs * 0.55))))
    if up: y -= (len(ls) - 1) * (fs + 3)   # grow upward so the last line stays just above the arrow
    for i, l in enumerate(ls):
        s.text(cx, y + i * (fs + 3), l, fs, 'middle', fill=fill)


def arrow(s, x1, y1, x2, y2, dashed=False):
    c = '#2F9E44' if dashed else INK
    s.p.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{c}" stroke-width="2"'
               + (' stroke-dasharray="6 4" marker-end="url(#ahd)"' if dashed else ' marker-end="url(#ah)"') + '/>')


def pill_h(t, w, fs=11):
    import textwrap
    return max(24, 14 + fs * 1.3 * len(textwrap.wrap(t, max(8, int((w - 16) / (fs * 0.55))))))


def pill(s, x, y, w, t, fill, stroke, fs=11):
    return s.box(x, y, w, [t], fill, stroke=stroke, fs=fs, minh=24)


def task(tid, title, user, kind, why, rows, alts, states, note):
    s = S(); s.p.append(DEFS)
    W = LM * 2 + PER_ROW * SW + (PER_ROW - 1) * GAP + 50  # room for the row-end connector label
    s.text(24, 38, f'{tid}  {title}', 24, bold=True)
    x = 24
    for t, c in ((user, '#495057'), (kind, TYPE_C[kind])):
        w = len(t) * 8 + 24
        s.p.append(f'<rect x="{x}" y="52" width="{w}" height="26" rx="13" fill="{c}"/>'); s.text(x + w / 2, 70, t, 13, 'middle', True, '#FFFFFF'); x += w + 8
    s.text(x + 6, 70, why, 13, fill=MUTED)
    y = 100
    for ri, row in enumerate(rows):
        sy = y + ALT_H
        for i, (code, name, act) in enumerate(row):
            sx = LM + i * (SW + GAP)
            screen(s, sx, sy, code, name)
            cur = sy - 10                                           # other ways in, stacked upward
            for j, a in enumerate(reversed(alts.get(code, []))):
                cur -= pill_h(a, SW - 20) + (6 if j else 0)
                ph = pill(s, sx + 10, cur, SW - 20, a, '#EBFBEE', '#2F9E44')
                if j == 0: arrow(s, sx + SW / 2, cur + ph, sx + SW / 2, sy - 2, True)
            cur = sy + SH + 56                                      # states / pop-ups below the name
            for st in states.get(code, []):
                cur += pill(s, sx + 6, cur, SW - 12, st, '#FFF4E6', '#E8590C') + 6
            if act:
                my = sy + SH / 2
                if i < len(row) - 1:
                    arrow(s, sx + SW + 4, my, sx + SW + GAP - 4, my); label(s, sx + SW + GAP / 2, my - 10, act)
        if ri < len(rows) - 1 and rows[ri][-1][2]:   # row continues: connector circle at the end and start
            last = LM + (len(row) - 1) * (SW + GAP) + SW
            arrow(s, last + 4, sy + SH / 2, last + 40, sy + SH / 2); label(s, last + 52, sy + SH / 2 + 32, rows[ri][-1][2], 96, up=False)
            for cx, cy in ((last + 52, sy + SH / 2), (LM - 40, y + ALT_H + ALT_H + STATE_H + SH + 40 + SH / 2)):
                s.p.append(f'<circle cx="{cx}" cy="{cy}" r="12" fill="#FFFFFF" stroke="{INK}" stroke-width="2"/>'); s.text(cx, cy + 5, 'A', 13, 'middle', True)
            arrow(s, LM - 28, y + ALT_H * 2 + STATE_H + SH + 40 + SH / 2, LM - 4, y + ALT_H * 2 + STATE_H + SH + 40 + SH / 2)
        y = sy + SH + STATE_H + 40
        if note and ri == 0:
            s.p.append(f'<line x1="{LM}" y1="{y - 8}" x2="{W - LM}" y2="{y - 8}" stroke="{LINE}" stroke-dasharray="3 5"/>')
            s.text(W / 2, y + 12, note, 13, 'middle', True, MUTED)
    legend(s, 24, y + 10)
    h = y + 50
    return s.out(f'flow-{tid}.svg', W, h), W, h


def legend(s, x, y):
    arrow(s, x, y + 10, x + 44, y + 10); s.text(x + 52, y + 15, 'Main path (label = what the user does)', 13)
    arrow(s, x + 330, y + 10, x + 374, y + 10, True); s.text(x + 382, y + 15, 'Other way in', 13)
    pill(s, x + 500, y, 150, 'State / pop-up', '#FFF4E6', '#E8590C', 12)
    s.p.append(f'<rect x="{x + 670}" y="{y}" width="40" height="24" rx="4" fill="#F1F3F7" stroke="#9AA3B5" stroke-dasharray="4 3"/>')
    s.text(x + 718, y + 17, 'Screenshot slot (file: docs/fig/flows/<code>.png)', 13)


def global_nav():
    """One-page legend of the routes that work from almost every screen."""
    s = S(); s.p.append(DEFS); W = 1300
    s.text(24, 38, 'Global navigation: works from almost every screen', 24, bold=True)
    s.text(24, 62, 'Drawn once here instead of on every flow. Each task flow shows only its own extra ways in.', 13, fill=MUTED)
    screen(s, 24, 90, 'G-01', 'Sidebar (desktop) / bottom bar (phone) + breadcrumb')
    rows = [('Home', 'Back to the Home screen'), ('Contents', 'List of the 5 modules'),
            ('Parent Portal', 'Asks for the parent password, then opens the portal'),
            ('Breadcrumb', 'Home › Module › Topic › Page 2 of 5: tap any level to jump back'),
            ('← Back button', 'One step back, on every page'), ('Phone / browser Back', 'One step back inside the app, never exits'),
            ('Cancel / tap outside', 'Closes any pop-up'), ('🌐 Language', 'EN / BM / 中文 on any screen'),
            ('Calm button', 'Floats on lesson pages, opens a breathing screen'),
            ('Gentle hint', 'No tap for a while → screen blurs, next step highlighted, says "Tap here"')]
    for i, (k, v) in enumerate(rows):
        yy = 90 + i * 38
        s.box(320, yy, 220, [k], '#E3E7F5', stroke='#3F51B5', fs=13, bold=True, minh=30)
        s.text(556, yy + 20, v, 14)
    h = 90 + len(rows) * 38 + 20
    return s.out('flow-legend.svg', W, h), W, h


if __name__ == '__main__':
    outs = [(global_nav(), 'flow-legend')] + [(task(*t), f'flow-{t[0]}') for t in TASKS]
    if not os.environ.get('NOPNG'):
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            br = p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
            for (svg, w, h), name in outs:
                pg = br.new_page(viewport={'width': int(w), 'height': int(h)}, device_scale_factor=2)
                pg.set_content(f'<body style="margin:0">{svg}</body>'); pg.screenshot(path=os.path.join(OUT, name + '.png')); pg.close()
            br.close()
    print('done', len(outs))
