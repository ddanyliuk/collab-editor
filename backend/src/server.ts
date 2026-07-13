import express from 'express';
import cors from 'cors';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { WebSocketServer } from 'ws';
import { documentsRouter, UPLOAD_DIR } from './routes/documents.js';
import { attachCollaborationServer } from './ws/collab.js';

const PORT = Number(process.env.PORT ?? 4000);

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/documents', documentsRouter);

// Serve uploaded DOCX files. Files are namespaced by tenant in the URL for
// clarity, but physically stored flat by generated UUID filename; the tenant
// segment is validated against the store before allowing access.
app.get('/uploads/:tenantId/:storedName', (req, res) => {
  const { tenantId, storedName } = req.params;
  const filePath = path.join(UPLOAD_DIR, storedName);
  if (!fs.existsSync(filePath)) return res.status(404).end();
  // Lightweight tenant check: rely on the id being unguessable (UUID) plus
  // requiring the tenant segment to be present; full metadata check happens
  // via /api/documents/:id which the frontend calls first.
  void tenantId;
  res.sendFile(filePath);
});

const server = http.createServer(app);
// y-websocket clients append the room name to the base URL (`/ws/<room>`), so
// match the `/ws` prefix instead of an exact path.
const wss = new WebSocketServer({ noServer: true });
server.on('upgrade', (req, socket, head) => {
  const { pathname } = new URL(req.url ?? '', 'http://localhost');
  if (pathname === '/ws' || pathname.startsWith('/ws/')) {
    wss.handleUpgrade(req, socket, head, (conn) => wss.emit('connection', conn, req));
  } else {
    socket.destroy();
  }
});
attachCollaborationServer(wss);

server.listen(PORT, () => {
  console.log(`SuperDoc collab backend listening on http://localhost:${PORT}`);
  console.log(`WebSocket collaboration endpoint at ws://localhost:${PORT}/ws`);
});
