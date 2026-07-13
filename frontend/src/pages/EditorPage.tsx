import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { SuperDocEditor, type DocumentMode, type SuperDocReadyEvent } from '@superdoc-dev/react';
import '@superdoc-dev/react/style.css';
import { SuperDocUIProvider, useSetSuperDoc } from 'superdoc/ui/react';
import { Box, CircularProgress, Alert, Stack, Typography } from '@mui/material';
import { useTenant } from '../context/TenantContext';
import { api } from '../api/client';
import { type Collaborator } from '../components/PresenceBar';
import { DocumentHeaderBar } from '../components/DocumentHeaderBar';
import { CustomToolbar } from '../components/CustomToolbar';
import { ActivitySidebar } from '../components/ActivitySidebar';
import type { DocumentSummary } from '../types';

const WS_BASE = import.meta.env.VITE_WS_BASE ?? `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`;

const CURRENT_USER_KEY = 'superdoc-collab:userName';

function getOrCreateUserName(): string {
  const existing = localStorage.getItem(CURRENT_USER_KEY);
  if (existing) return existing;
  const name = `Guest ${Math.floor(1000 + Math.random() * 9000)}`;
  localStorage.setItem(CURRENT_USER_KEY, name);
  return name;
}

/** Centered loader for the editor surface, shown until the document content
 * is actually rendered (room sync, then SuperDoc's docx parse/paint). */
function DocumentLoader({ label }: { label: string }) {
  return (
    <Stack
      alignItems="center"
      justifyContent="center"
      spacing={1.5}
      // minHeight keeps the spinner visually centered even when rendered
      // inside the wrapper's auto-height loading container.
      sx={{ flexGrow: 1, height: '100%', minHeight: 240 }}
      data-testid="document-loader"
    >
      <CircularProgress color="secondary" />
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
    </Stack>
  );
}

/**
 * The controller context is scoped to the editor page (not the app root) so
 * the SuperDoc bundle stays out of the home page chunk and the controller's
 * lifetime matches the page: it is destroyed on navigation away.
 */
export function EditorPage() {
  return (
    <SuperDocUIProvider>
      <EditorPageContent />
    </SuperDocUIProvider>
  );
}

function EditorPageContent() {
  const { docId } = useParams<{ docId: string }>();
  const { tenantId } = useTenant();
  const navigate = useNavigate();
  const setSuperDoc = useSetSuperDoc();

  const [doc, setDoc] = useState<DocumentSummary | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>(
    'connecting',
  );
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [documentMode, setDocumentMode] = useState<DocumentMode>('editing');

  const userName = useMemo(() => getOrCreateUserName(), []);
  // State (not refs): setting a ref doesn't re-render, so gating the editor
  // JSX on refs would leave it unmounted until an unrelated state update.
  // Set only after the provider's first sync, so `roomIsEmpty` reflects the
  // server's actual room state (see the sync handler below).
  const [collab, setCollab] = useState<{
    ydoc: Y.Doc;
    provider: WebsocketProvider;
    roomIsEmpty: boolean;
  } | null>(null);

  // SuperDocEditor tears down and recreates the whole SuperDoc instance when
  // the `user` or `modules` prop identity changes, and destroying an instance
  // also destroys the collaboration provider passed to it. Keep both stable
  // across presence/status re-renders.
  const editorUser = useMemo(
    () => ({ name: userName, email: `${userName.replace(/\s+/g, '.').toLowerCase()}@guest.local` }),
    [userName],
  );
  const editorModules = useMemo(
    () =>
      collab
        ? { collaboration: { ydoc: collab.ydoc, provider: collab.provider }, comments: {} }
        : null,
    [collab],
  );

  // With the collaboration module enabled, SuperDoc drops the document URL
  // unless the entry carries `isNewFile: true` — without it a fresh (empty)
  // room renders as a blank page. Pass the object form with `isNewFile`
  // computed from the synced room state; SuperDoc still re-guards against
  // double-seeding with its own ydoc-content check.
  const editorDocument = useMemo(
    () =>
      collab && doc
        ? {
            url: api.fileUrl(doc.fileUrl),
            type: 'docx',
            name: doc.originalName,
            isNewFile: collab.roomIsEmpty,
          }
        : null,
    [collab, doc],
  );

  // Feed the SuperDoc instance into the SuperDocUIProvider controller; the
  // decoupled toolbar/sidebar consume it via superdoc/ui/react hooks.
  const handleReady = useCallback(
    (event: SuperDocReadyEvent) => {
      setSuperDoc(event.superdoc);
    },
    [setSuperDoc],
  );

  useEffect(() => {
    if (!docId) return;
    let cancelled = false;
    api
      .getDocument(tenantId, docId)
      .then((d) => {
        if (!cancelled) setDoc(d);
      })
      .catch((err) => {
        if (!cancelled) setLoadError(err instanceof Error ? err.message : 'Document not found');
      });
    return () => {
      cancelled = true;
    };
  }, [docId, tenantId]);

  useEffect(() => {
    if (!docId || !doc) return;

    const ydoc = new Y.Doc();
    const provider = new WebsocketProvider(WS_BASE, 'room', ydoc, {
      params: { tenant: tenantId, doc: docId },
      // y-websocket builds the URL as `${WS_BASE}/${roomName}?...params`; we
      // pass a fixed roomName segment and rely on the query params (which the
      // backend actually uses) for the true multi-tenant room identity.
    });

    // Mount the editor only after the initial sync: deciding whether to seed
    // the room before the server state has arrived would make an existing
    // room look empty (double-seed) and a fresh room mount blank. The
    // emptiness check mirrors SuperDoc's own (supereditor fragment, parts
    // map, legacy meta.docx flag).
    const onSync = (synced: boolean) => {
      if (!synced) return;
      provider.off('sync', onSync);
      const roomIsEmpty =
        ydoc.getXmlFragment('supereditor').length === 0 &&
        ydoc.getMap('parts').size === 0 &&
        !ydoc.getMap('meta').has('docx');
      setCollab({ ydoc, provider, roomIsEmpty });
    };
    provider.on('sync', onSync);

    provider.awareness.setLocalStateField('user', {
      name: userName,
      color: `#${Math.floor(Math.random() * 0xffffff)
        .toString(16)
        .padStart(6, '0')}`,
    });

    provider.on('status', ({ status }: { status: 'connecting' | 'connected' | 'disconnected' }) => {
      setConnectionStatus(status);
    });

    const updatePresence = () => {
      const states = [...provider.awareness.getStates().entries()];
      setCollaborators(
        states
          .filter(([, state]) => state.user)
          .map(([clientId, state]) => ({
            clientId,
            name: state.user.name as string,
            color: state.user.color as string,
          })),
      );
    };
    provider.awareness.on('change', updatePresence);
    updatePresence();

    return () => {
      provider.off('sync', onSync);
      provider.awareness.off('change', updatePresence);
      provider.destroy();
      ydoc.destroy();
      setCollab(null);
    };
  }, [docId, doc, tenantId, userName]);

  if (loadError) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="error">{loadError}</Alert>
      </Box>
    );
  }

  if (!doc) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress color="secondary" />
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Independent header band: navigation, title, presence. Knows nothing
          about the editor instance or toolbar commands. */}
      <DocumentHeaderBar
        title={doc.originalName}
        documentMode={documentMode}
        collaborators={collaborators}
        connectionStatus={connectionStatus}
        onBack={() => navigate('/')}
      />

      {/* Independent toolbar band: reads command state and dispatches through
          the SuperDocUIProvider controller — no editor handles passed down.
          Renders before the editor mounts (buttons disabled until ready). */}
      <CustomToolbar documentMode={documentMode} onDocumentModeChange={setDocumentMode} />

      <Box sx={{ flexGrow: 1, display: 'flex', minHeight: 0}}>
        <Box sx={{ flexGrow: 1, overflow: 'auto', display: 'flex', flexDirection: 'column', padding: '20px 0 8px 8px' }}>
          {editorModules && editorDocument ? (
            <SuperDocEditor
              document={editorDocument}
              documentMode={documentMode}
              user={editorUser}
              hideToolbar
              modules={editorModules}
              onReady={handleReady}
              // The wrapper hides the editor container and renders this
              // instead until SuperDoc reports ready (docx parsed and painted).
              renderLoading={() => <DocumentLoader label="Preparing document…" />}
            />
          ) : (
            // Provider created but first room sync not yet received.
            <DocumentLoader label="Connecting to document…" />
          )}
        </Box>

        {/* Independent activity band: comments feed + actions through the
            controller context, same pattern as the toolbar. */}
        <ActivitySidebar />
      </Box>
    </Box>
  );
}
