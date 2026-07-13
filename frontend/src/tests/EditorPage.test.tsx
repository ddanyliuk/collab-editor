import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@mui/material';
import * as Y from 'yjs';
import { theme } from '../theme';
import { TenantProvider } from '../context/TenantContext';
import { EditorPage } from '../pages/EditorPage';

const mocks = vi.hoisted(() => {
  type Listener = (...args: unknown[]) => void;

  class FakeProvider {
    static instances: FakeProvider[] = [];
    ydoc: unknown;
    listeners = new Map<string, Set<Listener>>();
    awareness = {
      setLocalStateField: vi.fn(),
      getStates: () => new Map(),
      on: vi.fn(),
      off: vi.fn(),
    };
    constructor(_url: string, _room: string, ydoc: unknown) {
      this.ydoc = ydoc;
      FakeProvider.instances.push(this);
    }
    on(event: string, cb: Listener) {
      if (!this.listeners.has(event)) this.listeners.set(event, new Set());
      this.listeners.get(event)!.add(cb);
    }
    off(event: string, cb: Listener) {
      this.listeners.get(event)?.delete(cb);
    }
    emit(event: string, ...args: unknown[]) {
      for (const cb of [...(this.listeners.get(event) ?? [])]) cb(...args);
    }
    destroy = vi.fn();
  }

  const editorProps: { current: Record<string, unknown> | null } = { current: null };
  return { FakeProvider, editorProps };
});

vi.mock('y-websocket', () => ({ WebsocketProvider: mocks.FakeProvider }));

vi.mock('@superdoc-dev/react', () => ({
  SuperDocEditor: (props: Record<string, unknown>) => {
    mocks.editorProps.current = props;
    return <div data-testid="superdoc-editor" />;
  },
}));

vi.mock('@superdoc-dev/react/style.css', () => ({}));

vi.mock('superdoc/ui/react', () => ({
  SuperDocUIProvider: ({ children }: { children: React.ReactNode }) => children,
  useSetSuperDoc: () => vi.fn(),
  useSuperDocUI: () => null,
  useSuperDocHost: () => null,
  useSuperDocCommand: () => ({ active: false, disabled: true, source: 'built-in' }),
  useSuperDocFontOptions: () => [],
  useSuperDocFontSizeOptions: () => [],
  useSuperDocComments: () => ({ items: [], activeIds: [], total: 0 }),
  useSuperDocSelection: () => ({ empty: true, quotedText: '' }),
}));

const DOC = {
  id: 'doc-1',
  tenantId: 'acme',
  originalName: 'contract.docx',
  fileUrl: '/uploads/acme/stored.docx',
  sizeBytes: 1000,
  createdAt: '2026-07-10T00:00:00.000Z',
  updatedAt: '2026-07-10T00:00:00.000Z',
};

function renderEditorPage() {
  return render(
    <ThemeProvider theme={theme}>
      <TenantProvider>
        <MemoryRouter initialEntries={['/documents/doc-1']}>
          <Routes>
            <Route path="/documents/:docId" element={<EditorPage />} />
          </Routes>
        </MemoryRouter>
      </TenantProvider>
    </ThemeProvider>,
  );
}

async function renderAndConnect() {
  renderEditorPage();
  expect(await screen.findByText('contract.docx')).toBeInTheDocument();
  const provider = mocks.FakeProvider.instances.at(-1)!;
  return provider;
}

describe('EditorPage collaboration bootstrap', () => {
  beforeEach(() => {
    localStorage.clear();
    mocks.FakeProvider.instances = [];
    mocks.editorProps.current = null;
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: async () => DOC }),
    );
  });

  it('does not mount the editor until the provider reports the first sync', async () => {
    const provider = await renderAndConnect();

    expect(screen.queryByTestId('superdoc-editor')).not.toBeInTheDocument();

    await act(async () => provider.emit('sync', true));

    expect(screen.getByTestId('superdoc-editor')).toBeInTheDocument();
  });

  it('shows a document loader until the first sync arrives', async () => {
    const provider = await renderAndConnect();

    expect(screen.getByTestId('document-loader')).toBeInTheDocument();
    expect(screen.getByText('Connecting to document…')).toBeInTheDocument();

    await act(async () => provider.emit('sync', true));

    expect(screen.queryByTestId('document-loader')).not.toBeInTheDocument();
  });

  it('marks the document as a new file when the synced room is empty', async () => {
    const provider = await renderAndConnect();

    await act(async () => provider.emit('sync', true));

    expect(mocks.editorProps.current?.document).toMatchObject({
      url: '/uploads/acme/stored.docx',
      type: 'docx',
      name: 'contract.docx',
      isNewFile: true,
    });
  });

  it('does not re-seed when the synced room already has content', async () => {
    const provider = await renderAndConnect();

    const ydoc = provider.ydoc as Y.Doc;
    ydoc.getXmlFragment('supereditor').insert(0, [new Y.XmlText('existing content')]);

    await act(async () => provider.emit('sync', true));

    expect(mocks.editorProps.current?.document).toMatchObject({ isNewFile: false });
  });

  it('treats a room with synced document parts as non-empty', async () => {
    const provider = await renderAndConnect();

    (provider.ydoc as Y.Doc).getMap('parts').set('word/document.xml', 'x');

    await act(async () => provider.emit('sync', true));

    expect(mocks.editorProps.current?.document).toMatchObject({ isNewFile: false });
  });

  it('ignores non-final sync events', async () => {
    const provider = await renderAndConnect();

    await act(async () => provider.emit('sync', false));

    expect(screen.queryByTestId('superdoc-editor')).not.toBeInTheDocument();
  });

  it('shows an error state when the document does not exist for the tenant', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        statusText: 'Not Found',
        json: async () => ({ error: 'Document not found for this tenant' }),
      }),
    );
    renderEditorPage();

    expect(await screen.findByText('Document not found for this tenant')).toBeInTheDocument();
    expect(mocks.FakeProvider.instances).toHaveLength(0);
  });
});
