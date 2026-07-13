import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@mui/material';
import { theme } from '../theme';
import { CustomToolbar } from '../components/CustomToolbar';

const mocks = vi.hoisted(() => {
  const execute = vi.fn();
  const hostExport = vi.fn().mockResolvedValue(undefined);
  const state = {
    ui: { toolbar: { execute } } as unknown,
    commandStates: {} as Record<string, { active: boolean; disabled: boolean; value?: unknown }>,
    fontOptions: [
      { label: 'Arial', value: 'Arial', previewFamily: 'Arial' },
      { label: 'Georgia', value: 'Georgia', previewFamily: 'Georgia' },
    ],
    sizeOptions: [
      { label: '12', value: '12' },
      { label: '14', value: '14' },
    ],
  };
  return { execute, hostExport, state };
});

vi.mock('superdoc/ui/react', () => ({
  useSuperDocUI: () => mocks.state.ui,
  useSuperDocHost: () => ({ export: mocks.hostExport }),
  useSuperDocCommand: (id: string) =>
    mocks.state.commandStates[id] ?? { active: false, disabled: false, source: 'built-in' },
  useSuperDocFontOptions: () => mocks.state.fontOptions,
  useSuperDocFontSizeOptions: () => mocks.state.sizeOptions,
}));

function renderToolbar(onModeChange = vi.fn()) {
  return render(
    <ThemeProvider theme={theme}>
      <CustomToolbar documentMode="editing" onDocumentModeChange={onModeChange} />
    </ThemeProvider>,
  );
}

describe('CustomToolbar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.state.commandStates = {};
    mocks.state.ui = { toolbar: { execute: mocks.execute } };
  });

  it('executes payloadless commands through the controller', async () => {
    const user = userEvent.setup();
    renderToolbar();

    await user.click(screen.getByRole('button', { name: 'Bold' }));
    await user.click(screen.getByRole('button', { name: 'Undo' }));

    expect(mocks.execute).toHaveBeenCalledWith('bold');
    expect(mocks.execute).toHaveBeenCalledWith('undo');
  });

  it('reflects command active state via aria-pressed', () => {
    mocks.state.commandStates.bold = { active: true, disabled: false };
    renderToolbar();

    expect(screen.getByRole('button', { name: 'Bold', pressed: true })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Italic', pressed: false })).toBeInTheDocument();
  });

  it('disables a command button when the controller reports disabled', () => {
    mocks.state.commandStates.redo = { active: false, disabled: true };
    renderToolbar();

    expect(screen.getByRole('button', { name: 'Redo' })).toBeDisabled();
  });

  it('disables everything while the controller is not ready', () => {
    mocks.state.ui = null;
    renderToolbar();

    expect(screen.getByRole('button', { name: 'Bold' })).toBeDisabled();
    expect(screen.getByTestId('font-family-button')).toBeDisabled();
  });

  it('applies the default marker highlight on click', async () => {
    const user = userEvent.setup();
    renderToolbar();

    await user.click(screen.getByRole('button', { name: 'Highlight' }));

    expect(mocks.execute).toHaveBeenCalledWith('highlight-color', '#FFFF00');
  });

  it('removes the highlight when the selection is already highlighted', async () => {
    const user = userEvent.setup();
    mocks.state.commandStates['highlight-color'] = { active: true, disabled: false, value: '#FFFF00' };
    renderToolbar();

    const button = screen.getByRole('button', { name: 'Highlight', pressed: true });
    await user.click(button);

    expect(mocks.execute).toHaveBeenCalledWith('highlight-color', 'none');
  });

  it('applies a font family from the dropdown', async () => {
    const user = userEvent.setup();
    renderToolbar();

    await user.click(screen.getByTestId('font-family-button'));
    await user.click(await screen.findByTestId('font-family-option-Georgia'));

    expect(mocks.execute).toHaveBeenCalledWith('font-family', 'Georgia');
  });

  it('resolves the font label from a raw CSS stack value', () => {
    mocks.state.commandStates['font-family'] = { active: false, disabled: false, value: 'Arial, sans-serif' };
    renderToolbar();

    expect(screen.getByTestId('font-family-label')).toHaveTextContent('Arial');
  });

  it('applies text alignment from the menu', async () => {
    const user = userEvent.setup();
    renderToolbar();

    await user.click(screen.getByTestId('toolbar-textAlign-button'));
    await user.click(await screen.findByTestId('text-align-option-center'));

    expect(mocks.execute).toHaveBeenCalledWith('text-align', 'center');
  });

  it('sets a link href through the dialog', async () => {
    const user = userEvent.setup();
    renderToolbar();

    await user.click(screen.getByTestId('toolbar-link-button'));
    await user.type(await screen.findByPlaceholderText('https://example.com'), 'https://superdoc.dev');
    await user.click(screen.getByRole('button', { name: 'Apply' }));

    expect(mocks.execute).toHaveBeenCalledWith('link', { href: 'https://superdoc.dev' });
  });

  it('offers link removal only when the caret is inside a link', async () => {
    const user = userEvent.setup();
    mocks.state.commandStates.link = { active: true, disabled: false, value: { href: 'https://old.example' } };
    renderToolbar();

    await user.click(screen.getByTestId('toolbar-link-button'));
    await user.click(await screen.findByRole('button', { name: 'Remove' }));

    expect(mocks.execute).toHaveBeenCalledWith('link', { href: null });
  });

  it('exports the document as docx through the host', async () => {
    const user = userEvent.setup();
    renderToolbar();

    await user.click(screen.getByRole('button', { name: /export/i }));

    expect(mocks.hostExport).toHaveBeenCalledWith({ exportType: ['docx'], triggerDownload: true });
  });

  it('propagates document mode changes', async () => {
    const user = userEvent.setup();
    const onModeChange = vi.fn();
    renderToolbar(onModeChange);

    await user.click(within(screen.getByTestId('document-mode-select')).getByRole('combobox'));
    await user.click(await screen.findByRole('option', { name: 'Viewing' }));

    expect(onModeChange).toHaveBeenCalledWith('viewing');
  });
});
