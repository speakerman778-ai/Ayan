import { useEffect, useState, type ReactNode } from 'react';
import type { Sharpness } from '../lib/sharpen';
import { saveSettings, setNotes, useNotes, useSettings } from '../lib/store';
import { optionId, optionName, type Option } from '../lib/stream';
import type { Episode } from '../lib/types';
import { Icon } from './Icon';
import { RATES, Switch, clock, type Sleep } from './Player';

interface Props {
  options: Option[];
  current: Option | 'auto' | undefined;
  canAuto: boolean;
  bigger: [height: number, name: string][];
  upscale: number;
  onUpscale: (h: number) => void;
  onQuality: (o: Option | 'auto') => void;
  /** Измеренная частота кадров. */
  measured: number | null;
  rate: number;
  onRate: (x: number) => void;
  volume: number;
  onVolume: (x: number) => void;
  canProcess: boolean;
  canBoost: boolean;
  brightness: number;
  onBrightness: (x: number) => void;
  sleep: Sleep;
  onSleep: (s: Sleep) => void;
  loop: { a?: number; b?: number };
  onLoop: () => void;
  episodeId: string;
  now: () => number;
  onSeek: (t: number) => void;
  onShot: () => void;
  onReload: () => void;
  onPip?: () => void;
  /** Есть скачанная копия: true — играет она, false — онлайн. */
  local?: boolean;
  onLocal: () => void;
  onClose: () => void;
  list?: Episode[];
  episode: Episode;
  onEpisode: (e: Episode) => void;
  voices?: { id: string; title: string }[];
  voice?: string;
  onVoice?: (id: string) => void;
}

const SHARP: [Sharpness, string][] = [
  ['off', 'Выкл'],
  ['light', 'Лёгкий'],
  ['high', 'Высокий'],
];
const KEYS: [string, string][] = [
  ['Пробел, K', 'пауза'],
  ['← →, J L', '10 секунд'],
  ['0–9', 'перейти к части серии'],
  ['↑ ↓', 'громкость'],
  ['M', 'без звука'],
  ['F', 'весь экран'],
  ['T', 'кинотеатр'],
  ['N P', 'следующая и предыдущая серия'],
  ['< >', 'скорость'],
  ['S', 'снимок кадра'],
  ['B', 'повтор отрезка'],
  ['I', 'статистика'],
  ['O', 'это меню'],
];

/** Меню плеера: на компьютере окошко над панелью, на телефоне лист снизу. */
export function PlayerMenu(p: Props) {
  const s = useSettings();
  const notes = useNotes(p.episodeId);
  const [text, setText] = useState('');
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);
  const real60 = !!p.measured && p.measured >= 48;
  const addNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setNotes(p.episodeId, [...notes, { t: Math.floor(p.now()), text: text.trim().slice(0, 300) }]);
    setText('');
  };

  return (
    <>
      <div className="sheet__back" onClick={p.onClose} />
      <section className="sheet" role="dialog" aria-label="Настройки плеера">
        <header>
          <h2>Настройки</h2>
          <button className="sheet__close" aria-label="Закрыть настройки" onClick={p.onClose}>
            <Icon name="close" />
          </button>
        </header>
        <div className="sheet__tools">
          <Tool icon="camera" label="Снимок" onClick={p.onShot} disabled={!p.canProcess} />
          <Tool icon="stats" label="Статистика" on={!!s.stats} onClick={() => saveSettings({ stats: !s.stats })} />
          <Tool icon="reload" label="Перезагрузить поток" onClick={p.onReload} />
          {p.onPip && <Tool icon="pip" label="Картинка в картинке" onClick={p.onPip} />}
        </div>

        {p.voices && p.voices.length > 1 && (
          <Row title="Озвучка">
            {p.voices.map((v) => (
              <Chip key={v.id} on={v.id === p.voice} onClick={() => v.id !== p.voice && p.onVoice?.(v.id)}>
                {v.title}
              </Chip>
            ))}
          </Row>
        )}
        {p.list && p.list.length > 1 && (
          <Row title="Серия">
            <select
              className="field"
              aria-label="Серия"
              value={p.episode.id}
              onChange={(e) => {
                const to = p.list!.find((x) => x.id === e.target.value);
                if (to) p.onEpisode(to);
              }}
            >
              {p.list.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.ordinal} серия{e.name ? ` · ${e.name}` : ''}
                </option>
              ))}
            </select>
          </Row>
        )}
        {p.local !== undefined && (
          <Row title="Откуда смотреть">
            <Chip on={p.local} onClick={() => !p.local && p.onLocal()}>Скачанная</Chip>
            <Chip on={!p.local} onClick={() => p.local && p.onLocal()}>Онлайн</Chip>
          </Row>
        )}
        <Row title="Качество" note={p.options.length ? 'Выбранное качество само не меняется, даже при слабом интернете.' : undefined}>
          {p.options.map((o) => {
            const on = !p.upscale && p.current !== 'auto' && !!p.current && optionId(p.current) === optionId(o);
            return (
              <Chip key={optionId(o)} on={on} onClick={() => p.onQuality(o)}>
                {optionName(o)}
                {on && real60 && !o.hfr && ' · 60 FPS'}
              </Chip>
            );
          })}
          {p.canAuto && (
            <Chip on={!p.upscale && p.current === 'auto'} onClick={() => p.onQuality('auto')}>
              Авто
            </Chip>
          )}
          {!p.options.length && <span className="muted">{p.local ? 'Как скачано' : 'Одно, как отдаёт сервер'}</span>}
        </Row>
        {p.bigger.length > 0 && (
          <Row title="Апскейл" note="Такого файла у источника нет: картинку увеличивает ваше устройство. Сильнее греет телефон.">
            {p.bigger.map(([h, name]) => (
              <Chip key={h} on={p.upscale === h} onClick={() => p.onUpscale(h)}>
                {name}
              </Chip>
            ))}
          </Row>
        )}
        <Row title="Скорость">
          {RATES.map((r) => (
            <Chip key={r} on={p.rate === r} onClick={() => p.onRate(r)}>
              {String(r).replace('.', ',')}×
            </Chip>
          ))}
        </Row>
        <Row title="Локальное улучшение чёткости" note={p.canProcess ? 'Обработка на вашем устройстве. Сильнее греет телефон и тратит заряд.' : 'Сервер этого видео не разрешает обработку.'}>
          {SHARP.map(([id, name]) => (
            <Chip key={id} on={(s.sharp ?? 'off') === id} disabled={!p.canProcess} onClick={() => saveSettings({ sharp: id })}>
              {name}
            </Chip>
          ))}
        </Row>
        <Slider
          title="Громкость"
          max={p.canBoost ? 2 : 1}
          value={p.volume}
          onChange={p.onVolume}
          note={p.volume > 1 ? 'Выше 100% звук может хрипеть.' : undefined}
        />
        <Slider title="Яркость" min={0.3} max={1.5} value={p.brightness} onChange={p.onBrightness} />
        <Row title="Размер картинки">
          <Chip on={!s.fill} onClick={() => saveSettings({ fill: false })}>Вписать</Chip>
          <Chip on={!!s.fill} onClick={() => saveSettings({ fill: true })}>Заполнить</Chip>
        </Row>
        <div className="player__opts">
          <Switch label="Режим кинотеатра" on={!!s.theater} onChange={(v) => saveSettings({ theater: v })} />
          {s.theater && <Switch label="Подсветка вокруг плеера" on={s.glow ?? true} onChange={(v) => saveSettings({ glow: v })} />}
        </div>
        <Row title="Таймер сна" note={typeof p.sleep === 'number' ? `Пауза через ${clock((p.sleep - Date.now()) / 1000)}` : undefined}>
          <Chip on={p.sleep === null} onClick={() => p.onSleep(null)}>Выкл</Chip>
          {[15, 30, 60].map((m) => (
            <Chip key={m} onClick={() => p.onSleep(Date.now() + m * 60_000)}>
              {m} мин
            </Chip>
          ))}
          <Chip on={p.sleep === 'end'} onClick={() => p.onSleep('end')}>Конец серии</Chip>
        </Row>
        <Row
          title="Повтор отрезка A–B"
          note={p.loop.a === undefined ? undefined : `${clock(p.loop.a)} — ${p.loop.b === undefined ? 'выберите конец' : clock(p.loop.b)}`}
        >
          <Chip on={p.loop.b !== undefined} onClick={p.onLoop}>
            {p.loop.a === undefined ? 'Начало здесь (A)' : p.loop.b === undefined ? 'Конец здесь (B)' : 'Убрать повтор'}
          </Chip>
        </Row>
        <div className="sheet__row">
          <h3>Заметки</h3>
          <form className="sheet__note" onSubmit={addNote}>
            <input className="field" value={text} maxLength={300} onChange={(e) => setText(e.target.value)} placeholder={`Заметка к ${clock(p.now())}`} aria-label="Текст заметки" />
            <button className="btn" disabled={!text.trim()}>
              Добавить
            </button>
          </form>
          <ul className="sheet__notes">
            {notes.map((n, i) => (
              <li key={`${n.t}${i}`}>
                <button onClick={() => p.onSeek(n.t)}>
                  <b>{clock(n.t)}</b> {n.text}
                </button>
                <button aria-label={`Удалить заметку ${clock(n.t)}`} onClick={() => setNotes(p.episodeId, notes.filter((_, k) => k !== i))}>
                  <Icon name="close" size={16} />
                </button>
              </li>
            ))}
          </ul>
        </div>
        <details className="sheet__keys">
          <summary>Горячие клавиши</summary>
          <dl>
            {KEYS.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </details>
      </section>
    </>
  );
}

function Row({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <div className="sheet__row" role="group" aria-label={title}>
      <h3>{title}</h3>
      <div className="sheet__chips">{children}</div>
      {note && <p>{note}</p>}
    </div>
  );
}
function Chip({ on, ...rest }: { on?: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return <button aria-pressed={!!on} {...rest} />;
}
function Tool({ icon, label, on, ...rest }: { icon: Parameters<typeof Icon>[0]['name']; label: string; on?: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button aria-pressed={on} {...rest}>
      <Icon name={icon} />
      {label}
    </button>
  );
}
function Slider({ title, min = 0, max, value, onChange, note }: { title: string; min?: number; max: number; value: number; onChange: (x: number) => void; note?: string }) {
  return (
    <label className="sheet__row">
      <h3>
        {title} <span>{Math.round(value * 100)}%</span>
      </h3>
      <input type="range" min={min} max={max} step={0.05} value={value} onChange={(e) => onChange(+e.target.value)} />
      {note && <p>{note}</p>}
    </label>
  );
}
