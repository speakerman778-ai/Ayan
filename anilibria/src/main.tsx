import '@fontsource-variable/onest';
import './styles.css';
import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, NavLink, Route, Routes } from 'react-router-dom';
import { Icon } from './components/Icon';
import { SearchBox } from './components/SearchBox';
import { EmptyState } from './components/States';
import { useScrollMemory } from './lib/hooks';
import { AllPage } from './pages/AllPage';
import { CatalogPage } from './pages/CatalogPage';
import { LibraryPage } from './pages/LibraryPage';
import { UpdatesPage } from './pages/UpdatesPage';

const ReleasePage = lazy(() => import('./pages/ReleasePage'));
const AnimePage = lazy(() => import('./pages/AnimePage'));
const OfflinePage = lazy(() => import('./pages/OfflinePage'));
const VostPage = lazy(() => import('./pages/VostPage'));

function App() {
  useScrollMemory();
  return (
    <>
      <header className="top">
        <div className="top__in">
          <Link to="/" className="logo">
            <img src="/icon.svg" alt="" width="28" height="28" />
            <span>АниПолка</span>
          </Link>
          <nav className="nav" aria-label="Разделы">
            <NavLink to="/" end>
              <Icon name="grid" /> Каталог
            </NavLink>
            <NavLink to="/all">
              <Icon name="search" /> Все аниме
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
      <main>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<CatalogPage />} />
            <Route path="/all" element={<AllPage />} />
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
                    Открыть каталог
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

// Сайт открывается без интернета. Работает только по https или на localhost.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => void navigator.serviceWorker.register('/sw.js').catch(() => {}));
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
