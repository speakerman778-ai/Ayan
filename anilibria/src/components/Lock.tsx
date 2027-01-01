import { useEffect, useState, type ReactNode } from 'react';

// Отпечаток кода (SHA-256), сам код в репозитории не хранится. Пусто — сайт открыт всем.
const HASH: string = import.meta.env.VITE_LOCK ?? '';
const KEY = 'anipolka:key';

// Русские буквы, похожие на латинские: код часто набирают с русской раскладки.
const LOOKALIKE: Record<string, string> = { а: 'a', в: 'b', е: 'e', к: 'k', м: 'm', о: 'o', р: 'p', с: 'c', т: 't', у: 'y', х: 'x' };
/** Код, ссылка с кодом целиком, лишние пробелы и точки — всё сводим к самому коду. */
const tidy = (x: string) =>
  x.replace(/^.*key=/is, '').toLowerCase().replace(/[а-я]/g, (c) => LOOKALIKE[c] ?? c).replace(/[^a-z0-9]/g, '');

const linkKey = () => /^#\/?(?:\?)?key=(.+)$/.exec(location.hash)?.[1];

/**
 * На айфоне у иконки «Домой» своя память, и код из Safari она не видит. Поэтому оставляем код в адресе страницы:
 * без манифеста Safari сохраняет в иконку именно этот адрес.
 */
function keepForIcon(code: string) {
  if (!/iPhone|iPad|iPod/.test(navigator.userAgent) && !(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return;
  document.querySelector('link[rel="manifest"]')?.remove();
  const url = new URL(location.href);
  url.searchParams.set('key', code);
  history.replaceState(history.state, '', url);
}

async function fits(code: string) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, '0')).join('') === HASH;
}

/** Вход по коду или по ссылке вида /#key=код. Это замок от посторонних глаз, а не шифрование: код сайта открыт. */
export function Lock({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(!HASH);
  const [ready, setReady] = useState(!HASH);
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState(false);

  const attempt = async (input: string) => {
    const x = tidy(input);
    if (!(await fits(x))) return false;
    try {
      localStorage.setItem(KEY, x);
    } catch {
      /* частный режим: спросим в следующий раз */
    }
    keepForIcon(x);
    setOpen(true);
    return true;
  };
  useEffect(() => {
    if (!HASH) return;
    const start = async () => {
      const link = linkKey();
      if (link) history.replaceState(null, '', '#/');
      let saved: string | null = null;
      try {
        saved = localStorage.getItem(KEY);
      } catch {
        /* память закрыта */
      }
      for (const x of [link, new URLSearchParams(location.search).get('key'), saved]) if (x && (await attempt(x))) break;
      setReady(true);
    };
    void start();
    // Ссылку с кодом открыли поверх уже открытой вкладки: страница при этом не перезагружается.
    const again = () => {
      const link = linkKey();
      if (!link) return;
      location.replace('#/');
      void attempt(link);
    };
    window.addEventListener('hashchange', again);
    return () => window.removeEventListener('hashchange', again);
  }, []);

  if (open) return children;
  if (!ready) return null;
  return (
    <form
      className="state"
      onSubmit={(e) => {
        e.preventDefault();
        void attempt(code).then((ok) => setWrong(!ok));
      }}
    >
      <h1>Сайт закрыт</h1>
      <p>Введите код доступа.</p>
      <input className="field" value={code} onChange={(e) => setCode(e.target.value)} aria-label="Код доступа" autoCapitalize="none" autoCorrect="off" autoComplete="off" />
      {wrong && <p role="alert">Код не подошёл.</p>}
      <button className="btn btn--accent">Открыть</button>
    </form>
  );
}
