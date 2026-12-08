"""Assembles the 2-minute montage from clips/ (record.cjs) and audio/ (Edge TTS).
Run from docs/video:  python build.py      ->  out/my-safety-island-intro.mp4
Edit CREDITS below and re-run to update the closing card (about 1 minute)."""
import json, re, subprocess, pathlib
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = pathlib.Path(__file__).parent
APP = HERE.parent.parent / 'app'
B = HERE / 'build'; OUT = HERE / 'out'
B.mkdir(exist_ok=True); OUT.mkdir(exist_ok=True)
W, H, FPS = 1920, 1080, 30
INK, MUTED, BRAND, BG1, BG2 = '#1f3340', '#4d6270', '#2f6f8f', '#f3f8fb', '#d6e6f0'
F = 'C:/Windows/Fonts/'
def font(size, bold=False): return ImageFont.truetype(F + ('seguisb.ttf' if bold else 'segoeui.ttf'), size)

CREDITS = ['[Team names]', '[Course / University]', '[Live URL]']
# left-panel captions per scene (title, detail)
LABELS = {
    '02-home': ('Five calm modules', 'Private body parts · Safe touch · Feelings · Growing up · Boundaries'),
    '03-lesson': ('One idea at a time', 'Picture-led cards, and every line can be read aloud'),
    '04-game': ('22 tap-only mini-games', 'Errorless start · prompts that fade · gentle idle hints'),
    '05-emotions': ('Feelings and calm', 'Emotion matching · Calm button with a breathing ring'),
    '06-parent': ('Parent Portal', 'Topic controls · Learning Report · Focus Mode · your own voice'),
    '07-language': ('Built for Malaysian families', 'English · Bahasa Melayu · Chinese · works offline'),
}
SCENES = ['01-title', '02-home', '03-lesson', '04-game', '05-emotions', '06-parent', '07-language', '08-close']
LEAD, TAIL = 0.35, 0.75  # silence before / after each narration

# desktop geometry: 1440x810 recording shown at 1280x720 inside a browser window with a 44 px title bar
SW, SH, TB = 1280, 720, 44
WX, WY = 560, 70            # window top-left; screen sits at (WX, WY + TB)
PX, PY = WX, WY + TB

def sh(cmd): subprocess.run(cmd, check=True)
def dur(p): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)]))
def srt(p):
    out = []
    for blk in pathlib.Path(p).read_text(encoding='utf-8').strip().split('\n\n'):
        ln = blk.strip().split('\n')
        a, b = [sum(float(x) * m for x, m in zip(t.replace(',', '.').split(':'), (3600, 60, 1))) for t in ln[1].split(' --> ')]
        out.append((a, b, ' '.join(ln[2:])))
    return out

def gradient():
    im = Image.new('RGB', (W, H), BG1); d = ImageDraw.Draw(im)
    a, b = Image.new('RGB', (1, 1), BG1).getpixel((0, 0)), Image.new('RGB', (1, 1), BG2).getpixel((0, 0))
    for y in range(H):
        t = y / H; d.line([(0, y), (W, y)], fill=tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3)))
    return im

def wrap(d, text, f, maxw):
    lines, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) <= maxw: cur = t
        else: lines.append(cur); cur = w
    return lines + [cur]

def text_block(d, x, y, text, f, fill, maxw, gap=1.25, center=False):
    for ln in wrap(d, text, f, maxw):
        lx = x - d.textlength(ln, font=f) / 2 if center else x
        d.text((lx, y), ln, font=f, fill=fill); y += f.size * gap
    return y

def logo(size):
    im = Image.open(APP / 'icon-welcome-island.jpg').convert('RGB').resize((size, size), Image.LANCZOS)
    m = Image.new('L', (size, size), 0); ImageDraw.Draw(m).ellipse((0, 0, size - 1, size - 1), fill=255)
    im.putalpha(m); return im

def scene_bg(i, name):
    im = gradient()
    sh_ = Image.new('RGBA', (W, H), (0, 0, 0, 0))  # window shadow
    ImageDraw.Draw(sh_).rounded_rectangle((WX + 6, WY + 22, WX + SW + 6, WY + TB + SH + 22), 18, fill=(31, 51, 64, 60))
    im.paste(sh_.filter(ImageFilter.GaussianBlur(22)), (0, 0), sh_.filter(ImageFilter.GaussianBlur(22)))
    d = ImageDraw.Draw(im)
    im.paste(logo(64), (110, 96), logo(64)); d.text((190, 108), 'My Safety Island', font=font(30, True), fill=INK)
    title, detail = LABELS[name]
    d.text((110, 330), f'{i:02d} / {len(SCENES):02d}', font=font(26, True), fill=BRAND)
    y = text_block(d, 110, 380, title, font(54, True), INK, 400, 1.15)
    d.rounded_rectangle((110, y + 18, 190, y + 24), 3, fill=BRAND)
    text_block(d, 110, y + 50, detail, font(28), MUTED, 400)
    im.save(B / f'bg-{name}.png')

def bezel():  # browser window: title bar with dots and address pill, rounded corners, transparent screen area
    w, h, r = SW, TB + SH, 16
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, h - 1), r, fill='#ffffff', outline='#cfdde6', width=2)
    d.line([(0, TB - 1), (w, TB - 1)], fill='#cfdde6', width=1)
    for k, c in enumerate(('#ef8a80', '#f2c46d', '#7fc58b')): d.ellipse((20 + k * 24, 15, 34 + k * 24, 29), fill=c)
    d.rounded_rectangle((w / 2 - 230, 9, w / 2 + 230, 35), 13, fill='#f3f8fb')
    d.text((w / 2, 22), 'My Safety Island', font=font(17), fill=MUTED, anchor='mm')
    hole = Image.new('L', im.size, 0); hd = ImageDraw.Draw(hole)
    hd.rounded_rectangle((2, TB, w - 3, h - 3), r - 2, fill=255); hd.rectangle((2, TB, w - 3, TB + r), fill=255)
    im.putalpha(Image.composite(Image.new('L', im.size, 0), im.getchannel('A'), hole))
    im.save(B / 'bezel.png')

def card(name, subs_y):
    im = gradient(); d = ImageDraw.Draw(im)
    if name == '01-title':
        im.paste(logo(220), (W // 2 - 110, 150), logo(220))
        d.text((W / 2, 430), 'My Safety Island', font=font(96, True), fill=INK, anchor='mm')
        d.text((W / 2, 520), 'SHE for ASD  ·  Navigating Health, Growth and Relationships', font=font(38), fill=MUTED, anchor='mm')
    else:
        im.paste(logo(150), (W // 2 - 75, 110), logo(150))
        d.text((W / 2, 330), 'A safe place to learn.', font=font(72, True), fill=INK, anchor='mm')
        d.text((W / 2, 410), 'Everything stays on the device  ·  No sign-up  ·  No tracking', font=font(34), fill=BRAND, anchor='mm')
        for k, c in enumerate(CREDITS): d.text((W / 2, 500 + k * 52), c, font=font(34, k == 0), fill=MUTED, anchor='mm')
    d.rounded_rectangle((W / 2 - 40, subs_y - 40, W / 2 + 40, subs_y - 34), 3, fill=BRAND)
    im.save(B / f'bg-{name}.png')

def sub_png(path, text, box_w, center):
    f = font(38); tmp = ImageDraw.Draw(Image.new('RGBA', (1, 1)))
    lines = wrap(tmp, text, f, box_w); h = int(len(lines) * f.size * 1.3) + 10
    im = Image.new('RGBA', (box_w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    text_block(d, box_w / 2 if center else 0, 0, text, f, INK, box_w, 1.3, center)
    im.save(path); return h

def render_scene(i, name, offsets):
    audio = HERE / 'audio' / f'{name}.mp3'
    T = LEAD + dur(audio) + TAIL
    is_card = name in ('01-title', '08-close')
    subs_y = 760 if name == '01-title' else 820
    card(name, subs_y) if is_card else scene_bg(i, name)
    inputs = ['-loop', '1', '-framerate', str(FPS), '-i', str(B / f'bg-{name}.png')]
    fc, last = [], '0:v'
    if not is_card:
        st = offsets[name]['start']
        inputs += ['-i', str(HERE / 'clips' / f'{name}.webm'), '-loop', '1', '-i', str(B / 'bezel.png')]
        fc += [f'[1:v]trim=start={st},setpts=PTS-STARTPTS,fps={FPS},scale={SW}:{SH}:flags=lanczos,tpad=stop_mode=clone:stop_duration=30[c]',
               f'[0:v][c]overlay={PX}:{PY}:shortest=0[a]', f'[a][2:v]overlay={WX}:{WY}[v0]']
        last, n = 'v0', 3
    else:
        n = 1
    for k, (a, b, text) in enumerate(srt(HERE / 'audio' / f'{name}.srt')):
        p = B / f'sub-{name}-{k}.png'
        if is_card:
            h = sub_png(p, text, 1300, True); x, y = (W - 1300) // 2, subs_y
        else:
            h = sub_png(p, text, SW, True); x, y = WX, PY + SH + 34
        inputs += ['-loop', '1', '-i', str(p)]
        end = b + LEAD if k < len(srt(HERE / 'audio' / f'{name}.srt')) - 1 else T
        fc.append(f"[{n}:v]format=rgba,fade=in:st={a + LEAD:.2f}:d=0.25:alpha=1[s{k}];[{last}][s{k}]overlay={x}:{y}:enable='between(t,{a + LEAD:.2f},{end:.2f})'[v{k + 1}]")
        last = f'v{k + 1}'; n += 1
    inputs += ['-i', str(audio)]
    fc.append(f'[{last}]fade=in:st=0:d=0.35:color={BG1},fade=out:st={T - 0.35:.2f}:d=0.35:color={BG1},format=yuv420p[vout]')
    fc.append(f'[{n}:a]adelay={int(LEAD * 1000)}:all=1,apad,aformat=sample_rates=48000:channel_layouts=stereo[aout]')
    out = B / f'part-{name}.mp4'
    sh(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', ';'.join(fc), '-map', '[vout]', '-map', '[aout]',
        '-t', f'{T:.2f}', '-r', str(FPS), '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-c:a', 'aac', '-b:a', '192k', str(out)])
    print(f'  {name}: {T:.1f}s'); return out, T

def main():
    offsets = json.loads((HERE / 'clips' / 'offsets.json').read_text())
    bezel()
    parts = [render_scene(i, n, offsets) for i, n in enumerate(SCENES, 1)]
    total = sum(t for _, t in parts)
    (B / 'list.txt').write_text(''.join(f"file '{p.as_posix()}'\n" for p, _ in parts))
    sh(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', str(B / 'list.txt'), '-c', 'copy', str(B / 'voice.mp4')])
    # soft ambient pad made locally (Cmaj7 chord with a slow swell); replace music.wav with your own track if you prefer
    music = B / 'music.wav'
    chord = '+'.join(f'sin(2*PI*{f}*t)' for f in (130.81, 196.00, 246.94, 329.63))
    sh(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', f"aevalsrc='0.12*({chord})*(0.7+0.3*sin(2*PI*0.08*t))':s=48000:d={total:.2f}",
        '-af', f'lowpass=f=900,aecho=0.8:0.7:400|900:0.3|0.2,afade=in:d=2,afade=out:st={total - 3:.2f}:d=3', '-ac', '2', str(music)])
    final = OUT / 'my-safety-island-intro.mp4'
    sh(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(B / 'voice.mp4'), '-i', str(music), '-filter_complex',
        '[1:a]volume=0.10[m];[0:a][m]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-16:TP=-1.5[a]',
        '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', str(final)])
    print(f'done: {final}  ({total:.1f}s)')

if __name__ == '__main__':
    main()
