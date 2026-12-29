import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

// Регистрируем Service Worker для офлайн-работы и установки на Android / в браузер.
registerSW({
  immediate: true,
});

// Монтируем корневое React-приложение YarnMate.
createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
