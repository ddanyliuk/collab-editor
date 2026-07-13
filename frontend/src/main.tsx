import { createRoot } from 'react-dom/client';
import { App } from './App';

// No StrictMode: its dev-only double-mount destroys the shared Yjs provider.
// SuperDoc's destroy() tears down the collaboration provider passed to it
// (see superdoc #cleanupCollaboration), so the second strict-mode mount would
// receive an already-destroyed provider and the editor would stay offline.
createRoot(document.getElementById('root')!).render(<App />);
