// Эти модули работают и на сервере, и прямо в браузере (сборка без сервера, см. README).
export const env = globalThis.process?.env ?? {};
export const inBrowser = typeof window !== 'undefined';
// Своё имя представляем только с сервера: в браузере лишний заголовок усложняет запрос CORS.
export const UA = inBrowser ? {} : { 'user-agent': 'AniPolka' };

/** Готовый указатель «что где есть» для сборки без сервера: обходить все базы с телефона слишком долго. */
let load = null;
export const setSnapshot = (f) => (load = f);
export const snapshot = () => load?.() ?? null;
