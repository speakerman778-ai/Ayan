import { useEffect, useState, type ReactNode } from 'react';

// Отпечаток кода (SHA-256), сам код в репозитории не хранится. Пусто — сайт открыт всем.
const HASH: string = import.meta.env.VITE_LOCK ?? '';
const KEY = 'anipolka:key';

async function fits(code: string) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code.trim().toLowerCase()));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, '0')).join('') === HASH;
}

/** Вход по коду или по ссылке вида /#key=код. Это замок от посторонних глаз, а не шифрование: код сайта открыт. */
export function Lock({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(!HASH);
  const [ready, setReady] = useState(!HASH);
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState(false);

  const attempt = async (x: string) => {
    if (!(await fits(x))) return false;
    try {
      localStorage.setItem(KEY, x);
    } catch {
      /* частный режим: спросим в следующий раз */
    }
    setOpen(true);
    return true;
  };
  useEffect(() => {
    if (!HASH) return;
    const fromLink = /^#key=(.+)$/.exec(location.hash)?.[1];
    if (fromLink) history.replaceState(null, '', '#/');
    void attempt(fromLink ?? localStorage.getItem(KEY) ?? '').finally(() => setReady(true));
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
