#!/usr/bin/env python3
"""Cuts the 2-minute montage from timeline.json.

    python3 docs/montage/build.py

Inputs (all relative to docs/montage/):
  raw/<id>.webm + raw/manifest.json   screen recordings made by record.js
  cards/*.png                         stills made by render-cards.js
  user/*.mp4                          optional: your own clips (they replace the stand-ins, see README.md)
  user/voiceover.m4a                  optional: your recorded voiceover (any audio format ffmpeg reads)
  user/music.mp3                      optional: background music, mixed quietly under the voice
Output: montage.mp4 (1920x1080, 30 fps, landscape) and captions.ass
"""
import json, os, subprocess, sys, textwrap

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.normpath(os.path.join(HERE, '..', '..', 'app', 'fonts'))
W, H, FPS = 1920, 1080, 30
WORK = os.path.join(HERE, 'build')
os.makedirs(WORK, exist_ok=True)


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit('ffmpeg failed:\n' + ' '.join(cmd) + '\n' + r.stderr[-2000:])


def probe_dur(f):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True)
    return float(r.stdout.strip())


ENC = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', str(FPS), '-an']
FIT = f'scale={W}:{H}:force_original_aspect_ratio=decrease:flags=lanczos,pad={W}:{H}:(ow-iw)/2:(oh-ih)/2:color=0xf3f8fb,setsar=1'


def fit_time(src_len, dur):
    """setpts/tpad filter so a clip of src_len seconds fills exactly dur seconds (speed up to 2.5x, else trim; hold the last frame if short)."""
    f = src_len / dur
    speed = f'setpts=PTS/{min(f, 2.5):.4f},' if f > 1.02 else ''
    return speed + 'tpad=stop_mode=clone:stop_duration=3'


def card_part(png, frames, out):
    dur = frames / FPS
    vf = (f"scale={W*2}:{H*2},zoompan=z='1+0.035*on/{frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s={W}x{H}:fps={FPS},"
          f"fade=t=in:st=0:d=0.35,fade=t=out:st={dur-0.35:.3f}:d=0.35,setsar=1")
    run(['ffmpeg', '-y', '-loop', '1', '-i', png, '-vf', vf, '-frames:v', str(frames)] + ENC + [out])


def clip_part(src, start, length, frames, out):
    length = max(0.5, min(length, probe_dur(src) - start))
    vf = f'{FIT},{fit_time(length, frames / FPS)},fade=t=in:st=0:d=0.2'
    run(['ffmpeg', '-y', '-ss', f'{start:.3f}', '-t', f'{length:.3f}', '-i', src, '-vf', vf, '-frames:v', str(frames)] + ENC + [out])


def user_part(files, frames, out):
    parts = []
    for i, f in enumerate(files):
        tmp = os.path.join(WORK, f'user_{os.path.basename(out)}_{i}.mp4')
        run(['ffmpeg', '-y', '-i', f, '-vf', FIT] + ENC + [tmp])
        parts.append(tmp)
    joined = os.path.join(WORK, 'user_join.mp4')
    concat(parts, joined)
    clip_part(joined, 0, probe_dur(joined), frames, out)


def concat(parts, out):
    lst = os.path.join(WORK, 'list.txt')
    with open(lst, 'w') as fh:
        fh.writelines(f"file '{p}'\n" for p in parts)
    run(['ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', out])


def ts(t):
    cs = int(round(t * 100))
    return f'{cs // 360000}:{cs // 6000 % 60:02d}:{cs // 100 % 60:02d}.{cs % 100:02d}'


def esc(s):
    return s.replace('{', '(').replace('}', ')')


def build_ass(segs, missing):
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,DM Sans,46,&H00FFFFFF,&H00FFFFFF,&H00000000,&H9E2A1F1F,1,0,0,0,100,100,0,0,3,14,0,2,200,200,56,1
Style: Label,Manrope,38,&H00FFFFFF,&H00FFFFFF,&H006F561F,&H006F561F,1,0,0,0,100,100,0.5,0,3,16,0,7,40,40,34,1
Style: Sub,Manrope,32,&H00402F1F,&H00402F1F,&H00FFFFFF,&H00FFFFFF,1,0,0,0,100,100,0,0,3,12,0,7,40,40,112,1
Style: Ph,Manrope,30,&H00123A8A,&H00123A8A,&H00E8F3FF,&H00E8F3FF,1,0,0,0,100,100,0,0,3,12,0,9,40,40,34,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    ev = []
    for s in segs:
        a, b = s['start'], s['end']
        # captions: one sentence (or half of a long one) at a time, timed by word count
        sents, cur = [], ''
        for w in s['vo'].replace('. ', '.|').replace('? ', '?|').split('|'):
            sents.append(w.strip())
        chunks = []
        for st in sents:
            if len(st) > 78:
                words = st.split(); half = len(words) // 2
                # split at a comma near the middle when there is one
                cut = next((i + 1 for i in range(half - 3, half + 4) if 0 < i < len(words) and words[i].endswith(',')), half)
                chunks += [' '.join(words[:cut]), ' '.join(words[cut:])]
            else:
                chunks.append(st)
        total = sum(len(c.split()) for c in chunks)
        t = a + 0.15
        span = (b - a - 0.3)
        for c in chunks:
            d = span * len(c.split()) / total
            ev.append(f"Dialogue: 1,{ts(t)},{ts(t + d)},Cap,,0,0,0,,{esc(textwrap.fill(c, 62)).replace(chr(10), '\\N')}")
            t += d
        if any(p.get('sublabel') for p in s['parts']):
            t = a
            for p in s['parts']:
                ev.append(f"Dialogue: 2,{ts(t + 0.02)},{ts(t + p['dur'] - 0.02)},Label,,0,0,0,,{esc(s['label'])}  ›  {esc(p['sublabel'])}")
                t += p['dur']
        elif s.get('label'):
            ev.append(f"Dialogue: 2,{ts(a + 0.2)},{ts(b - 0.1)},Label,,0,0,0,,{{\\fad(200,150)}}{esc(s['label'])}")
        if s['id'] in missing:
            ev.append(f"Dialogue: 3,{ts(a)},{ts(b)},Ph,,0,0,0,,PLACEHOLDER: replace with {esc(', '.join(os.path.basename(u) for u in missing[s['id']]))}")
    path = os.path.join(HERE, 'captions.ass')
    with open(path, 'w', encoding='utf-8') as fh:
        fh.write(head + '\n'.join(ev) + '\n')
    return path


def main():
    tl = json.load(open(os.path.join(HERE, 'timeline.json')))['segments']
    man = json.load(open(os.path.join(HERE, 'raw', 'manifest.json')))
    total = tl[-1]['end']
    parts, missing = [], {}
    for s in tl:
        user = [os.path.join(HERE, u) for u in s.get('user', [])]
        have = [u for u in user if os.path.exists(u)]
        if user and len(have) < len(user):
            missing[s['id']] = [u for u in user if not os.path.exists(u)]
        seg_dur = s['end'] - s['start']
        assert abs(sum(p['dur'] for p in s['parts']) - seg_dur) < 0.01, s['id'] + ' parts do not add up'
        fr = lambda a, b: int(round(b * FPS)) - int(round(a * FPS))
        if user and len(have) == len(user):
            out = os.path.join(WORK, s['id'] + '_user.mp4')
            user_part(have, fr(s['start'], s['end']), out)
            parts.append(out)
            print(s['id'], 'user clips')
            continue
        t = s['start']
        for i, p in enumerate(s['parts']):
            out = os.path.join(WORK, f"{s['id']}_{i}.mp4")
            n = fr(t, t + p['dur']); t += p['dur']
            if 'card' in p:
                card_part(os.path.join(HERE, p['card']), n, out)
            else:
                m = man[p['clip']]
                clip_part(os.path.join(HERE, 'raw', p['clip'] + '.webm'), m['start'], m['end'] - m['start'] + 0.3, n, out)
            parts.append(out)
        print(s['id'], 'ok')
    silent = os.path.join(WORK, 'video.mp4')
    concat(parts, silent)
    ass = build_ass(tl, missing)
    # audio: voiceover and/or music if present, otherwise a silent track
    vo, music = os.path.join(HERE, 'user', 'voiceover.m4a'), os.path.join(HERE, 'user', 'music.mp3')
    cmd = ['ffmpeg', '-y', '-i', silent]
    if os.path.exists(vo) and os.path.exists(music):
        cmd += ['-i', vo, '-stream_loop', '-1', '-i', music, '-filter_complex',
                f"[2:a]volume=0.12,afade=t=out:st={total-3}:d=3[m];[1:a][m]amix=inputs=2:duration=longest:normalize=0[a]"]
    elif os.path.exists(vo):
        cmd += ['-i', vo, '-filter_complex', '[1:a]anull[a]']
    elif os.path.exists(music):
        cmd += ['-stream_loop', '-1', '-i', music, '-filter_complex', f"[1:a]volume=0.35,afade=t=out:st={total-3}:d=3[a]"]
    else:
        cmd += ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-filter_complex', '[1:a]anull[a]']
    vf = f"ass={ass}:fontsdir={FONTS}"
    cmd += ['-map', '0:v', '-map', '[a]', '-vf', vf, '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p',
            '-c:a', 'aac', '-b:a', '160k', '-t', str(total), '-movflags', '+faststart', os.path.join(HERE, 'montage.mp4')]
    run(cmd)
    print('montage.mp4', round(probe_dur(os.path.join(HERE, 'montage.mp4')), 2), 's')
    if missing:
        print('placeholders still in the video:', ', '.join(sorted({os.path.basename(u) for v in missing.values() for u in v})))


if __name__ == '__main__':
    main()
