# SuperDoc Collab

A quick, functional multi-tenant, real-time collaborative DOCX editor built on
[SuperDoc](https://docs.superdoc.dev).

- **Backend**: Node, Express (REST), `ws` + `y-websocket` (real-time collaboration).
- **Frontend**: React, TypeScript, Vite, MUI, React Router, Vitest.
- **Collaboration**: Yjs CRDT, synced over a raw WebSocket using the pattern
  documented at `modules.collaboration = { ydoc, provider }`.

## How it works

1. **Home page** (`/`) — pick a tenant (top right) and drop a `.docx` file.
   Uploading creates a document record on the backend and redirects to
   `/documents/:id`.
2. **Editor page** (`/documents/:id`) — the id is a UUID in the URL. The page
   fetches the document's metadata, opens a `Y.Doc` + `WebsocketProvider`,
   waits for the first sync (so a fresh room seeds from the uploaded file
   exactly once — `isNewFile` is decided from the synced room state), and
   renders `<SuperDocEditor>` with `modules.collaboration` wired to that
   provider. Anyone who opens the same URL joins the same live room and sees
   edits, cursors, and presence in real time.
3. **Decoupled editor UI** — the page chrome is built on the official
   `superdoc/ui/react` controller (`SuperDocUIProvider` + hooks), not on
   prop-drilled editor handles: `CustomToolbar` (font, formatting, alignment,
   lists, link, clear, undo/redo, mode, export) and `ActivitySidebar`
   (threaded comments: create-from-selection, reply, resolve, delete,
   click-to-focus) each talk to the controller from context and render
   independently of the editor mount.
4. **Multi-tenancy** — every REST call and WebSocket connection carries a
   `tenantId`. Rooms are namespaced `tenant::docId` server-side, so tenants are
   fully isolated from each other even though the UI is one shared app. There's
   no auth here — tenant is just a client-chosen string — so treat this as a
   structural demonstration of isolation, not a security boundary.

## Run it

Both apps read configuration from a local `.env` file — copy the committed
example first:

### Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev   # http://localhost:4000, WebSocket at ws://localhost:4000/ws
```

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev   # http://localhost:5173, proxies /api, /uploads and /ws to :4000
```

Open two browser windows (or two tenants' worth of tabs) at
`http://localhost:5173`, upload a document in one, open the same document URL
in the other, and edit simultaneously.

### Tests

```bash
cd frontend
npm test
```

## Prototype limitations (by design, for speed)

- **In-memory persistence only.** Document metadata and Yjs room state live in
  memory (`y-websocket`'s default in-memory doc map); restarting the backend
  loses all collaboration state (uploaded `.docx` files themselves stay on
  disk in `backend/uploads`, but their collaborative edit history does not
  persist). For production, back this with a durable Yjs persistence
  provider (e.g. Hocuspocus, YHub, or a custom LevelDB/Postgres adapter) and a
  real database for document metadata.
- **No authentication.** Tenant and user identity are self-reported by the
  client. Add real auth (and use it to derive `tenantId`) before deploying
  this anywhere but a local demo.
- **No horizontal scaling.** A single Node process holds all rooms in memory;
  running multiple instances would require a shared Yjs backend (e.g. Redis
  pub/sub via `y-redis`, or Hocuspocus) so edits propagate across instances.

## Project structure

```
backend/
  src/
    server.ts            Express + WebSocket bootstrap (/ws upgrade routing)
    store.ts             In-memory, tenant-scoped document metadata store
    routes/documents.ts  Upload / list / get / delete REST endpoints
    ws/collab.ts         y-websocket wiring with tenant-namespaced rooms
frontend/
  src/
    api/client.ts              Tenant-aware REST client
    context/TenantContext.tsx  Client-side tenant selection
    pages/HomePage.tsx         Upload + document list (with delete)
    pages/EditorPage.tsx       SuperDocUIProvider + Yjs wiring + page layout
    components/
      CustomToolbar.tsx        Decoupled toolbar on superdoc/ui/react hooks
      ActivitySidebar.tsx      Threaded comments sidebar on the same hooks
      DocumentHeaderBar.tsx    Navigation / title / presence band
      PresenceBar.tsx          Connection chip + collaborator avatars
      UploadDropzone.tsx       Drag-and-drop .docx upload
      toolbar/                 Reusable toolbar primitives + theme-derived tokens
    test/                      Vitest unit/component tests
```
