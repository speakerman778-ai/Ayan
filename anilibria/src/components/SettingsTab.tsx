import { useEffect, useState } from 'react';
import { freeSpace, megabytes, useDownloads } from '../lib/downloads';
import { saveSettings, useSettings } from '../lib/store';
import { Switch } from './Player';

const QUALITY: [number | 'auto', string][] = [
  [480, '480p'],
  [720, '720p'],
  [1080, '1080p'],
  [1440, '2K, если есть'],
  [2160, '4K, если есть'],
  ['auto', 'Авто'],
];

/** «Профиль → Настройки». */
export function SettingsTab() {
  const s = useSettings();
  const downloads = useDownloads();
  const [space, setSpace] = useState<{ free: number; used: number } | null>(null);
  useEffect(() => void freeSpace().then(setSpace), []);
  const quality = s.quality ?? (window.innerWidth < 700 ? 720 : 1080);
  const videos = downloads.reduce((a, d) => a + d.bytes, 0);

  // Кэш — это файлы самого сайта. Вместе с ним убираем и его службу: после перезагрузки она поставится заново.
  const clear = async () => {
    for (const r of (await navigator.serviceWorker?.getRegistrations?.()) ?? []) await r.unregister();
    if ('caches' in window) for (const k of await caches.keys()) await caches.delete(k);
    location.reload();
  };
  return (
    <div className="prefs">
      <label>
        Качество по умолчанию
        <select
          className="field"
          value={String(quality)}
          disabled={s.saver}
          onChange={(e) => saveSettings({ quality: e.target.value === 'auto' ? 'auto' : Number(e.target.value), upscale: 0 })}
        >
          {QUALITY.map(([v, name]) => (
            <option key={v} value={v}>
              {name}
            </option>
          ))}
        </select>
        <small>Если такого качества нет, включится ближайшее ниже.</small>
      </label>
      <div>
        <Switch
          label="Экономия трафика"
          on={!!s.saver}
          onChange={(v) => saveSettings(v ? { saver: true, quality: 480, upscale: 0 } : { saver: false, quality: window.innerWidth < 700 ? 720 : 1080 })}
        />
        <small>Видео в 480p и список серий без картинок.</small>
      </div>
      <div>
        <Switch label="Автопропуск опенинга и эндинга" on={!!s.autoSkip} onChange={(v) => saveSettings({ autoSkip: v })} />
      </div>
      <div>
        <Switch label="Включать следующую серию сразу" on={!!s.autoNext} onChange={(v) => saveSettings({ autoNext: v })} />
      </div>
      <div>
        <p>
          Память: скачанное видео {videos ? megabytes(videos) : '0 МБ'}
          {space && `, всего у сайта ${megabytes(space.used)}, свободно ${megabytes(space.free)}`}
        </p>
        <button className="btn" disabled={!navigator.onLine} onClick={() => void clear()}>
          Очистить кэш сайта
        </button>
        <small>Скачанные серии, история и списки останутся.</small>
      </div>
    </div>
  );
}
