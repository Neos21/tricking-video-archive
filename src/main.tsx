import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';

import App from './app';

import './styles.css';

// 静的 import を避け、公開ビルドではコンポーネント自体を取り除く
const DevExample = import.meta.env.DEV ? lazy(() => import('./dev-example')) : null;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    {DevExample && <Suspense fallback={null}><DevExample /></Suspense>}
  </StrictMode>
);
