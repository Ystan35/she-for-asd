#!/usr/bin/env python3
"""Makes a computer voiceover (user/voiceover.m4a) from the captions in timeline.json.

A stand-in until a person records the real voiceover. Uses Kokoro TTS (offline, Apache-2.0):
    pip install kokoro-onnx soundfile
    curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
    curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
    python3 docs/montage/make-voiceover.py --model kokoro-v1.0.onnx --voices voices-v1.0.bin [--voice af_heart]
    python3 docs/montage/build.py

Each line starts at its shot's start (plus a short lead-in). A line that is longer than its shot
is spoken a little faster (up to 1.15x) and may run into the next shot; the next line then waits.
Text in [brackets] (placeholders such as [N]) is left out.
"""
import argparse, json, os, re, subprocess
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
LEAD, GAP, MAX_SPEED = 0.35, 0.2, 1.15

ap = argparse.ArgumentParser()
ap.add_argument('--model', required=True)
ap.add_argument('--voices', required=True)
ap.add_argument('--voice', default='af_heart')
ap.add_argument('--lang', default='en-us')
a = ap.parse_args()

tl = json.load(open(os.path.join(HERE, 'timeline.json')))
segs = tl['segments']
total = max(s['end'] for s in segs)
k = Kokoro(a.model, a.voices)

sr = 24000
track = np.zeros(int((total + 1) * sr), dtype=np.float32)
cursor = 0.0
for s in segs:
    text = re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', s.get('vo', ''))).strip()
    text = text.replace(" [N]", "").replace("'wrong'", 'wrong')
    if not text:
        continue
    slot = s['end'] - s['start'] - LEAD - GAP
    audio, sr = k.create(text, voice=a.voice, speed=1.0, lang=a.lang)
    speed = 1.0
    if len(audio) / sr > slot:
        speed = min(MAX_SPEED, len(audio) / sr / slot)
        audio, sr = k.create(text, voice=a.voice, speed=speed, lang=a.lang)
    at = max(s['start'] + LEAD, cursor + GAP)
    i = int(at * sr)
    track[i:i + len(audio)] += audio[: max(0, len(track) - i)]
    cursor = at + len(audio) / sr
    print(f"{s['id']}: {at:6.2f}-{cursor:6.2f}s (shot ends {s['end']}) speed {speed:.2f}")

track = track[: int(total * sr)]
os.makedirs(os.path.join(HERE, 'user'), exist_ok=True)
wav = os.path.join(HERE, 'build', 'voiceover.wav')
os.makedirs(os.path.dirname(wav), exist_ok=True)
sf.write(wav, track, sr)
out = os.path.join(HERE, 'user', 'voiceover.m4a')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
                '-ar', '48000', '-c:a', 'aac', '-b:a', '160k', out], check=True)
print('wrote', out)
