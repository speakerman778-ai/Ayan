import '@fontsource-variable/onest';
import './styles.css';
import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { Icon } from './components/Icon';
import { Lock } from './components/Lock';
import { SearchBox } from './components/SearchBox';
import { EmptyState, OfflineBanner } from './components/States';
import { STATIC } from './lib/api';
import { useScrollMemory } from './lib/hooks';
import { applyLook } from './lib/look';
import { AllPage } from './pages/AllPage';
import { CatalogPage } from './pages/CatalogPage';
import { HomePage } from './pages/HomePage';
import { LibraryPage } from './pages/LibraryPage';
import { UpdatesPage } from './pages/UpdatesPage';

const ReleasePage = lazy(() => import('./pages/ReleasePage'));
const AnimePage = lazy(() => import('./pages/AnimePage'));
const OfflinePage = lazy(() => import('./pages/OfflinePage'));
const VostPage = lazy(() => import('./pages/VostPage'));

function App() {
  useScrollMemory();
  const { pathname } = useLocation();
  return (
    <>
      <header className="top">
        <div className="top__in">
          <Link to="/" className="logo">
            <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" width="28" height="28" />
            <span>АниПолка</span>
          </Link>
          <nav className="nav" aria-label="Разделы">
            <NavLink to="/" end>
              <Icon name="home" /> Главная
            </NavLink>
            <NavLink to="/search" className={({ isActive }) => (isActive || pathname === '/all' || pathname === '/catalog' ? 'active' : '')}>
              <Icon name="search" /> Поиск
            </NavLink>
            <NavLink to="/updates">
              <Icon name="calendar" /> Обновления
            </NavLink>
            <NavLink to="/my">
              <Icon name="shelf" /> Профиль
            </NavLink>
          </nav>
          <SearchBox />
        </div>
      </header>
      <OfflineBanner />
      <main>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<AllPage key="watch" watch />} />
            <Route path="/all" element={<AllPage key="all" />} />
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/anime/:id" element={<AnimePage />} />
            <Route path="/vost/:id" element={<VostPage />} />
            <Route path="/updates" element={<UpdatesPage />} />
            <Route path="/offline/:id" element={<OfflinePage />} />
            <Route path="/my" element={<LibraryPage />} />
            <Route path="/release/:id" element={<ReleasePage />} />
            <Route
              path="*"
              element={
                <EmptyState title="Такой страницы нет">
                  <Link className="btn btn--accent" to="/">
                    На главную
                  </Link>
                </EmptyState>
              }
            />
          </Routes>
        </Suspense>
      </main>
    </>
  );
}

// Без сервера некому отдать страницу по глубокой ссылке, поэтому адрес живёт после #.
const Router = STATIC ? HashRouter : BrowserRouter;

// Сайт открывается без интернета. Работает только по https или на localhost.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {}));
}

applyLook();
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Lock>
      <Router>
        <App />
      </Router>
    </Lock>
  </StrictMode>,
);
