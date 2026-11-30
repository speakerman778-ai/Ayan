#!/usr/bin/env python3
"""Шарики: видео сверху + субтитры, снизу шарик в вращающихся кольцах.

Использование:
    python3 tools/shariki/make_shariki.py ВХОД.mp4 [ВЫХОД.mp4] [--seed 7]

1. Распознаёт речь бесплатным Whisper (pip install faster-whisper), тайминги слов.
   Результат кешируется в ВЫХОД.words.json — текст можно поправить руками и перезапустить.
2. Верх 1080x960: исходное видео (обрезка по центру), крупные субтитры по 1–2 слова.
3. Низ 1080x960: шарик прыгает внутри колец с прорезями; пролетел прорезь — кольцо лопается.
4. Звук — оригинальный. Итог 1080x1920, 30 fps.
"""
import argparse, json, math, os, random, subprocess, sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, HALF, FPS = 1080, 1920, 960, 30
FONT = "/usr/share/fonts/opentype/inter/Inter-Black.otf"


# ---------- распознавание ----------
def transcribe(src, cache, model="large-v3-turbo"):
    """Бесплатное распознавание Whisper прямо на сервере (кредиты не тратит)."""
    if os.path.exists(cache):
        return json.load(open(cache))
    os.environ.setdefault("HF_HUB_DISABLE_XET", "1")
    from faster_whisper import WhisperModel
    m = WhisperModel(model, device="cpu", compute_type="int8")
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vn", "-ac", "1", "-ar", "16000",
                          "-f", "f32le", "-"], capture_output=True, check=True).stdout
    audio = np.frombuffer(pcm, np.float32)
    segs, _ = m.transcribe(audio, language="ru", word_timestamps=True, vad_filter=True)
    words = [{"text": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3), "type": "word"}
             for s in segs for w in (s.words or [])]
    data = {"words": words}
    json.dump(data, open(cache, "w"), ensure_ascii=False, indent=1)
    return data


def make_chunks(data, max_words=2, max_chars=14):
    words = [w for w in data.get("words", []) if w.get("type") == "word" and w["text"].strip()]
    chunks, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        txt = " ".join(x["text"].strip() for x in cur)
        nxt = words[i + 1] if i + 1 < len(words) else None
        end_punct = w["text"].strip()[-1:] in ".,!?…:;"
        long_gap = nxt is not None and nxt["start"] - w["end"] > 0.35
        too_long = nxt is not None and len(txt) + 1 + len(nxt["text"].strip()) > max_chars
        if len(cur) >= max_words or end_punct or long_gap or too_long or nxt is None:
            chunks.append({"text": txt.strip(" ,.;:").upper(), "start": cur[0]["start"], "end": w["end"]})
            cur = []
    for a, b in zip(chunks, chunks[1:]):  # без мигания между близкими фразами
        if b["start"] - a["end"] < 0.3:
            a["end"] = b["start"]
    return chunks


# ---------- субтитры ----------
class Subs:
    def __init__(self, chunks):
        self.chunks, self.cache = chunks, {}

    def img(self, text):
        if text not in self.cache:
            size = 70
            while True:
                f = ImageFont.truetype(FONT, size)
                box = f.getbbox(text, stroke_width=8)
                if box[2] - box[0] <= W - 100 or size <= 50:
                    break
                size -= 6
            im = Image.new("RGBA", (box[2] - box[0] + 20, box[3] - box[1] + 20))
            ImageDraw.Draw(im).text((10 - box[0], 10 - box[1]), text, font=f, fill="white",
                                    stroke_width=8, stroke_fill=(15, 12, 10))
            self.cache[text] = im
        return self.cache[text]

    def draw(self, frame, t):
        for c in self.chunks:
            if c["start"] <= t < c["end"]:
                im = self.img(c["text"])
                k = min(1.0, (t - c["start"]) / 0.12)
                s = 0.78 + 0.22 * (1 - (1 - k) ** 3) + 0.04 * math.sin(k * math.pi)
                if s != 1:
                    im = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.BILINEAR)
                frame.alpha_composite(im, (W // 2 - im.width // 2, 850 - im.height // 2))
                return


# ---------- шарик ----------
INNER, OUTER = (90, 110, 255), (255, 125, 240)


def mix(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


class Sim:
    SS = 2  # рисуем в 2x и уменьшаем — сглаживание

    def __init__(self, seed):
        self.rng = random.Random(seed)
        self.cx, self.cy = W / 2, HALF / 2
        self.br = 11
        self.parts, self.trail = [], []
        self.new_round()

    def new_round(self):
        n = self.rng.choice([26, 30, 34])
        r0, r1 = 70, 445
        self.th = (r1 - r0) / (n - 1) * 0.72
        base = self.rng.choice([-1, 1]) * self.rng.uniform(1.0, 1.5)
        self.rings = [{
            "r": r0 + (r1 - r0) * i / (n - 1),
            "a": i * 2.39996,                   # прорези разбросаны (золотой угол)
            "w": base * (1 + 0.035 * i),
            "gap": math.radians(44),
            "c": mix(INNER, OUTER, (i / (n - 1)) ** 0.7),
            "alive": True,
        } for i in range(n)]
        self.k = 0
        self.x, self.y = 0.0, 0.0
        ang = self.rng.uniform(0, 2 * math.pi)
        self.vx, self.vy = 420 * math.cos(ang), 420 * math.sin(ang)
        self.flash = 0.0

    def pop(self, ring):
        ring["alive"] = False
        for _ in range(70):
            a = self.rng.uniform(0, 2 * math.pi)
            sp = self.rng.uniform(60, 380)
            self.parts.append([ring["r"] * math.cos(a), ring["r"] * math.sin(a),
                               math.cos(a) * sp, math.sin(a) * sp, 1.0, ring["c"]])

    def step(self, dt):
        for r in self.rings:
            r["a"] += r["w"] * dt
        g = 980
        for _ in range(6):
            h = dt / 6
            self.vy += g * h
            self.x += self.vx * h
            self.y += self.vy * h
            if self.k >= len(self.rings):
                break
            ring = self.rings[self.k]
            d = math.hypot(self.x, self.y)
            lim = ring["r"] - self.th / 2 - self.br
            if d >= lim:
                ang = (math.atan2(self.y, self.x) - ring["a"]) % (2 * math.pi)
                if ang < ring["gap"]:
                    self.pop(ring)
                    self.k += 1
                    continue
                nx, ny = self.x / d, self.y / d
                dot = self.vx * nx + self.vy * ny
                if dot > 0:
                    self.vx -= 2 * dot * nx
                    self.vy -= 2 * dot * ny
                    # чуть подкручиваем, чтобы не застывал и не разгонялся
                    sp = math.hypot(self.vx, self.vy)
                    tgt = min(1150, max(620, sp)) * 1.0
                    rot = self.rng.uniform(-0.12, 0.12)
                    c, s = math.cos(rot), math.sin(rot)
                    self.vx, self.vy = (self.vx * c - self.vy * s) * tgt / sp, (self.vx * s + self.vy * c) * tgt / sp
                self.x, self.y = nx * lim, ny * lim
        self.trail.append((self.x, self.y))
        self.trail = self.trail[-14:]
        for p in self.parts:
            p[3] += 500 * dt
            p[0] += p[2] * dt
            p[1] += p[3] * dt
            p[4] -= dt * 1.1
        self.parts = [p for p in self.parts if p[4] > 0]
        if self.k >= len(self.rings) and math.hypot(self.x, self.y) > 700:
            self.flash = 1.0
            self.new_round()
        self.flash = max(0.0, self.flash - dt * 3)

    def render(self):
        S = self.SS
        im = Image.new("RGB", (W * S, HALF * S), (int(40 * self.flash),) * 3)
        d = ImageDraw.Draw(im)
        cx, cy = self.cx * S, self.cy * S
        for r in self.rings:
            if not r["alive"]:
                continue
            R = r["r"] * S
            a0 = math.degrees(r["a"] + r["gap"])
            a1 = math.degrees(r["a"]) + 360
            d.arc((cx - R, cy - R, cx + R, cy + R), a0, a1, fill=r["c"], width=max(2, int(self.th * S)))
        for p in self.parts:
            s = 4 * S * p[4]
            c = tuple(int(v * p[4]) for v in p[5])
            px, py = cx + p[0] * S, cy + p[1] * S
            d.rectangle((px - s, py - s, px + s, py + s), fill=c)
        n = len(self.trail)
        for i, (tx, ty) in enumerate(self.trail):
            f = (i + 1) / n
            rr = self.br * S * (0.4 + 0.6 * f)
            c = mix((0, 0, 0), (255, 190, 250), f * 0.8)
            d.ellipse((cx + tx * S - rr, cy + ty * S - rr, cx + tx * S + rr, cy + ty * S + rr), fill=c)
        rr = self.br * S
        d.ellipse((cx + self.x * S - rr, cy + self.y * S - rr, cx + self.x * S + rr, cy + self.y * S + rr),
                  fill=(255, 235, 255))
        return im.resize((W, HALF), Image.BILINEAR)


# ---------- сборка ----------
def probe_duration(src):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src],
                         capture_output=True, text=True, check=True)
    return float(out.stdout.strip())


def cut_segments(src, spans, dst, keep=False):
    """Вырезает куски (реклама) или, при keep=True, оставляет только эти куски. spans в секундах."""
    cond = "+".join(f"between(t,{s},{e})" for s, e in spans)
    cond = cond if keep else f"not({cond})"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src,
                    "-vf", f"select='{cond}',setpts=N/FRAME_RATE/TB",
                    "-af", f"aselect='{cond}',asetpts=N/SR/TB",
                    "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-c:a", "aac", "-b:a", "192k", dst],
                   check=True)


def clean_burned_subs(img, y0, y1):
    """Закрашивает старые вшитые субтитры (белый текст с тёмной обводкой) в полосе y0..y1."""
    import cv2
    band = img[y0:y1]
    white = (band.min(axis=2) > 200).astype(np.uint8)
    dark = (band.max(axis=2) < 75).astype(np.uint8)
    near_dark = cv2.dilate(dark, np.ones((9, 9), np.uint8))
    text = white & near_dark
    if text.sum() < 40:
        return img
    blob = cv2.morphologyEx(text, cv2.MORPH_CLOSE, np.ones((31, 61), np.uint8))  # буквы -> сплошная строка
    mask = cv2.dilate(blob | text, np.ones((21, 21), np.uint8))
    full = np.zeros(img.shape[:2], np.uint8)
    full[y0:y1] = mask * 255
    return cv2.inpaint(np.ascontiguousarray(img), full, 6, cv2.INPAINT_TELEA)


def banner_bbox(banner):
    """Где на зелёном фоне находится сама плашка (по всем кадрам) -> crop w:h:x:y."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", banner, "-vf", "fps=4", "-f", "rawvideo",
                          "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    w, h = [int(v) for v in subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries",
            "stream=width,height", "-of", "csv=p=0", banner], capture_output=True, text=True).stdout.split(",")]
    a = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)
    green = (a[..., 1] > 180) & (a[..., 0] < 120) & (a[..., 2] < 120)
    m = (~green).any(axis=0)
    ys, xs = np.where(m.any(1))[0], np.where(m.any(0))[0]
    return f"{xs.max() - xs.min() + 1}:{ys.max() - ys.min() + 1}:{xs.min()}:{ys.min()}"


def add_banner(video, banner, times, dst, y=None, width=1040):
    """Накладывает баннер (зелёный фон обрезан и выключен хромакеем) в моменты times, со звуком баннера."""
    crop = banner_bbox(banner)
    bw, bh = [int(v) for v in crop.split(":")[:2]]
    if y is None:  # по центру верхней половины, поверх остановленного фильма
        y = (HALF - round(width * bh / bw)) // 2
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", video]
    for t in times:
        cmd += ["-itsoffset", str(t), "-i", banner]
    fc, v = [], "[0:v]"
    amix = ["[0:a]"]
    for k, t in enumerate(times, 1):
        fc.append(f"[{k}:v]fps={FPS},crop={crop},chromakey=0x00ff00:0.22:0.06,scale={width}:-2,setpts=PTS-STARTPTS+{t}/TB[b{k}]")
        fc.append(f"{v}[b{k}]overlay=x=(W-w)/2:y={y}:eof_action=pass[v{k}]")
        v = f"[v{k}]"
        fc.append(f"[{k}:a]volume=0.7[a{k}]")
        amix.append(f"[a{k}]")
    fc.append("".join(amix) + f"amix=inputs={len(amix)}:normalize=0:duration=first[a]")
    cmd += ["-filter_complex", ";".join(fc), "-map", v, "-map", "[a]", "-c:v", "libx264", "-preset", "medium",
            "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", dst]
    subprocess.run(cmd, check=True)


def make_gapped_audio(src, pauses, gap, dst):
    """Звук фильма с тишиной на время баннера (pauses — моменты в итоговом ролике)."""
    parts, fc, prev, shift = [], [], 0.0, 0.0
    for k, p in enumerate(pauses):
        s_end = p - shift
        fc.append(f"[0:a]atrim={prev}:{s_end},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=stereo[s{k}]")
        fc.append(f"anullsrc=r=44100:cl=stereo,atrim=0:{gap}[z{k}]")
        parts += [f"[s{k}]", f"[z{k}]"]
        prev, shift = s_end, shift + gap
    fc.append(f"[0:a]atrim=start={prev},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=stereo[tail]")
    parts.append("[tail]")
    fc.append("".join(parts) + f"concat=n={len(parts)}:v=0:a=1[a]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", ";".join(fc),
                    "-map", "[a]", dst], check=True)


def parse_times(s):
    return [float(x) for x in s.split(",") if x.strip()]


def parse_spans(s):
    out = []
    for part in filter(None, (s or "").split(",")):
        a, b = part.split("-")
        out.append((float(a), float(b)))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("out", nargs="?")
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--subs", action="store_true", help="делать свои субтитры (по умолчанию нет: в видео автора они уже есть)")
    ap.add_argument("--cut", help="вырезать куски, напр. 29.8-37.95,50-52 (реклама)")
    ap.add_argument("--keep", help="оставить только эти куски (самое смешное), напр. 25-80,150-200")
    ap.add_argument("--band", help="взять из исходника только полосу x:y:w:h (фильм между размытыми полями)")
    ap.add_argument("--banner", help="видео баннера на зелёном фоне")
    ap.add_argument("--banner-at", help="секунды показа, по умолчанию 30,90,150,... (середина каждой минуты)")
    ap.add_argument("--banner-y", type=int, default=None, help="верх баннера; по умолчанию по центру верхней половины")
    ap.add_argument("--clean-subs", default="off",
                    help="убрать вшитые субтитры в полосе, напр. 0.70-0.99 (доли высоты верха); по умолчанию off")
    a = ap.parse_args()
    out = a.out or os.path.splitext(a.src)[0] + "_shariki.mp4"
    if a.keep:
        keep_src = os.path.splitext(out)[0] + ".keep.mp4"
        cut_segments(a.src, parse_spans(a.keep), keep_src, keep=True)
        a.src = keep_src
    if a.cut:
        cut_src = os.path.splitext(out)[0] + ".cut.mp4"
        cut_segments(a.src, parse_spans(a.cut), cut_src)
        a.src = cut_src
    final_out = out
    if a.banner:
        out = os.path.splitext(final_out)[0] + ".nobanner.mp4"
    band = None if a.clean_subs == "off" else [int(float(v) * HALF) for v in a.clean_subs.split("-")]
    dur = probe_duration(a.src)

    pauses, bdur = [], 0.0
    if a.banner:  # фильм стоит на паузе, пока идёт баннер
        bdur = probe_duration(a.banner)
        if a.banner_at:
            pauses = parse_times(a.banner_at)
        else:
            t = 30.0
            while t - len(pauses) * bdur < dur - 1:
                pauses.append(t)
                t += 60
        gapped = os.path.splitext(out)[0] + ".audio.wav"
        make_gapped_audio(a.src, pauses, bdur, gapped)
    audio_src = gapped if a.banner else a.src

    chunks = [] if not a.subs else make_chunks(transcribe(a.src, os.path.splitext(out)[0] + ".words.json"))
    subs, sim = Subs(chunks), Sim(a.seed)
    nframes = int((dur + len(pauses) * bdur) * FPS)

    if a.band:
        bx, by, bw, bh = a.band.split(":")
        vf = (f"fps={FPS},crop={bw}:{bh}:{bx}:{by},split[a][b];"
              f"[a]scale={W}:{HALF}:force_original_aspect_ratio=increase,crop={W}:{HALF},boxblur=30:2,eq=brightness=-0.08[bg];"
              f"[b]scale={W}:-2[fg];[bg][fg]overlay=0:(H-h)/2")
    else:
        vf = f"fps={FPS},scale={W}:{HALF}:force_original_aspect_ratio=increase,crop={W}:{HALF}"
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", a.src, "-filter_complex", vf,
                            "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
                            "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", audio_src,
                            "-map", "0:v", "-map", "1:a?", "-c:v", "libx264", "-preset", "medium", "-crf", "19",
                            "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-shortest",
                            "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    fsize = W * HALF * 3
    last = np.zeros((HALF, W, 3), np.uint8)
    for i in range(nframes):
        t_out = i / FPS
        paused = any(p <= t_out < p + bdur for p in pauses)
        buf = b"" if paused else dec.stdout.read(fsize)
        if len(buf) == fsize:
            last = np.frombuffer(buf, np.uint8).reshape(HALF, W, 3)
            if band:
                last = clean_burned_subs(last, *band)
        top = Image.fromarray(last).convert("RGBA")
        subs.draw(top, t_out - sum(min(bdur, max(0, t_out - p)) for p in pauses))
        sim.step(1 / FPS)
        frame = np.vstack([np.asarray(top.convert("RGB")), np.asarray(sim.render())])
        enc.stdin.write(frame.tobytes())
        if i % 150 == 0:
            print(f"кадр {i}/{nframes}", flush=True)
    enc.stdin.close()
    enc.wait()
    dec.kill()
    if a.banner:
        add_banner(out, a.banner, pauses, final_out, y=a.banner_y)
        os.remove(out)
        os.remove(gapped)
        print("баннер (фильм на паузе) на секундах:", pauses)
    print("готово:", final_out)


if __name__ == "__main__":
    main()
