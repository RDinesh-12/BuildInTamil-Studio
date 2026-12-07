import {createRoot} from 'react-dom/client';
import './index.css';
import App from './App';
import {playgamaBridge} from './utils/playgamaBridge';

// Start Playgama Bridge initialization immediately at bootstrap without blocking initial dark-canvas mount
void playgamaBridge.init();

const root = createRoot(document.getElementById('root')!);
root.render(
  <div
    style={{
      position: 'relative',
      width: '100%',
      height: '100%',
      overflow: 'hidden',
    }}>
    <App />
  </div>,
);
