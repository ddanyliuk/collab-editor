import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@mui/material';
import { theme } from '../theme';
import { ActivitySidebar } from '../components/ActivitySidebar';

const mocks = vi.hoisted(() => {
  const comments = {
    scrollTo: vi.fn().mockResolvedValue({ success: true }),
    setActive: vi.fn(),
    resolve: vi.fn(),
    reopen: vi.fn(),
    delete: vi.fn(),
    reply: vi.fn(),
    createFromCapture: vi.fn(),
    createFromSelection: vi.fn(),
  };
  const capture = { target: { kind: 'text' } };
  const selectionCapture = vi.fn(() => capture);
  const state = {
    items: [] as unknown[],
    activeIds: [] as string[],
    selection: { empty: true, quotedText: '' } as { empty: boolean; quotedText: string },
  };
  return { comments, capture, selectionCapture, state };
});

vi.mock('superdoc/ui/react', () => ({
  useSuperDocUI: () => ({ comments: mocks.comments, selection: { capture: mocks.selectionCapture } }),
  useSuperDocComments: () => ({ items: mocks.state.items, activeIds: mocks.state.activeIds, total: mocks.state.items.length }),
  useSuperDocSelection: () => mocks.state.selection,
}));

// Threads render oldest-first, so c1 (older) is the first row.
const THREAD = [
  { id: 'c1', text: 'Root comment', creatorName: 'Alice', createdTime: 1710000000000, status: 'open' },
  { id: 'c2', parentCommentId: 'c1', text: 'A reply', creatorName: 'Bob', createdTime: 1710000060000, status: 'open' },
  { id: 'c3', text: 'Newer resolved thread', creatorName: 'Cara', createdTime: 1720000000000, status: 'resolved' },
  { id: 'tc1', text: 'Inserted text', trackedChange: true, status: 'open' },
];

function renderSidebar() {
  return render(
    <ThemeProvider theme={theme}>
      <ActivitySidebar />
    </ThemeProvider>,
  );
}

describe('ActivitySidebar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.state.items = THREAD;
    mocks.state.activeIds = [];
    mocks.state.selection = { empty: true, quotedText: '' };
  });

  it('groups comments into threads and hides tracked changes', () => {
    renderSidebar();

    expect(screen.getByText('Comments (2)')).toBeInTheDocument();
    expect(screen.getByText('Root comment')).toBeInTheDocument();
    expect(screen.getByText('A reply')).toBeInTheDocument();
    expect(screen.queryByText('Inserted text')).not.toBeInTheDocument();
  });

  it('shows the empty state when there are no comments', () => {
    mocks.state.items = [];
    renderSidebar();

    expect(screen.getByText(/no comments yet/i)).toBeInTheDocument();
  });

  it('focuses a comment in the document when its row is clicked', async () => {
    const user = userEvent.setup();
    renderSidebar();

    await user.click(screen.getByText('Root comment'));

    expect(mocks.comments.scrollTo).toHaveBeenCalledWith('c1');
    expect(mocks.comments.setActive).toHaveBeenCalledWith('c1');
  });

  it('resolves an open thread and reopens a resolved one', async () => {
    const user = userEvent.setup();
    renderSidebar();

    await user.click(screen.getAllByRole('button', { name: 'Resolve' })[0]);
    expect(mocks.comments.resolve).toHaveBeenCalledWith('c1');

    await user.click(screen.getByRole('button', { name: 'Reopen' }));
    expect(mocks.comments.reopen).toHaveBeenCalledWith('c3');
  });

  it('deletes a thread', async () => {
    const user = userEvent.setup();
    renderSidebar();

    await user.click(screen.getAllByRole('button', { name: 'Delete comment' })[0]);
    expect(mocks.comments.delete).toHaveBeenCalledWith('c1');
  });

  it('replies to a thread', async () => {
    const user = userEvent.setup();
    renderSidebar();

    await user.click(screen.getAllByRole('button', { name: 'Reply' })[0]);
    await user.type(await screen.findByPlaceholderText('Reply…'), 'Sounds good');
    // Several "Reply" buttons exist (row action icons + composer submit);
    // the submit is the only text Button rather than an IconButton.
    const submit = screen
      .getAllByRole('button', { name: 'Reply' })
      .find((b) => b.classList.contains('MuiButton-root'))!;
    await user.click(submit);

    expect(mocks.comments.reply).toHaveBeenCalledWith('c1', { text: 'Sounds good' });
  });

  it('disables Add while the document selection is empty', () => {
    renderSidebar();
    expect(screen.getByRole('button', { name: /add/i })).toBeDisabled();
  });

  it('creates a comment from the selection captured when the composer opened', async () => {
    const user = userEvent.setup();
    mocks.state.selection = { empty: false, quotedText: 'quoted passage' };
    renderSidebar();

    await user.click(screen.getByRole('button', { name: /add/i }));
    expect(mocks.selectionCapture).toHaveBeenCalled();
    expect(screen.getByText(/quoted passage/)).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('Write a comment…'), 'New note');
    await user.click(screen.getByRole('button', { name: 'Comment' }));

    expect(mocks.comments.createFromCapture).toHaveBeenCalledWith(mocks.capture, { text: 'New note' });
  });

});
