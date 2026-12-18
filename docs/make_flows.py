"""Draws one interface-flow diagram per user task: docs/flow-legend.png, flow-T1.png ... flow-T9.png and flow-C1.png ... flow-C3.png (the tasks tested on 16 Dec 2026).
Screens come from docs/fig/flows/<code>.png (e.g. T2-07.png); a missing one shows a placeholder.
Style follows the app: cream paper, deep green, Manrope + DM Sans from app/fonts.
Run: python -X utf8 docs/make_flows.py   (needs playwright + Chrome)"""
import os, html, json, pathlib, tempfile

OUT = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(OUT, 'fig', 'flows')

# Each task: rows of steps. step = (code, screen name, action to the next step or None).
# alts = other ways into a screen (drawn dashed, green, above it). states = pop-ups / in-between states (orange, below it).
# note = a line drawn between rows (used for T7, where the parent's setting changes the child's flow).
# The report numbers the tasks differently from the screenshot codes: RENUMBER maps a code's task (T1..T6) to the label shown.
RENUMBER = {}
def L(t): return RENUMBER.get(t, t)
STRIP_CODE = __import__('re').compile(r'\s*\([TC]\d-\d+\w?\)')
def sc(x): return STRIP_CODE.sub('', x)

TASKS = [
 ('T1', 'First-run setup', 'Parent', 'Data-driven',
  'The answers are saved on the device, and they decide which topics, voice and help level the child gets from then on.',
  [[('T1-01', 'Step 1: Who is setting this up? (+ language)', 'tap Parent'),
    ('T1-02', 'Step 2: password, child, voice, learning profile, hide topic', 'tap Start'),
    ('T1-03', 'Parent Portal: "Before your child starts"', 'tap Start learning'),
    ('T1-04', 'Home, ready for the child', None)]],
  {'T1-02': ['"Change" goes back to step 1'], 'T1-03': ['Later: Parent Portal → Topics / Voice to change answers']},
  {'T1-01': ['Tap Myself → confirm → setup without a password'],
   'T1-02': ['Passwords do not match → error, stays on the form (T1-02b)', 'Child or voice not picked → error'],
   'T1-04': ['Toast: "All set! You can hand the device to your child."']}, None),
 ('T2', 'Traffic Light lesson + "Green, Yellow or Red?" game', 'Child', 'Both',
  'Taps, the speaker buttons and the gentle hint are events; each answer is saved, and the Learning Report shows the misses.',
  [[('T2-01', 'Home', 'tap Contents'),
    ('T2-02', 'Contents', 'tap OK and Not OK Touch'),
    ('T2-03', 'Module 2: OK and Not OK Touch', 'tap The Touch Traffic Light'),
    ('T2-04', 'Green Light Touch (page 1 of 6)', 'Next through 6 pages'),
    ('T2-05', 'Red Light Touch (page 6 of 6)', 'breadcrumb, tap Games')],
   [('T2-06', 'Games: OK and Not OK Touch', 'tap Green, Yellow or Red?'),
    ('T2-07', 'Game: a scene + 3 lights', 'tap the right light'),
    ('T2-08', 'Feedback: "Yes!" + Next', 'Next … round 5'),
    ('T2-10', 'Well done! Game finished', None)]],
  {'T2-02': ['Sidebar: Contents'],
   'T2-03': ['Home topic card (skips Contents)', 'Breadcrumb module menu'],
   'T2-06': ['Module 2 → Games card (skips the lesson)']},
  {'T2-03': ['2-3 "Green, Yellow or Red?" topic opens a scenario page, not this game'],
   'T2-07': ['First time: worked example "Watch first" (T2-07a)', 'No tap for a while → gentle hint "Tap here" (T2-11)'],
   'T2-08': ['Wrong once → hint, try again (T2-09)', 'Wrong twice → right answer shown (T2-09b)']}, None),
 ('T3', 'Calm down with Balloon Breath', 'Child', 'Event-driven',
  'Blowing into the mic (or pressing and holding) fills the balloon live, and a timer paces breathe in / blow. Nothing is recorded or saved.',
  [[('T3-01', 'Module 3: My Feelings', 'tap Calm Down Tools'),
    ('T3-02', 'Deep Breathing tool (flower)', 'tap Use my breath'),
    ('T3-03', 'Balloon Breath: Balloons 0', 'tap Start microphone'),
    ('T3-04', 'Blow (or hold): balloon grows', 'keep blowing ~4 s'),
    ('T3-05', 'Balloon full: Balloons 1 + praise', None)]],
  {'T3-01': ['Home topic card: My Feelings', 'Contents → Module 3'],
   'T3-02': ['Calm button (any page) → Take a break → Use my breath (T3-06)']},
  {'T3-03': ['Mic blocked or missing → "press and hold the balloon" instead'],
   'T3-04': ['Stop → mic off', '"Back to the flower" returns to the timed flower'],
   'T3-05': ['Reduce motion / Focus Mode → no floating animation']}, None),
 ('T4', 'My Circles lesson + practice game', 'Child', 'Both',
  'Tapping a circle gives instant feedback (event); every answer is saved for the Learning Report, and levels unlock in order (data).',
  [[('T4-01', 'Module 5: People and Boundaries', 'tap Kinds of People I Know'),
    ('T4-02', 'My Circles lesson (1 of 5 circles)', 'Next × 4, then Practice'),
    ('T4-03', 'Practice: Level 1 of 3', 'tap a circle'),
    ('T4-04', 'Wrong circle: "Try again!"', 'tap the right circle, Next'),
    ('T4-05', 'Level 1 complete → Next level', None)]],
  {'T4-01': ['Home topic card', 'Contents → Module 5'], 'T4-03': ['Module 5 → Games card → Who Is It? (a related sort game)']},
  {'T4-04': ['Wrong twice → the right circle is outlined'], 'T4-05': ['Levels 2 and 3 add more circles; same steps']}, None),
 ('T7', 'Lock a topic "With parent" → child meets the password gate', 'Parent + Child', 'Both',
  'The saved topic setting changes what the child\'s tap does: it opens a password gate instead of the lesson.',
  [[('T7-01', 'Enter Password pop-up', 'correct password'),
    ('T7-02', 'Parent Portal', 'tap Topics'),
    ('T7-03', 'Topics: Changes for Boys = With parent', None)],
   [('T7-04', 'Module 4: Growing Up (topic tagged "With parent")', 'child taps Changes for Boys'),
    ('T7-05', 'Learn together: password gate', 'parent types password'),
    ('T7-07', 'Lesson opens: Voice Changes', None)]],
  {'T7-01': ['Sidebar: Parent Portal (any screen)'], 'T7-04': ['Contents → Growing Up', 'Home topic card']},
  {'T7-01': ['Wrong password → "Incorrect password!" (T7-01b)'], 'T7-03': ['Set to Hide → topic not shown at all (T7-06)'],
   'T7-05': ['Cancel → back to Module 4']},
  'The saved setting is read every time Module 4 opens'),
 ('T8', 'Find the weak topic in the Learning Report', 'Parent', 'Data-driven',
  'Every number and picture on this page is built from the child\'s saved progress and answers.',
  [[('T8-01', 'Parent Portal', 'tap Learning Report'),
    ('T8-02', 'Learning Progress: time, days, topics, accuracy, needs more practice', 'scroll'),
    ('T8-03', 'Progress per topic, with quiz accuracy', None)]],
  {'T8-01': ['Sidebar: Parent Portal → password']},
  {'T8-02': ['No data yet → "Doing well — nothing flagged yet." (T8-04)'], 'T8-03': ['Reset progress → "Are you sure?" (T8-05)']}, None),
 ('T9', 'Record your own voice for a lesson line', 'Parent', 'Both',
  'Record / Stop are microphone events; the recording is saved on the device and replaces the computer voice for that line.',
  [[('T9-01', 'Voice settings', 'turn on Recording Mode'),
    ('T9-02', 'Recording Mode on', 'open any lesson'),
    ('T9-03', 'Lesson: line in the Recording bar', 'tap Record'),
    ('T9-04', 'Recording… (timer)', 'tap Stop'),
    ('T9-05', 'Saved: Listen / Re-take / Delete', None)]],
  {'T9-01': ['Sidebar: Parent Portal → password → Voice'], 'T9-03': ['Or record from the phrase checklist on the Voice page']},
  {'T9-01': ['Change reading voice, pitch and speed without recording'], 'T9-03': ['Tap the speaker on another line to bring it into the bar', 'Microphone blocked → explanation message'],
   'T9-05': ['Finish → Recording Mode off; lessons play the parent voice']}, None),
 ('T5', 'Show the Stop! hand sign to the camera', 'Child', 'Both',
  'Holding up an open palm in front of the camera is the event; finishing all 3 scenes marks the topic done. Camera frames stay in memory and are never saved.',
  [[('T5-01', 'Module 2: OK and Not OK Touch', 'tap Stop! Hand Sign'),
    ('T5-02', 'Stop! Hand Sign: scene 0 / 3 + how to play', 'tap Start camera'),
    ('T5-03', 'Camera on: "Show STOP with your hand."', 'hold up an open palm for 1 s'),
    ('T5-04', 'Palm seen: praise, the person steps back (1 / 3)', 'repeat for scenes 2 and 3'),
    ('T5-05', '"You can say STOP!" + Play again', None)]],
  {'T5-01': ['Contents → OK and Not OK Touch', 'Home topic card'], 'T5-02': ['Breadcrumb module menu']},
  {'T5-03': ['No camera or permission blocked → "I showed STOP" button instead (T5-03b)', 'No palm for a while → gentle hint'],
   'T5-04': ['Says aloud: "Stop, I don\'t like that!"']}, None),
 ('T6', 'Copy a feeling face in Emotion Mirror', 'Child', 'Event-driven',
  'The camera reads the child\'s face live and the "How close" meter moves with it. Nothing is stored: the photos are deleted on leaving the page.',
  [[('T6-01', 'Emotion Mirror: pick a face + how to play', 'tap a face (happy)'),
    ('T6-02', 'Target face chosen, hint "Mouth goes up."', 'tap Start camera'),
    ('T6-03', 'Camera on: "How close" meter fills', 'make the face'),
    ('T6-04', 'Meter full: "Great! That is a happy face!" (✓ on the face)', 'pick the next face … all 4'),
    ('T6-05', 'My faces: 4 photos + "Great job!"', None)]],
  {'T6-01': ['Contents → My Feelings → Emotion Mirror', 'Home topic card: My Feelings']},
  {'T6-03': ['No face in view → "Move your face into the box."', 'No camera → "copy it with me" without the camera'],
   'T6-05': ['Play again or leaving the page deletes the photos']}, None),

 # C1 to C3: child tasks from the usability test on 16 Dec 2026 (C4 is T4). Started from a Home topic card, as on the task cards.
 ('C1', 'Public or Private Place? game', 'Child', 'Both',
  'Taps are events with instant feedback; each answer is saved to the game\'s progress, and two wrong answers bring up the right one.',
  [[('C1-01', 'Home', 'tap My Body: Public and Private'),
    ('C1-02', 'Module 1: My Body: Public and Private', 'tap Games'),
    ('C1-03', 'Games: My Body', 'tap Public or Private Place?'),
    ('C1-04', 'Game: a place photo + Public / Private', 'tap the right one'),
    ('C1-05', 'Feedback: "Yes!" + Next', 'Next … place 4'),
    ('C1-07', 'Well done! Game finished, then tap Home', None)]],
  {'C1-02': ['Contents → Module 1'], 'C1-03': ['Breadcrumb module menu → Games']},
  {'C1-04': ['First time: worked example "Watch first" + Got it (C1-04a)', 'No tap for a while → gentle hint "Tap here"'],
   'C1-05': ['Wrong once → hint, try again (C1-06)', 'Wrong twice → right answer shown']}, None),
 ('C2', 'Body Change & What Helps game', 'Child', 'Both',
  'Taps are events; each match and the help level are saved, and the Learning Report shows the misses.',
  [[('C2-01', 'Module 4: Growing Up', 'tap Games'),
    ('C2-02', 'Games: Growing Up', 'tap Body Change & What Helps'),
    ('C2-03', 'Round 1 of 3: body change + 3 things that help', 'tap what helps'),
    ('C2-04', 'Matched: ✓ + Next', 'Next … round 3'),
    ('C2-06', 'Round 3 matched: Well done!, then tap Home', None)]],
  {'C2-01': ['Home topic card: Growing Up', 'Contents → Module 4'], 'C2-03': ['Breadcrumb module menu → Games']},
  {'C2-03': ['Example button: a worked example', 'Speaker buttons read each line aloud'],
   'C2-04': ['Wrong once → hint, try again (C2-05)', 'Wrong twice → right answer shown with ✓']}, None),
 ('C3', 'Name the Feeling: learn a face, then find every face that shows it', 'Child', 'Both',
  'Taps and the speaker buttons are events; finding all the faces moves the topic on, and finishing marks it done in saved progress.',
  [[('C3-01', 'Module 3: My Feelings', 'tap Name the Feeling'),
    ('C3-02', 'Happy: what the face looks like (page 1 of 8)', 'Next'),
    ('C3-03', 'Emotion Face Match: "Found 0 of 5"', 'tap every happy face'),
    ('C3-04', '"You found them all! Tap Next."', 'Next'),
    ('C3-05', 'Sad (page 3 of 8): same steps for sad, angry, scared', None)]],
  {'C3-01': ['Home topic card: My Feelings', 'Contents → Module 3']},
  {'C3-03': ['Show me / Listen / Steps buttons explain the game', 'Wrong face → blue outline, "Try again!", then it un-picks itself'],
   'C3-05': ['After page 8 (scared faces): topic done, tap Home']}, None),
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
       ('note', 'Help and Hear page', 'Help page in the sidebar; Hear page reads the whole screen aloud'),
       ('users', 'Parent Portal', 'Asks for the parent password, then opens the portal'),
       ('crumbs', 'Breadcrumb', 'Home › Module › Topic › Page 2 of 5. Tap any level to jump back'),
       ('back', 'Back button', 'One step back, on every page'), ('phone', 'Phone or browser Back', 'One step back inside the app, never leaves it'),
       ('close', 'Cancel or tap outside', 'Closes any pop-up'), ('globe', 'Language', 'English, Bahasa Melayu or 中文 on any screen'),
       ('flower', 'Calm button', 'Floats on every page and opens "Take a break" (circle or balloon)'),
       ('hint', 'Gentle hint', 'After a quiet spell the screen softens and the next step says "Tap here"')]


def global_nav():
    head = ('<header><div class="tid">' + ic('crumbs', 46).replace('class="ic"', 'class="ic" style="color:#fff"') + '</div><div><h1>Getting around: works from almost every screen</h1>'
            '<div class="meta"><p class="why" style="margin:0">Drawn once here, so each task flow only shows its own extra ways in.</p></div></div></header>')
    routes = ''.join(f'<div class="route"><div class="ib">{ic(i, 22)}</div><div><b>{esc(k)}</b><span>{esc(v)}</span></div></div>' for i, k, v in NAV)
    shot = (f'<figure class="navshot" data-code="G-01"><div class="frame"><div class="screen">{shot_html("G-01")}</div></div><div class="base"></div>'
            f'<figcaption>Sidebar on a laptop, bottom bar on a phone, breadcrumb on top<small>G-01</small></figcaption></figure>')
    return page(head + f'<div class="nav">{shot}<div class="routes">{routes}</div></div>')


# ---------------------------------------------------------------- official framework (checklist B6)
# The answer key for the experts' framework drawings: modules, screens, and how users move between them.
MODULES = [('1', 'My Body: Public and Private', ['My Private Parts', 'Public or Private Place?', 'Privacy House']),
           ('2', 'OK and Not OK Touch', ['Types of Touch', 'The Touch Traffic Light', 'Green, Yellow or Red?', 'What to Do at Yellow and Red', 'Stop! Hand Sign']),
           ('3', 'My Feelings', ['Name the Feeling', 'Feelings in My Body', 'When Feelings Are Strong', 'Calm Down Tools', 'Emotion Mirror']),
           ('4', 'Growing Up', ['Body Changes', 'Keeping Clean Every Day', 'Changes for Boys', 'Changes for Girls']),
           ('5', 'People and Boundaries', ['Kinds of People I Know', 'Boundary Rules'])]
TOPIC_TASK = {'The Touch Traffic Light': 'T2', 'Calm Down Tools': 'T3', 'Kinds of People I Know': 'T4', 'Changes for Boys': 'T7', 'Stop! Hand Sign': 'T5', 'Emotion Mirror': 'T6'}
PORTAL = [('Learning Report', 'T8'), ('Parent Handbook', ''), ('Topics: Show / With parent / Hide', 'T7'), ('Voice + Recording Mode', 'T9'),
          ('My photos', ''), ('Feedback to the team', ''), ('Comfort and routine, themes', ''), ('Game learning profile', ''), ('Game progress and trends', '')]

FW_CSS = """
#c.fw{width:2600px}
.fw .cols{display:grid;grid-template-columns:330px 1fr 470px;gap:110px;align-items:start;position:relative}
.col h2{font:800 20px/1 Manrope;color:var(--muted);letter-spacing:1.5px;text-transform:uppercase;margin-bottom:18px;display:flex;gap:10px;align-items:center}
.box{position:relative;background:#fff;border:2px solid var(--line);border-radius:18px;padding:16px 18px;box-shadow:0 8px 18px -12px rgba(41,62,56,.35)}
.box b{font:800 19px/1.25 Manrope;display:block}
.box span{display:block;font-size:15px;color:var(--muted);line-height:1.4;margin-top:4px}
.box.hub{background:var(--green);border-color:var(--green);color:#fff}.box.hub span{color:#dbe8e6}
.box.gate{background:var(--peach);border-color:var(--peach-line);color:var(--peach-ink)}.box.gate span{color:var(--peach-ink)}
.stack{display:flex;flex-direction:column;gap:22px}
.mods{display:grid;grid-template-columns:repeat(5,1fr);gap:18px;margin-top:34px}
.mod{background:#fff;border:2px solid var(--sage);border-radius:18px;padding:14px}
.mod .mh{display:flex;gap:10px;align-items:center;font:800 17px/1.2 Manrope;margin-bottom:10px}
.mod .num{width:32px;height:32px;border-radius:10px;background:var(--soft);color:var(--green);display:grid;place-items:center;flex:none}
.tp{font-size:15px;padding:7px 10px;border-radius:10px;background:var(--bg);margin-top:6px;display:flex;justify-content:space-between;gap:6px;align-items:center}
.tp.games{background:var(--soft);color:var(--green);font-weight:700}
.tk{font:800 12px/1 Manrope;background:var(--green);color:#fff;border-radius:999px;padding:4px 8px;flex:none}
.box > .tk{position:absolute;right:12px;top:12px}
.inner .tp{color:var(--ink)}.inner .tp span{color:var(--ink);margin:0;font-size:15px}
.inner{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px}
.inner .tp{background:#fff;border:1.5px solid var(--line);margin:0}
.lesson{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:34px}
.store{margin-top:70px;display:flex;gap:16px;align-items:center;background:#dbe8e6;color:#1d5559;border-radius:18px;padding:18px 22px;font:700 17px/1.4 'DM Sans'}
.store b{font:800 19px Manrope;white-space:nowrap}
.globals{margin-top:44px;display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.globals .route{padding:12px 14px}
.fw .lbl{position:absolute;transform:translate(-50%,-50%);background:var(--bg);color:var(--green);font:700 14px/1.25 'DM Sans';padding:4px 8px;border-radius:8px;max-width:170px;text-align:center}
.fw .lbl.data{color:#1d5559}
"""

FW_JS = """
async () => {
  await document.fonts.ready;
  const c = document.getElementById('c'), svg = document.getElementById('paths'), cr = c.getBoundingClientRect();
  svg.setAttribute('width', cr.width); svg.setAttribute('height', cr.height);
  const R = id => { const r = document.querySelector(`[data-id="${id}"]`).getBoundingClientRect(); return {l:r.left-cr.left, r:r.right-cr.left, t:r.top-cr.top, b:r.bottom-cr.top, cx:(r.left+r.right)/2-cr.left, cy:(r.top+r.bottom)/2-cr.top}; };
  const NS = 'http://www.w3.org/2000/svg';
  for (const [a, b, label, kind, side] of window.FLINKS) {
    const A = R(a), B = R(b); let x1, y1, x2, y2;
    if (side === 'down') { x1 = A.cx; y1 = A.b + 6; x2 = B.cx; y2 = B.t - 8; }
    else if (side === 'up') { x1 = A.cx; y1 = A.t - 6; x2 = B.cx; y2 = B.b + 8; }
    else if (side === 'left') { x1 = A.l - 6; y1 = A.cy; x2 = B.r + 8; y2 = B.cy; }
    else { x1 = A.r + 6; y1 = A.cy; x2 = B.l - 8; y2 = B.cy; }
    const vert = side === 'down' || side === 'up';
    let d;
    if (side === 'under') {   // down from A, along under the child column, up into B
      const G = R('gate'), Y = G.b + 34; x1 = A.cx; y1 = A.b + 6; x2 = B.cx; y2 = B.b + 8;
      d = `M${x1},${y1} L${x1},${Y-20} Q${x1},${Y} ${x1+20},${Y} L${x2-20},${Y} Q${x2},${Y} ${x2},${Y-20} L${x2},${y2}`;
    } else d = vert ? `M${x1},${y1} C${x1},${(y1+y2)/2} ${x2},${(y1+y2)/2} ${x2},${y2}` : `M${x1},${y1} C${(x1+x2)/2},${y1} ${(x1+x2)/2},${y2} ${x2},${y2}`;
    const col = kind === 'data' ? '#4f8a8f' : '#285d4f', p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', col); p.setAttribute('stroke-width', kind === 'data' ? '3' : '4');
    p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-dasharray', kind === 'data' ? '10 8' : '0 10'); svg.appendChild(p);
    const L = p.getTotalLength(), e = p.getPointAtLength(L), e0 = p.getPointAtLength(L - 12);
    const ang = Math.atan2(e.y - e0.y, e.x - e0.x) * 180 / Math.PI, h = document.createElementNS(NS, 'path');
    h.setAttribute('d', 'M-9,-8 L3,0 L-9,8'); h.setAttribute('fill', 'none'); h.setAttribute('stroke', col); h.setAttribute('stroke-width', '3.5');
    h.setAttribute('stroke-linecap', 'round'); h.setAttribute('stroke-linejoin', 'round'); h.setAttribute('transform', `translate(${e.x},${e.y}) rotate(${ang})`); svg.appendChild(h);
    if (label) { const m = p.getPointAtLength(L / 2), t = document.createElement('div'); t.className = 'lbl' + (kind === 'data' ? ' data' : ''); t.textContent = label; t.style.left = m.x + 'px'; t.style.top = m.y + 'px'; c.appendChild(t); }
  }
}
"""


def framework():
    def box(i, title, sub='', cls='', tk=''):
        return (f'<div class="box {cls}" data-id="{i}">' + (f'<i class="tk">{tk}</i>' if tk else '') +
                f'<b>{esc(title)}</b>' + (f'<span>{esc(sub)}</span>' if sub else '') + '</div>')
    head = ('<header><div class="tid" style="font-size:30px">FW</div><div><h1>My Safety Island: official system framework</h1>'
            '<div class="meta"><p class="why" style="margin:0">The answer key for the experts’ framework drawings (checklist B6, G4). '
            'Child side in the middle, parent side on the right, first-run setup on the left. T1 to T9 mark where each task runs.</p></div></div></header>')
    left = ('<div class="col"><h2>' + ic('person', 18) + 'First run</h2><div class="stack">' +
            box('open', 'Open the app', 'Any browser, laptop, tablet or phone; works offline once loaded') +
            box('s1', 'Setup step 1: Who is setting this up?', 'Parent, Guardian, Teacher or Myself; language EN / BM / 中文', tk='T1') +
            box('s2', 'Setup step 2: parent details', 'Password, child Boy/Girl, reading voice, learning profile, hide other-gender topic', tk='T1') +
            '</div></div>')
    mods = ''.join(
        f'<div class="mod" data-id="m{n}"><div class="mh"><span class="num">{n}</span>{esc(t)}</div>' +
        ''.join(f'<div class="tp"><span>{esc(x)}</span>' + (f'<i class="tk">{TOPIC_TASK[x]}</i>' if x in TOPIC_TASK else '') + '</div>' for x in tops) +
        '<div class="tp games"><span>🎮 Games</span>' + ('<i class="tk">T2</i>' if n == '2' else '') + '</div></div>' for n, t, tops in MODULES)
    mid = ('<div class="col"><h2>' + ic('person', 18) + 'Child: learn and play</h2>'
           '<div style="display:grid;grid-template-columns:1fr 1fr;gap:150px">' +
           box('home', 'Home', 'Start button + 5 topic cards', 'hub') + box('contents', 'Contents', 'The 5 modules', 'hub') + '</div>'
           f'<div class="mods">{mods}</div>'
           '<div class="lesson">' +
           box('lesson', 'Topic pages (lessons)', 'Picture cards, read aloud, Back / Next, "Page 2 of 6". Some topics are activities: Balloon Breath, Privacy House, Stop sign, Emotion Mirror, My Circles practice') +
           box('game', 'Mini-games', 'Worked example → rounds → hint after a miss → answer shown after two → Well done. 3 help levels that fade') +
           '</div>' +
           box('gate', 'Learn together: password gate', 'Only on topics the parent set to "With parent"', 'gate') +
           '</div>')
    portal = ''.join(f'<div class="tp"><span>{esc(x)}</span>' + (f'<i class="tk">{t}</i>' if t else '') + '</div>' for x, t in PORTAL)
    right = ('<div class="col"><h2>' + ic('users', 18) + 'Parent Portal</h2><div class="stack">' +
             box('pw', 'Enter Password', 'From the sidebar on any screen; wrong password → error', 'gate') +
             f'<div class="box hub" data-id="portal"><b>Parent Portal</b><span>"Before your child starts" checklist → Start learning</span><div class="inner">{portal}</div></div>' +
             '</div></div>')
    store = ('<div class="store" data-id="store">' + ic('data', 26) + '<b>Saved on this device</b>'
             '<span>Setup answers and password · topic settings · progress, answers and misses · game levels · voice recordings and photos (IndexedDB) · comfort settings. Nothing is sent to a server except feedback the parent chooses to send.</span></div>')
    glob = ''.join(f'<div class="route"><div class="ib">{ic(i, 20)}</div><div><b>{esc(k)}</b><span>{esc(v)}</span></div></div>' for i, k, v in NAV)
    globals_ = ('<div style="margin-top:44px"><div class="col"><h2>' + ic('crumbs', 18) + 'On every screen</h2></div>'
                f'<div class="globals" style="margin-top:0">{glob}</div></div>')
    body = head + f'<div class="cols">{left}{mid}{right}</div>' + store + globals_
    links = [('open', 's1', 'first time', 'nav', 'down'), ('s1', 's2', 'tap a role', 'nav', 'down'),
             ('s2', 'portal', 'tap Start → Parent Portal', 'nav', 'under'), ('home', 'contents', 'Start / Contents', 'nav', None),
             ('contents', 'm3', 'tap a module', 'nav', 'down'), ('home', 'm1', 'topic card', 'nav', 'down'),
             ('m2', 'lesson', 'tap a topic', 'nav', 'down'), ('m4', 'game', 'tap Games', 'nav', 'down'),
             ('pw', 'portal', 'correct password', 'nav', 'down'), ('portal', 'contents', 'Start learning', 'nav', 'left'),
             ('portal', 'gate', 'With parent', 'data', 'left')]
    doc = (f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS.replace("%(f)s", FONTS.as_uri())}{FW_CSS}</style></head><body>'
           f'<div id="c" class="fw">{body}<svg id="paths"></svg></div><script>window.FLINKS={json.dumps(links)}</script></body></html>')
    return doc


# ---------------------------------------------------------------- vertical layout (readable in the report)
# One step per row: the screen on the left, its name, other ways in and in-between states on the right,
# and the user's action on the arrow down to the next step. A task with two rows of steps becomes two images.
V_CSS = """
#v{width:1600px;padding:56px 64px 48px;background:var(--bg)}
#v header{margin-bottom:28px}
#v h1{font-size:46px}
#v .chip{font-size:22px;padding:9px 18px 9px 14px}
#v .why{font-size:24px;margin:14px 0 0;max-width:none;line-height:1.45}
#v .part{display:inline-block;margin-top:10px;font:800 22px/1 Manrope;color:var(--green);background:var(--soft);border-radius:999px;padding:9px 16px}
.vs{display:grid;grid-template-columns:780px 1fr;gap:40px;align-items:start;background:#fff;border:2px solid var(--line);border-radius:24px;padding:22px}
.vs .frame{border-radius:14px}
.vs .stone{width:58px;height:58px;font-size:26px;left:-22px;top:-22px}
.vs h2{font:800 32px/1.2 Manrope;letter-spacing:-.3px}
.vs .code{font:700 18px/1 'DM Sans';color:var(--muted);margin-top:8px;letter-spacing:.5px}
.vs .lst{display:flex;flex-direction:column;gap:12px;margin-top:18px}
.vs .alt,.vs .state{font-size:22px;line-height:1.35;padding:12px 16px;border-radius:14px;gap:12px;font-weight:700}
.vs .state{font-weight:400}
.vs .alt .ic,.vs .state .ic{margin-top:3px}
.va{display:flex;align-items:center;gap:18px;height:80px;padding-left:370px;color:var(--green);font:800 26px/1.2 Manrope}
.va svg.arr{flex:none}
.vnote{margin-top:26px;display:flex;gap:14px;align-items:center;padding:18px 22px;border-radius:16px;background:#dbe8e6;color:#1d5559;font:700 23px/1.35 'DM Sans'}
#v footer{font-size:20px;margin-top:36px;gap:28px}
#v footer .alt,#v footer .state{font-size:19px}
"""
ARROW = ('<svg class="arr" width="40" height="64" viewBox="0 0 40 80"><path d="M20 4 V66" stroke="#285d4f" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 12"/>'
         '<path d="M8 56 L20 72 L32 56" fill="none" stroke="#285d4f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>')


def vstep(code, name, n, alts, states):
    a = ''.join(f'<div class="alt">{ic("enter", 22)}<span>Also from: {esc(sc(x))}</span></div>' for x in alts)
    st = ''.join(f'<div class="state">{ic("note", 22)}<span>{esc(sc(x))}</span></div>' for x in states)
    return (f'<div class="vs"><div><div class="frame"><span class="stone">{n}</span><div class="screen">{shot_html(code)}</div></div></div>'
            f'<div><h2>{esc(name)}</h2><div class="lst">{a}{st}</div></div></div>')


def task_v(tid, title, user, kind, why, rows, alts, states, note):
    bg, fg, icons = TYPES[kind]
    lanes = user.split(' + ') if note else None
    out, n = [], 0
    for ri, row in enumerate(rows):
        part = ''
        if len(rows) > 1:
            part = f'<span class="part">Part {ri + 1} of {len(rows)}' + (f' · {esc(lanes[ri])}' if lanes else '') + '</span>'
        head = (f'<header><div class="tid">{L(tid)}</div><div><h1>{esc(title)}</h1><div class="meta">'
                f'<span class="chip who">{ic("person", 22)}{esc(lanes[ri] if lanes else user)}</span>'
                f'<span class="chip" style="background:{bg};color:{fg}">{"".join(ic(i, 22) for i in icons)}{esc(kind)}</span>{part}</div>'
                f'<p class="why">{esc(why)}</p></div></header>')
        body = head
        for i, (code, name, act) in enumerate(row):
            n += 1
            body += vstep(code, name, n, alts.get(code, []), states.get(code, []))
            if act and i < len(row) - 1:
                body += f'<div class="va">{ARROW}<span>{esc(act)}</span></div>'
        if ri < len(rows) - 1:
            nxt = esc(note) if lanes else esc(row[-1][2] or '') + ' → continues in part ' + str(ri + 2)
            body += f'<div class="vnote">{ic("data" if lanes else "enter", 26)}<span>{nxt}</span></div>'
        elif ri > 0 and lanes:
            body += f'<div class="vnote">{ic("data", 26)}<span>{esc(note)}</span></div>'
        body += legend_html()
        name = f'flow-{L(tid)}' + (f'-part{ri + 1}' if len(rows) > 1 else '')
        out.append((name, f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS.replace("%(f)s", FONTS.as_uri())}{V_CSS}</style></head>'
                          f'<body><div id="v">{body}</div></body></html>'))
    return out


def global_nav_v():
    head = ('<header><div class="tid">' + ic('crumbs', 46).replace('class="ic"', 'class="ic" style="color:#fff"') + '</div><div><h1>Getting around: works from almost every screen</h1>'
            '<p class="why">Drawn once here, so each task flow only shows its own extra ways in.</p></div></header>')
    shot = (f'<div class="frame" style="margin:0 0 14px"><div class="screen">{shot_html("G-01")}</div></div><div class="base" style="margin:0 -14px 34px"></div>')
    routes = ''.join(f'<div class="route"><div class="ib">{ic(i, 26)}</div><div><b>{esc(k)}</b><span>{esc(v)}</span></div></div>' for i, k, v in NAV)
    css = '.vr{display:grid;grid-template-columns:1fr 1fr;gap:16px}.vr .route b{font-size:26px}.vr .route span{font-size:22px}.vr .route .ib{width:54px;height:54px}'
    return (f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS.replace("%(f)s", FONTS.as_uri())}{V_CSS}{css}</style></head>'
            f'<body><div id="v">{head}{shot}<div class="vr">{routes}</div></div></body></html>')


def framework_v():
    """Official framework, top to bottom in the order a new family meets it: setup, Parent Portal, then the child's side."""
    css = """
.fs{background:#fff;border:2px solid var(--line);border-radius:26px;padding:26px 28px}
.fs h3{font:800 22px/1 Manrope;color:var(--muted);letter-spacing:1.5px;text-transform:uppercase;margin-bottom:20px;display:flex;gap:10px;align-items:center}
.fb{position:relative;background:var(--bg);border:2px solid var(--line);border-radius:18px;padding:18px 20px}
.fb b{font:800 26px/1.2 Manrope;display:block}.fb span{display:block;font-size:21px;color:var(--muted);line-height:1.4;margin-top:6px}
.fb.hub{background:var(--green);border-color:var(--green);color:#fff}.fb.hub span{color:#dbe8e6}
.fb.gate{background:var(--peach);border-color:var(--peach-line);color:var(--peach-ink)}.fb.gate span{color:var(--peach-ink)}
.fr{display:grid;align-items:stretch;gap:0}
.fx{display:grid;place-items:center;color:var(--green);font:800 40px/1 Manrope}
.tk{font:800 17px/1 Manrope;background:var(--green);color:#fff;border-radius:999px;padding:6px 11px;flex:none}
.fb > .tk{position:absolute;right:14px;top:14px}
.fb.hub .tk{background:#fff;color:var(--green)}
.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:16px}
.tl{background:#fff;color:var(--ink);border-radius:12px;padding:12px 14px;font:700 21px/1.3 'DM Sans';display:flex;justify-content:space-between;gap:8px;align-items:center}
.mods{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-top:18px}
.mod{border:2px solid var(--sage);border-radius:16px;padding:12px}
.mh{display:flex;gap:10px;align-items:flex-start;font:800 21px/1.2 Manrope;margin-bottom:8px;min-height:52px}
.num{width:34px;height:34px;border-radius:10px;background:var(--soft);color:var(--green);display:grid;place-items:center;flex:none}
.tp{font-size:19px;line-height:1.25;padding:8px 10px;border-radius:10px;background:var(--bg);margin-top:6px;display:flex;justify-content:space-between;gap:6px;align-items:center}
.fb.hub .tl span{color:var(--ink);font-size:21px;margin:0}.fb.hub .tl .tk{background:var(--green);color:#fff}
.tp.games{background:var(--soft);color:var(--green);font-weight:700}
.tp .tk{font-size:14px;padding:4px 8px}
.store{margin-top:26px;display:flex;gap:16px;align-items:flex-start;background:#dbe8e6;color:#1d5559;border-radius:18px;padding:20px 24px;font:400 21px/1.45 'DM Sans'}
.store b{font:800 23px Manrope;display:block;margin-bottom:4px}
.foot{margin-top:20px;font-size:21px;color:var(--muted)}
"""
    def b(title, sub='', cls='', tk=''):
        return (f'<div class="fb {cls}">' + (f'<i class="tk">{tk}</i>' if tk else '') + f'<b>{esc(title)}</b>' + (f'<span>{esc(sub)}</span>' if sub else '') + '</div>')
    arrow_r = '<div class="fx">→</div>'
    head = ('<header><div class="tid" style="font-size:34px">FW</div><div><h1>My Safety Island: official system framework</h1>'
            '<p class="why">The answer key for the experts’ framework drawings. Read it top to bottom, in the order a new family meets the app. '
            'The task numbers mark where each task runs.</p></div></header>')
    first = ('<div class="fs"><h3>' + ic('person', 22) + '1 · First run</h3><div class="fr" style="grid-template-columns:1fr 64px 1fr 64px 1fr">' +
             b('Open the app', 'Browser on laptop, tablet or phone; works offline once loaded') + arrow_r +
             b('Setup step 1', 'Who is setting this up? Parent, Guardian, Teacher or Myself. Language EN / BM / 中文', tk=L('T1')) + arrow_r +
             b('Setup step 2', 'Password, child Boy/Girl, reading voice, learning profile, hide other-gender topic', tk=L('T1')) + '</div></div>')
    tiles = ''.join(f'<div class="tl"><span>{esc(x)}</span>' + (f'<i class="tk">{L(t)}</i>' if t else '') + '</div>' for x, t in PORTAL)
    parent = ('<div class="fs"><h3>' + ic('users', 22) + '2 · Parent side</h3><div class="fr" style="grid-template-columns:330px 64px 1fr;align-items:start">' +
              b('Enter Password', 'Later visits: sidebar → Parent Portal on any screen. Wrong password → error', 'gate') + arrow_r +
              f'<div class="fb hub"><b>Parent Portal</b><span>"Before your child starts" checklist → Start learning</span><div class="tiles">{tiles}</div></div>' +
              '</div></div>')
    mods = ''.join(
        f'<div class="mod"><div class="mh"><span class="num">{n}</span>{esc(t)}</div>' +
        ''.join(f'<div class="tp"><span>{esc(x)}</span>' + (f'<i class="tk">{L(TOPIC_TASK[x])}</i>' if x in TOPIC_TASK else '') + '</div>' for x in tops) +
        '<div class="tp games"><span>Games</span>' + (f'<i class="tk">{L("T2")}</i>' if n == '2' else '') + '</div></div>' for n, t, tops in MODULES)
    child = ('<div class="fs"><h3>' + ic('person', 22) + '3 · Child side</h3><div class="fr" style="grid-template-columns:1fr 64px 1fr">' +
             b('Home', 'Start button + 5 topic cards (a card jumps straight to its module)', 'hub') + '<div class="fx">⇄</div>' +
             b('Contents', 'The 5 modules', 'hub') + '</div>' +
             f'<div class="mods">{mods}</div>'
             '<div class="fr" style="grid-template-columns:1fr 1fr 1fr;gap:12px;margin-top:18px">' +
             b('Topic pages', 'Picture cards read aloud, Back / Next, "Page 2 of 6". Some are activities: Balloon Breath, Privacy House, Stop sign, Emotion Mirror, My Circles') +
             b('Mini-games', 'Worked example → 5 rounds → hint after a miss → answer after two → Well done. Help fades as the child improves') +
             b('Learn together gate', 'A topic the parent set to "With parent" asks for the password first; "Hide" removes it', 'gate', L('T7')) +
             '</div></div>')
    down = lambda t: f'<div class="va" style="padding-left:700px">{ARROW}<span>{esc(t)}</span></div>'
    store = ('<div class="store">' + ic('data', 30) + '<div><b>Saved on this device</b>Setup answers and password · topic settings · progress, answers and misses · '
             'game levels · voice recordings and photos · comfort settings. Only feedback the parent chooses to send leaves the device.</div></div>')
    foot = '<p class="foot">On every screen: sidebar (Home, Contents, Help, Parent Portal), breadcrumb, Back, language, Hear page, Calm button and gentle hints. See Figure 1.</p>'
    body = head + first + down('tap Start') + parent + down('tap Start learning') + child + store + foot
    return (f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS.replace("%(f)s", FONTS.as_uri())}{V_CSS}{css}</style></head>'
            f'<body><div id="v">{body}</div></body></html>')


if __name__ == '__main__':
    from playwright.sync_api import sync_playwright
    jobs = [('flow-legend', global_nav_v())] + [j for t in TASKS for j in task_v(*t)] + [('framework-official', framework_v())]
    if len(__import__('sys').argv) > 1: jobs = [j for j in jobs if j[0] in __import__('sys').argv[1:]]
    tmp = pathlib.Path(tempfile.mkdtemp())
    with sync_playwright() as p:
        chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
        alt = os.environ.get('MSI_CHROME', '/opt/pw-browsers/chromium')
        br = p.chromium.launch(executable_path=chrome if os.path.exists(chrome) else alt)
        for name, doc in jobs:
            f = tmp / (name + '.html'); f.write_text(doc, encoding='utf-8')
            pg = br.new_page(viewport={'width': 2800, 'height': 1200}, device_scale_factor=2)
            pg.goto(f.as_uri())
            vertical = pg.locator('#v').count() > 0
            if vertical: pg.evaluate('document.fonts.ready')
            else: pg.evaluate(FW_JS if name == 'framework-official' else JS)
            pg.locator('#v' if vertical else '#c').screenshot(path=os.path.join(OUT, name + '.png')); pg.close()
        br.close()
    print('done', len(jobs))
