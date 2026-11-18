"""Generates docs/sitemap-overview.svg/png and docs/sitemap-module-N.svg/png (hierarchy diagrams of the app).
Run: python -I -X utf8 docs/make_sitemap.py   (needs playwright + Chrome only for the PNG step; set NOPNG=1 to skip)"""
import textwrap, os, html
OUT = os.path.dirname(os.path.abspath(__file__))
INK, LINE, MUTED = '#1D2433', '#8A93A6', '#5B6578'
TYPE = {'': '#E8EBF2', 'game': '#FFE9B8', 'tool': '#CDEFE6'}
MC = {1: '#7E57C2', 2: '#26A69A', 3: '#FF7043', 4: '#42A5F5', 5: '#EC407A'}
M = [
 (1, 'My Body: Public and Private', [
  ('1-1', 'My Private Parts', 0, [('My Private Parts (tap the body)', 'game')]),
  ('1-2', 'Public or Private Place?', 0, [('Changing Clothes in Private Spaces', ''), ('Using the Toilet Safely', ''), ('Taking a Shower Safely', ''), ('Adjusting Underwear Comfortably', ''), ('Discussing Bodily Functions', ''), ('Online Safety: Pictures', ''), ('Online Safety: Video Calls', '')])]),
 (2, 'OK and Not OK Touch', [
  ('2-1', 'Types of Touch', 0, [('Types of Touch', '')]),
  ('2-2', 'The Touch Traffic Light', 0, [('Green Light 1', ''), ('Green Light 2', ''), ('Yellow Light 1', ''), ('Yellow Light 2', ''), ('Red Light 1', ''), ('Red Light 2', '')]),
  ('2-3', 'Green, Yellow or Red?', 0, [('Scenario Judgment Practice', 'game')]),
  ('2-4', 'What to Do at Yellow and Red', 0, [('"Saying No" Skill Trainer', 'tool')])]),
 (3, 'My Feelings', [
  ('3-1', 'Name the Feeling', 0, [('Happy faces', ''), ('Happy: Face Match', 'game'), ('Sad faces', ''), ('Sad: Face Match', 'game'), ('Angry faces', ''), ('Angry: Face Match', 'game'), ('Scared faces', ''), ('Scared: Face Match', 'game')]),
  ('3-2', 'Feelings in My Body', 0, [('Bodily Responses: Happy', ''), ('Bodily Responses: Sad', ''), ('Bodily Responses: Angry', ''), ('Bodily Responses: Scared', '')]),
  ('3-3', 'When Feelings Are Strong', 0, [('Social Scenario 1', 'game'), ('Social Scenario 2', 'game'), ('Social Scenario 3', 'game'), ('Social Scenario 4', 'game')]),
  ('3-4', 'Calm Down Tools', 0, [('Deep Breathing', 'tool'), ('Grounding 5-4-3-2-1', 'tool')])]),
 (4, 'Growing Up', [
  ('4-1', 'Body Changes', 0, [('Body Growth', ''), ('Hair Changes', ''), ('Skin Changes', ''), ('Emotional Changes', ''), ('Other Changes', ''), ('Learning Complete', '')]),
  ('4-1a', 'Keeping Clean Every Day', 0, [('Morning Routine', ''), ('Evening Routine', ''), ('Toilet Routine', ''), ('Hand Washing', ''), ('Hand Washing Quiz', 'game'), ('Tooth Brushing', ''), ('Tooth Brushing Quiz', 'game'), ('Shower Steps', ''), ('Showering Quiz', 'game')]),
  ('4-2', 'Changes for Boys', 1, [('Voice Changes', ''), ('Wet Dreams', ''), ('Masturbation: Rules', ''), ('Masturbation: Hygiene', ''), ('Masturbation: Privacy', '')]),
  ('4-3', 'Changes for Girls', 1, [('Breast Development', ''), ('Menstruation', '')])]),
 (5, 'People and Boundaries', [
  ('5-1', 'Kinds of People I Know', 0, [('My Circles (lesson)', ''), ('My Circles: Practice (3 levels)', 'game')]),
  ('5-2', 'Boundary Rules', 0, [('Boundaries Rules (true or false)', 'game')])]),
]

def tint(h, a=0.78):
    r, g, b = [int(h[i:i + 2], 16) for i in (1, 3, 5)]
    return '#%02X%02X%02X' % tuple(int(c + (255 - c) * a) for c in (r, g, b))

class S:
    def __init__(s): s.p = []
    def box(s, x, y, w, lines, fill, stroke=LINE, fs=13, bold=False, sub=None, tc=INK, minh=0, sw=1.5, subc=MUTED):
        cpl = max(8, int((w - 16) / (fs * 0.55)))
        ls = []
        for l in lines: ls += textwrap.wrap(l, cpl) or ['']
        lh = fs * 1.3; h = max(minh, 14 + lh * len(ls) + (lh * 0.95 if sub else 0))
        s.p.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h:.0f}" rx="8" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')
        ty = y + 8 + fs + (h - (14 + lh * len(ls) + (lh * 0.95 if sub else 0))) / 2
        for l in ls:
            s.p.append(f'<text x="{x + w / 2}" y="{ty:.1f}" text-anchor="middle" font-size="{fs}" font-weight="{700 if bold else 400}" fill="{tc}">{html.escape(l)}</text>'); ty += lh
        if sub: s.p.append(f'<text x="{x + w / 2}" y="{ty - 1:.1f}" text-anchor="middle" font-size="{fs - 2}" fill="{subc}">{html.escape(sub)}</text>')
        return h
    def line(s, pts): s.p.append('<polyline points="' + ' '.join(f'{a:.1f},{b:.1f}' for a, b in pts) + f'" fill="none" stroke="{LINE}" stroke-width="2"/>')
    def text(s, x, y, t, fs=13, anchor='start', bold=False, fill=INK): s.p.append(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{fs}" font-weight="{700 if bold else 400}" fill="{fill}">{html.escape(t)}</text>')
    def out(s, name, w, h):
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h:.0f}" viewBox="0 0 {w} {h:.0f}" font-family="Arial, Helvetica, sans-serif"><rect width="100%" height="100%" fill="#FFFFFF"/>' + ''.join(s.p) + '</svg>'
        open(os.path.join(OUT, name), 'w', encoding='utf-8').write(svg)
        return svg

def legend(s, x, y):
    for i, (k, t) in enumerate((('', 'Learn page'), ('game', 'Game'), ('tool', 'Tool'))):
        s.p.append(f'<rect x="{x + i * 130}" y="{y}" width="22" height="16" rx="4" fill="{TYPE[k]}" stroke="{LINE}"/>'); s.text(x + i * 130 + 30, y + 13, t, 13)

def tree_list(s, x, y, w, items, fill='#FFFFFF', fs=12):
    """Vertical list hanging off a spine at x+12; returns bottom y. items: (lines, sub, fill, stroke)."""
    cy = []; cur = y
    for lines, sub, f, st in items:
        h = s.box(x + 28, cur, w - 28, lines, f or fill, stroke=st or LINE, fs=fs, sub=sub); cy.append(cur + h / 2); cur += h + 8
    if cy:
        s.line([(x + 12, y - 8), (x + 12, cy[-1])])
        for c in cy: s.line([(x + 12, c), (x + 28, c)])
    return cur

def overview():
    s = S(); W = 1660; colw = 210; gap = 16; X0 = 270
    mid = X0 + (5 * colw + 4 * gap) / 2
    s.text(24, 34, 'My Safety Island: site map (hierarchy overview)', 22, bold=True)
    s.text(24, 56, '5 modules, 16 lessons, 60 lesson pages. Pages are shown in the module diagrams.', 13, fill=MUTED)
    rw = 440; s.box(mid - rw / 2, 80, rw, ['Home', 'Start button and topic shortcuts'], '#E3E7F5', stroke='#3F51B5', fs=16, bold=True, sw=2) if False else s.box(mid - rw / 2, 80, rw, ['Home', 'Start button and topic shortcuts'], '#E3E7F5', stroke='#3F51B5', fs=16, bold=True, sw=2)
    y2 = 170
    lx, rx = 24, 1416; bw = 220
    s.line([(mid, 130), (mid, 150)]); s.line([(lx + bw / 2, 150), (rx + bw / 2, 150)])
    for cx in (lx + bw / 2, mid, rx + bw / 2): s.line([(cx, 150), (cx, y2)])
    s.box(lx, y2, bw, ['Setup', 'first visit only'], '#E3E7F5', stroke='#3F51B5', bold=True)
    s.box(mid - 110, y2, 220, ['Contents', 'the 5 modules (also on Home)'], '#E3E7F5', stroke='#3F51B5', bold=True)
    s.box(rx, y2, bw, ['Parent Portal', 'for the adult'], '#E3E7F5', stroke='#3F51B5', bold=True)
    wy = tree_list(s, lx, y2 + 76, bw, [(['Language: English, Bahasa Melayu, Chinese'], None, None, None), (['Who is setting this up? Parent, Guardian, Teacher, Myself'], None, None, None), (['Quick questions about the child (gender, topics)'], None, None, None)])
    py = tree_list(s, rx, y2 + 76, bw, [(['Learning Report'], None, None, None), (['Parent Handbook'], None, None, None), (['Topics: show, with parent, hide'], None, None, None), (['Voice'], None, None, None), (['My photos'], None, None, None), (['Feedback'], None, None, None), (['Who is using this app?'], None, None, None), (['Comfort and routine'], None, None, None)])
    ys = 260
    s.line([(mid, y2 + 52), (mid, ys - 22)])
    xs = [X0 + i * (colw + gap) for i in range(5)]
    s.line([(xs[0] + colw / 2, ys - 22), (xs[4] + colw / 2, ys - 22)])
    bottom = max(wy, py)
    for (n, t, lessons), x in zip(M, xs):
        s.line([(x + colw / 2, ys - 22), (x + colw / 2, ys)])
        h = s.box(x, ys, colw, [f'Module {n}', t], MC[n], bold=True, tc='#14171F', fs=13)
        items = []
        for lid, lt, g, pg in lessons:
            ng = sum(1 for p in pg if p[1])
            sub = f'{len(pg)} page' + ('s' if len(pg) > 1 else '') + (f' · {ng} to practise' if ng else '') + (' · with parent' if g else '')
            items.append(([f'{lid} {lt}'], sub, tint(MC[n]), MC[n]))
        bottom = max(bottom, tree_list(s, x, ys + h + 18, colw, items))
    by = bottom + 20
    s.box(24, by, 640, ['Calm button: floats on every lesson page and opens a breathing screen. It sits outside the lesson order.'], '#FFFFFF', fs=12)
    legend(s, 700, by + 6)
    s.text(24, by + 70, 'Navigation on every page: Back (up one level), language menu, sidebar or phone menu (Home, Contents, Parent Portal).', 12, fill=MUTED)
    return s.out('sitemap-overview.svg', W, by + 90), W, by + 90

def overview_simple():
    """Big-text overview for presenting: modules and lesson counts only."""
    s = S(); W, H = 1280, 560
    s.box(460, 14, 360, ['Home'], '#E3E7F5', stroke='#3F51B5', fs=30, bold=True, sw=3, minh=64)
    xs = [(40, 300, ['Setup', 'first visit only']), (490, 300, ['Contents', 'the 5 modules']), (940, 300, ['Parent Portal', 'for the adult'])]
    s.line([(640, 78), (640, 108)]); s.line([(190, 108), (1090, 108)])
    for x, w, ls in xs:
        s.line([(x + w / 2, 108), (x + w / 2, 138)])
        s.box(x, 138, w, [ls[0]], '#E3E7F5', stroke='#3F51B5', fs=26, bold=True, sub=ls[1], minh=84)
    s.line([(640, 222), (640, 262)]); s.line([(127, 262), (1145, 262)])
    cw, gap = 232, 22
    for i, (n, t, lessons) in enumerate(M):
        x = 11 + i * (cw + gap)
        s.line([(x + cw / 2, 262), (x + cw / 2, 292)])
        pages = sum(len(l[3]) for l in lessons)
        s.box(x, 292, cw, [f'Module {n}', t], MC[n], fs=22, bold=True, tc='#14171F', sub=f'{len(lessons)} lessons, {pages} pages', minh=190, subc='#14171F')
    s.text(10, 530, 'Colour shows the module. Back, the language menu and the Calm button are on every lesson page.', 20, fill=MUTED)
    return s.out('sitemap-simple.svg', W, H), W, H

def module(n, t, lessons, part=None, of=1):
    s = S(); W = 1370
    mx, mw, lx, lw, px, pw = 20, 270, 360, 400, 830, 520
    sfx = '' if of == 1 else 'abc'[part]
    s.text(mx, 26, 'MODULE', 18, fill=MUTED, bold=True); s.text(lx, 26, 'LESSONS', 18, fill=MUTED, bold=True); s.text(px, 26, 'PAGES, IN ORDER', 18, fill=MUTED, bold=True)
    y = 40; ph, pg_gap = 46, 10; blocks = []
    for lid, lt, g, pg in lessons:
        ph_total = len(pg) * (ph + pg_gap) - pg_gap
        blocks.append((y, ph_total)); y += max(ph_total, 100) + 28
    total = y
    mid_y = 40 + (total - 40 - 28) / 2
    s.box(mx, mid_y - 50, mw, [f'Module {n}', t], MC[n], bold=True, tc='#14171F', fs=26, minh=100)
    for (lid, lt, g, pg), (by, bh) in zip(lessons, blocks):
        blk = max(bh, 100); cy = by + blk / 2
        s.box(lx, cy - 50, lw, [f'{lid} {lt}'], tint(MC[n]), stroke=MC[n], bold=True, fs=26, sub='with parent by default' if g else None, minh=100)
        xm = (mx + mw + lx) / 2
        s.line([(mx + mw, mid_y), (xm, mid_y), (xm, cy), (lx, cy)])
        py = by + (blk - bh) / 2
        for i, (pt, k) in enumerate(pg):
            yy = py + i * (ph + pg_gap)
            s.box(px, yy, pw, [f'{i + 1}. {pt}'], TYPE[k], fs=24, minh=ph)
            xm2 = (lx + lw + px) / 2
            s.line([(lx + lw, cy), (xm2, cy), (xm2, yy + ph / 2), (px, yy + ph / 2)])
    for i, (k, tx) in enumerate((('', 'Learn page'), ('game', 'Game'), ('tool', 'Tool'))):
        s.p.append(f'<rect x="{20 + i * 220}" y="{total + 2}" width="34" height="24" rx="4" fill="{TYPE[k]}" stroke="{LINE}"/>'); s.text(20 + i * 220 + 44, total + 22, tx, 22)
    return s.out(f'sitemap-module-{n}{sfx}.svg', W, total + 40), W, total + 40

PARTS = {1: [[0, 1]], 2: [[0, 1], [2, 3]], 3: [[0], [1, 2, 3]], 4: [[0], [1], [2, 3]], 5: [[0, 1]]}

def overview_portrait():
    """Tall overview for portrait pages: Home, three branches, modules stacked under Contents."""
    s = S(); W = 720
    s.box(230, 10, 260, ['Home'], '#E3E7F5', stroke='#3F51B5', fs=30, bold=True, sw=3, minh=60)
    s.line([(360, 70), (360, 96)]); s.line([(130, 96), (590, 96)])
    for x, ls in ((20, ['Contents', 'the 5 modules']), (250, ['Setup', 'first visit only']), (480, ['Parent Portal', 'for the adult'])):
        s.line([(x + 110, 96), (x + 110, 120)])
        s.box(x, 120, 220, [ls[0]], '#E3E7F5', stroke='#3F51B5', fs=24, bold=True, sub=ls[1], minh=80)
    y = 230; cys = []
    for n, t, lessons in M:
        pages = sum(len(l[3]) for l in lessons)
        hh = s.box(160, y, 550, [f'Module {n}: {t}'], MC[n], fs=22, bold=True, tc='#14171F', sub=f'{len(lessons)} lessons, {pages} pages', minh=84, subc='#14171F')
        cys.append(y + hh / 2); y += hh + 16
    s.line([(130, 200), (130, cys[-1])])
    for c in cys: s.line([(130, c), (160, c)])
    s.text(10, y + 28, 'Colour shows the module.', 22, fill=MUTED)
    return s.out('sitemap-p-overview.svg', W, y + 44), W, y + 44

def module_portrait(n, t, lessons, part=0, of=1):
    s = S(); W = 720
    hh = s.box(10, 10, 700, [f'Module {n}: {t}'], MC[n], bold=True, tc='#14171F', fs=28, minh=64)
    cur = 10 + hh + 26; lcy = []; lines = []
    for lid, lt, g, pg in lessons:
        lh = s.box(58, cur, 652, [f'{lid} {lt}'], tint(MC[n]), stroke=MC[n], bold=True, fs=26, sub='with parent by default' if g else None, minh=60)
        lcy.append(cur + lh / 2); cur += lh + 22; pcy = []
        for i, (pt, k) in enumerate(pg):
            ph = s.box(110, cur, 600, [f'{i + 1}. {pt}'], TYPE[k], fs=24, minh=44)
            pcy.append(cur + ph / 2); cur += ph + 8
        lines.append(([(82, cur - 8 - 44 / 2 - 0)], pcy, cur - 8 - (cur - 8 - pcy[-1])))
        s.line([(82, lcy[-1] + 30), (82, pcy[-1])])
        for c in pcy: s.line([(82, c), (110, c)])
        cur += 24
    s.line([(30, 10 + hh), (30, lcy[-1])])
    for c in lcy: s.line([(30, c), (58, c)])
    for i, (k, tx) in enumerate((('', 'Learn page'), ('game', 'Game'), ('tool', 'Tool'))):
        s.p.append(f'<rect x="{10 + i * 220}" y="{cur}" width="34" height="24" rx="4" fill="{TYPE[k]}" stroke="{LINE}"/>'); s.text(10 + i * 220 + 44, cur + 20, tx, 22)
    sfx = '' if of == 1 else 'abc'[part]
    return s.out(f'sitemap-p-module-{n}{sfx}.svg', W, cur + 40), W, cur + 40

PPARTS = {1: [[0, 1]], 2: [[0, 1, 2, 3]], 3: [[0], [1, 2, 3]], 4: [[0], [1], [2, 3]], 5: [[0, 1]]}

if __name__ == '__main__':
    outs = [(overview(), 'sitemap-overview'), (overview_simple(), 'sitemap-simple')]
    for n, t, l in M:
        parts = PARTS[n]
        for i, idx in enumerate(parts):
            outs.append((module(n, t, [l[j] for j in idx], i, len(parts)), f'sitemap-module-{n}' + ('' if len(parts) == 1 else 'abc'[i])))
    outs.append((overview_portrait(), 'sitemap-p-overview'))
    for n, t, l in M:
        ps = PPARTS[n]
        for i, idx in enumerate(ps):
            outs.append((module_portrait(n, t, [l[j] for j in idx], i, len(ps)), f'sitemap-p-module-{n}' + ('' if len(ps) == 1 else 'abc'[i])))
    if not os.environ.get('NOPNG'):
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            br = p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
            for (svg, w, h), name in outs:
                pg = br.new_page(viewport={'width': int(w), 'height': int(h)}, device_scale_factor=2)
                pg.set_content(f'<body style="margin:0">{svg}</body>'); pg.screenshot(path=os.path.join(OUT, name + '.png')); pg.close()
            br.close()
    print('done', len(outs))
