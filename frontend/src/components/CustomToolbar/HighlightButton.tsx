import BorderColorIcon from '@mui/icons-material/BorderColor';
import { useSuperDocCommand, useSuperDocUI } from 'superdoc/ui/react';
import { ToolbarIconButton } from '../ToolbarSharableComponents';

/** Classic marker yellow applied by the one-click highlight toggle. */
const DEFAULT_HIGHLIGHT_COLOR = '#FFFF00';

/**
 * One-click highlight toggle, same principle as CommandIconButton: the
 * highlight-color command carries a color payload, so "on" applies the
 * default marker yellow and "off" sends the command's 'none' sentinel.
 */
export function HighlightButton() {
  const ui = useSuperDocUI();
  const state = useSuperDocCommand('highlight-color');
  const hasHighlight = typeof state.value === 'string' && state.value.length > 0 && state.value !== 'transparent';
  return (
    <ToolbarIconButton
      attributeName="highlight"
      ariaLabel="Highlight"
      ariaPressed={hasHighlight}
      disabled={!ui || state.disabled}
      isActive={hasHighlight}
      onClick={() => ui?.toolbar.execute('highlight-color', hasHighlight ? 'none' : DEFAULT_HIGHLIGHT_COLOR)}
    >
      <BorderColorIcon fontSize="small" />
    </ToolbarIconButton>
  );
}
