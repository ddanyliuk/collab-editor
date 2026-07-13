import { useState } from 'react';
import { Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField } from '@mui/material';
import LinkIcon from '@mui/icons-material/Link';
import { useSuperDocCommand, useSuperDocUI } from 'superdoc/ui/react';
import { ToolbarIconButton } from '../ToolbarSharableComponents';

export function LinkButton() {
  const ui = useSuperDocUI();
  const state = useSuperDocCommand('link');
  const [open, setOpen] = useState(false);
  const [href, setHref] = useState('');

  const currentHref =
    state.value && typeof state.value === 'object' && 'href' in state.value && typeof state.value.href === 'string'
      ? state.value.href
      : typeof state.value === 'string'
        ? state.value
        : '';

  const apply = () => {
    ui?.toolbar.execute('link', { href: href.trim() || null });
    setOpen(false);
  };
  const remove = () => {
    ui?.toolbar.execute('link', { href: null });
    setOpen(false);
  };

  return (
    <>
      <ToolbarIconButton
        attributeName="link"
        ariaLabel="Link"
        ariaPressed={state.active === true}
        disabled={!ui || state.disabled}
        isActive={state.active}
        onClick={() => {
          setHref(currentHref);
          setOpen(true);
        }}
      >
        <LinkIcon fontSize="small" />
      </ToolbarIconButton>
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Link</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            size="small"
            placeholder="https://example.com"
            value={href}
            onChange={(e) => setHref(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') apply();
            }}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          {state.active && (
            <Button color="error" onClick={remove}>
              Remove
            </Button>
          )}
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" disabled={!href.trim()} onClick={apply}>
            Apply
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
