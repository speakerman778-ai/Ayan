"""ПОТОП: voice + quiet synthesized SFX (water, sparks, knocks, drips). Writes public/potop/soundtrack.wav."""
import subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter

D = Path(__file__).parent
OUT = D.parent / 'public' / 'potop'
SR = 48000
TOTAL = 57.8
N = int(TOTAL * SR)
rng = np.random.default_rng(3)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(OUT / 'voice.mp3'), '-ar', str(SR), '-ac', '1', str(D / 'voice48.wav')], check=True)
sr, v = wavfile.read(D / 'voice48.wav')
v = v.astype(np.float32) / 32768
mix = np.zeros(N, np.float32)
mix[: min(N, len(v))] += v[:N]

def bp(x, lo, hi):
    b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x).astype(np.float32)
def env(t0, t1, a=0.3, r=0.6):
    t = np.arange(N) / SR
    e = np.clip((t - t0) / a, 0, 1) * np.clip((t1 - t) / r, 0, 1)
    return e.astype(np.float32)

noise = rng.standard_normal(N).astype(np.float32)
# pipe jet hiss: loud during burst, fades when the valve is closed
jet = bp(noise, 900, 6000) * (env(2.62, 13.8, 0.05, 0.8) * 0.05 + env(40.5, 49.6, 0.5, 0.5) * 0.015)
# water slosh: low rumble
slosh = bp(noise, 80, 400) * env(2.7, 49.5, 1.0, 1.0) * 0.05
mix += jet + slosh
# sparks: crackle bursts
t = np.arange(N) / SR
crack = np.zeros(N, np.float32)
for c in np.arange(19.6, 25.3, 0.07):
    if rng.random() < 0.55:
        i = int((c + rng.random() * 0.05) * SR); L = int(0.012 * SR)
        crack[i:i + L] += rng.standard_normal(L).astype(np.float32) * np.exp(-np.arange(L) / (L / 4))
mix += bp(crack, 1500, 9000) * 0.12
# knocks on the neighbour's door (peaks of the knock cycle)
for k in range(3):
    i = int((34.85 + 0.125 + 0.5 * k) * SR); L = int(0.09 * SR)
    tone = np.sin(2 * np.pi * 110 * np.arange(L) / SR) * np.exp(-np.arange(L) / (L / 5))
    mix[i:i + L] += (tone * 0.25 + bp(noise[i:i + L], 200, 1200) * np.exp(-np.arange(L) / (L / 6)) * 0.2).astype(np.float32)
# drips
for c in np.arange(40.7, 49.4, 0.71):
    i = int(c * SR); L = int(0.08 * SR); f = 900 + 300 * rng.random()
    mix[i:i + L] += (np.sin(2 * np.pi * f * (1 + np.arange(L) / L) * np.arange(L) / SR) * np.exp(-np.arange(L) / (L / 5)) * 0.06).astype(np.float32)
mix *= 0.9 / max(1e-6, np.abs(mix).max())
wavfile.write(OUT / 'soundtrack.wav', SR, (mix * 32767).astype(np.int16))
print('ok', len(mix) / SR)
