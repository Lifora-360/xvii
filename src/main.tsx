import './carry';
import './styles.css';
import { createRoot } from 'react-dom/client';
import { App } from './App';
createRoot(document.getElementById('root')!).render(<App />);
if (import.meta.env.MODE !== 'single' && 'serviceWorker' in navigator && location.protocol === 'https:' && !location.hostname.endsWith('appassets.xvii')) navigator.serviceWorker.register('./sw.js').catch(() => {});
