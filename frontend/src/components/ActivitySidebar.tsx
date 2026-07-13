import { useMemo, useState } from 'react';
import {
  useSuperDocComments,
  useSuperDocSelection,
  useSuperDocUI,
} from 'superdoc/ui/react';
import {
  Box,
  Typography,
  Avatar,
  Chip,
  Stack,
  Divider,
  Button,
  TextField,
  IconButton,
  Tooltip,
} from '@mui/material';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import AddCommentRoundedIcon from '@mui/icons-material/AddCommentRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import ReplyRoundedIcon from '@mui/icons-material/ReplyRounded';

type SuperDocUIController = NonNullable<ReturnType<typeof useSuperDocUI>>;
type CommentItem = ReturnType<typeof useSuperDocComments>['items'][number];
type SelectionCapture = ReturnType<SuperDocUIController['selection']['capture']>;

function formatTime(ts: number | undefined): string {
  if (!ts) return '';
  return new Date(ts).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function CommentEntry({ comment, isReply }: { comment: CommentItem; isReply?: boolean }) {
  const name = comment.creatorName || comment.creatorEmail || 'Unknown';
  return (
    <Stack direction="row" spacing={1} sx={{ pl: isReply ? 4 : 0, py: 0.5, width: '100%' }}>
      <Avatar sx={{ width: 28, height: 28, fontSize: 12 }}>{initials(name)}</Avatar>
      <Box sx={{ minWidth: 0, flexGrow: 1 }}>
        <Stack direction="row" spacing={1} alignItems="baseline">
          <Typography variant="subtitle2" noWrap>
            {name}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
            {formatTime(comment.createdTime)}
          </Typography>
        </Stack>
        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
          {comment.text ?? ''}
        </Typography>
      </Box>
    </Stack>
  );
}

/**
 * Decoupled activity sidebar in the SuperDocUIProvider pattern: reads the
 * comments feed via `useSuperDocComments` and mutates through
 * `ui.comments.*` (create/reply/resolve/reopen/delete all route through the
 * Document API). No editor or provider props — everything comes from the
 * controller context, so this component can live anywhere under the provider.
 */
export function ActivitySidebar() {
  const ui = useSuperDocUI();
  const { items, activeIds } = useSuperDocComments();
  const selection = useSuperDocSelection();

  // New-comment composer. The selection is captured when the composer opens,
  // because focusing the textarea drops the live editor selection.
  const [draftCapture, setDraftCapture] = useState<SelectionCapture>(null);
  const [draftOpen, setDraftOpen] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const threads = useMemo(() => {
    const userComments = items.filter((c) => !c.trackedChange);
    const roots = userComments.filter((c) => !c.parentCommentId);
    const byParent = new Map<string, CommentItem[]>();
    for (const c of userComments) {
      if (!c.parentCommentId) continue;
      const list = byParent.get(c.parentCommentId) ?? [];
      list.push(c);
      byParent.set(c.parentCommentId, list);
    }
    const byTime = (a: CommentItem, b: CommentItem) => (a.createdTime ?? 0) - (b.createdTime ?? 0);
    return roots
      .sort(byTime)
      .map((root) => ({ root, replies: (byParent.get(root.id) ?? []).sort(byTime) }));
  }, [items]);

  const openComposer = () => {
    if (!ui) return;
    setDraftCapture(ui.selection.capture());
    setDraftText('');
    setDraftOpen(true);
  };

  const submitDraft = () => {
    if (!ui || !draftText.trim()) return;
    if (draftCapture) ui.comments.createFromCapture(draftCapture, { text: draftText.trim() });
    else ui.comments.createFromSelection({ text: draftText.trim() });
    setDraftOpen(false);
    setDraftCapture(null);
    setDraftText('');
  };

  const submitReply = (rootId: string) => {
    if (!ui || !replyText.trim()) return;
    ui.comments.reply(rootId, { text: replyText.trim() });
    setReplyToId(null);
    setReplyText('');
  };

  const focusComment = (id: string) => {
    if (!ui) return;
    void ui.comments.scrollTo(id);
    ui.comments.setActive(id);
  };

  return (
    <Box
      sx={{
        width: 340,
        flexShrink: 0,
        borderLeft: 1,
        borderColor: 'divider',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'background.paper',
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: 2, py: 1, borderBottom: 1, borderColor: 'divider' }}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          Comments{threads.length > 0 ? ` (${threads.length})` : ''}
        </Typography>
        <Tooltip title={selection.empty ? 'Select text in the document first' : 'Comment on selection'}>
          <span>
            <Button
              size="small"
              startIcon={<AddCommentRoundedIcon />}
              disabled={!ui || selection.empty || draftOpen}
              onClick={openComposer}
            >
              Add
            </Button>
          </span>
        </Tooltip>
      </Stack>

      {draftOpen && (
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          {selection.quotedText ? (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', mb: 1, fontStyle: 'italic' }}
              noWrap
            >
              “{selection.quotedText}”
            </Typography>
          ) : null}
          <TextField
            fullWidth
            multiline
            minRows={2}
            size="small"
            autoFocus
            placeholder="Write a comment…"
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
          />
          <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ mt: 1 }}>
            <Button size="small" onClick={() => setDraftOpen(false)}>
              Cancel
            </Button>
            <Button size="small" variant="contained" disabled={!draftText.trim()} onClick={submitDraft}>
              Comment
            </Button>
          </Stack>
        </Box>
      )}

      {threads.length === 0 ? (
        <Stack
          alignItems="center"
          justifyContent="center"
          spacing={1}
          sx={{ flexGrow: 1, color: 'text.secondary', p: 3 }}
        >
          <ChatBubbleOutlineRoundedIcon fontSize="large" />
          <Typography variant="body2" align="center">
            No comments yet. Select text in the document to leave one.
          </Typography>
        </Stack>
      ) : (
        <Box sx={{ overflowY: 'auto', flexGrow: 1 }}>
          {threads.map(({ root, replies }) => {
            const resolved = root.status === 'resolved';
            const isActive = activeIds.includes(root.id);
            return (
              <Box key={root.id}>
                {/* Row is a plain clickable Box, not a ListItemButton: the
                    per-thread actions are real <button>s and nesting them
                    inside another button is invalid DOM. */}
                <Box
                  onClick={() => focusComment(root.id)}
                  sx={{
                    px: 2,
                    py: 1,
                    cursor: 'pointer',
                    opacity: resolved ? 0.6 : 1,
                    backgroundColor: isActive ? 'action.selected' : 'transparent',
                    '&:hover': { backgroundColor: 'action.hover' },
                  }}
                >
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    {resolved ? (
                      <Chip label="Resolved" size="small" color="success" variant="outlined" />
                    ) : (
                      <span />
                    )}
                    <Stack direction="row">
                      <Tooltip title="Reply">
                        <IconButton
                          size="small"
                          aria-label="Reply"
                          onClick={(e) => {
                            e.stopPropagation();
                            setReplyToId(replyToId === root.id ? null : root.id);
                            setReplyText('');
                          }}
                        >
                          <ReplyRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={resolved ? 'Reopen' : 'Resolve'}>
                        <IconButton
                          size="small"
                          aria-label={resolved ? 'Reopen' : 'Resolve'}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (resolved) ui?.comments.reopen(root.id);
                            else ui?.comments.resolve(root.id);
                          }}
                        >
                          {resolved ? (
                            <ReplayRoundedIcon fontSize="small" />
                          ) : (
                            <CheckCircleOutlineRoundedIcon fontSize="small" />
                          )}
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          aria-label="Delete comment"
                          onClick={(e) => {
                            e.stopPropagation();
                            ui?.comments.delete(root.id);
                          }}
                        >
                          <DeleteOutlineRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </Stack>
                  <CommentEntry comment={root} />
                  {replies.map((reply) => (
                    <CommentEntry key={reply.id} comment={reply} isReply />
                  ))}
                </Box>
                {replyToId === root.id && (
                  <Box sx={{ px: 2, pb: 1.5 }}>
                    <TextField
                      fullWidth
                      multiline
                      minRows={1}
                      size="small"
                      autoFocus
                      placeholder="Reply…"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                    />
                    <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ mt: 1 }}>
                      <Button size="small" onClick={() => setReplyToId(null)}>
                        Cancel
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        disabled={!replyText.trim()}
                        onClick={() => submitReply(root.id)}
                      >
                        Reply
                      </Button>
                    </Stack>
                  </Box>
                )}
                <Divider />
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
