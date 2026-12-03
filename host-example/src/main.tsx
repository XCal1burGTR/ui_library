import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';

// Every import below is fetched from the deployed Xtremisx UI at runtime, not bundled here.
const ThemeProvider = lazy(() => import('xtremisxUi/ThemeProvider').then((m) => ({ default: m.ThemeProvider })));
const Button = lazy(() => import('xtremisxUi/Button').then((m) => ({ default: m.Button })));
const Card = lazy(() => import('xtremisxUi/Card').then((m) => ({ default: m.Card })));
const Badge = lazy(() => import('xtremisxUi/Badge').then((m) => ({ default: m.Badge })));

function App() {
  return (
    <ThemeProvider page defaultMode="dark" defaultAccent="green" defaultGlass>
      <div style={{ padding: 24, display: 'grid', gap: 16, maxWidth: 480 }}>
        <h1 id="host-title" style={{ margin: 0, color: 'var(--xu-fg)', fontFamily: 'system-ui' }}>Host app</h1>
        <Card>
          <p style={{ marginTop: 0, color: 'var(--xu-fg)' }}>
            This card, badge and button are loaded from the deployed Xtremisx UI. <Badge status="success" dot>remote</Badge>
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button id="host-btn">Green · dark · glass</Button>
            <Button accent="orange" mode="light" variant="outline">Orange · light</Button>
          </div>
        </Card>
      </div>
    </ThemeProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={<p style={{ padding: 24 }}>Loading Xtremisx UI…</p>}>
      <App />
    </Suspense>
  </StrictMode>,
);
