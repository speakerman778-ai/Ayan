"""ElevenLabs через прямой API (для Codex и других агентов без коннектора).

Озвучивает реплики ОДНОГО героя одним запросом и пишет:
  <dir>/<k>.mp3          — звук
  <dir>/raw_<k>.txt      — тайминги слов: слово|начало|конец (как в tts_parta2/raw_m.txt)
  <dir>/<k>_words.json   — то же в JSON [[слово, начало, конец], ...] (для рассказчика: n_words.json)

Запуск (из videos/dvazhdy):
  ELEVENLABS_API_KEY=... python3 tools/el_tts.py tts_zont8 d f2EQNLHF7rLwSqoOy0ZY
Реплики героя берутся из <dir>/lines.txt (строки "k|текст"), склеиваются через [long pause].

ВНИМАНИЕ: каждый запуск тратит кредиты автора. Запускать ОДИН раз на героя, при ошибке не повторять,
а сказать автору. Скрипт отказывается перезаписывать уже готовый <k>.mp3.
Не проверен на живом ключе (написан в сессии без доступа к API-ключу).
"""
import base64, json, os, re, sys, urllib.request

d, k, voice = sys.argv[1], sys.argv[2], sys.argv[3]
model = os.environ.get('EL_MODEL', 'eleven_v4')
out_mp3 = os.path.join(d, f'{k}.mp3')
if os.path.exists(out_mp3):
    sys.exit(f'{out_mp3} уже есть — повторная генерация запрещена')
lines = [l.split('|', 1)[1] for l in open(os.path.join(d, os.environ.get('EL_LINES', 'lines.txt')), encoding='utf-8').read().strip().split('\n') if l.split('|', 1)[0] == k]
text = ' [long pause] '.join(lines)
req = urllib.request.Request(
    f'https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128',
    data=json.dumps({'text': text, 'model_id': model}).encode(),
    headers={'xi-api-key': os.environ['ELEVENLABS_API_KEY'], 'Content-Type': 'application/json'})
try:
    r = json.load(urllib.request.urlopen(req, timeout=600))
except urllib.error.HTTPError as e:
    sys.exit(f'HTTP {e.code}: {e.read().decode(errors="replace")[:400]}')
open(out_mp3, 'wb').write(base64.b64decode(r['audio_base64']))
al = r.get('normalized_alignment') or r['alignment']
ch, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
# characters -> words; tags like [long pause] are not words
words, cur, a, b, tag = [], '', None, None, False
for c, s, e in zip(ch, st, en):
    if c == '[': tag = True
    if tag:
        if c == ']': tag = False
        continue
    if c.isspace():
        if cur: words.append([cur, a, b]); cur = ''
        continue
    if not cur: a = s
    cur += c; b = e
if cur: words.append([cur, a, b])
words = [[w, round(x, 3), round(y, 3)] for w, x, y in words if re.search(r'\w', w)]
open(os.path.join(d, f'raw_{k}.txt'), 'w', encoding='utf-8').write('\n'.join(f'{w}|{x}|{y}' for w, x, y in words))
json.dump(words, open(os.path.join(d, f'{k}_words.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print(k, len(words), 'слов,', round(words[-1][2], 1), 'с')
