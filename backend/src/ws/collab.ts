import type { IncomingMessage } from 'node:http';
import type { WebSocketServer, WebSocket } from 'ws';
// y-websocket's server-side helper sets up Yjs sync + awareness on a raw ws connection.
// It keeps one shared Y.Doc per "docName" (room) in its own in-memory map.
// @ts-expect-error -- no bundled types for the utils subpath
import { setupWSConnection } from 'y-websocket/bin/utils';
import { documentStore } from '../store.js';

/**
 * Builds the isolated room name for a tenant + document pair. Yjs rooms are
 * completely independent, so namespacing by tenant means one tenant's
 * WebSocket traffic never touches another tenant's document state, even if
 * two tenants happened to reuse the same document id (which cannot happen
 * here since ids are UUIDs, but the namespacing is what makes isolation a
 * property of the system rather than an accident of unique ids).
 */
export function roomName(tenantId: string, docId: string): string {
  return `${tenantId}::${docId}`;
}

export function attachCollaborationServer(wss: WebSocketServer) {
  wss.on('connection', (conn: WebSocket, req: IncomingMessage) => {
    const url = new URL(req.url ?? '', 'http://localhost');
    const tenantId = url.searchParams.get('tenant') ?? '';
    const docId = url.searchParams.get('doc') ?? '';

    if (!tenantId || !docId) {
      conn.close(4000, 'tenant and doc query params are required');
      return;
    }

    const record = documentStore.get(tenantId, docId);
    if (!record) {
      conn.close(4004, 'Document not found for this tenant');
      return;
    }

    documentStore.touch(docId);

    // gc:true lets Yjs garbage-collect old structs once they're no longer needed.
    setupWSConnection(conn, req, { docName: roomName(tenantId, docId), gc: true });
  });
}
