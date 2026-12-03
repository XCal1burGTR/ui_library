import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, ToastProvider } from '../src';
import { App } from './App';
import './demo.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider page storageKey="xtremisx-demo-theme" defaultMode="system" defaultAccent="blue">
      <ToastProvider>
        <App />
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>,
);
