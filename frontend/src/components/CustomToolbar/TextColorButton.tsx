import { useState, type MouseEvent } from 'react';
import FormatColorTextIcon from '@mui/icons-material/FormatColorText';
import { useSuperDocCommand, useSuperDocUI } from 'superdoc/ui/react';
import { ToolbarIconButton } from '../ToolbarSharableComponents';
import { ColorPopup } from '../ColorPicker';

export function TextColorButton() {
  const ui = useSuperDocUI();
  const state = useSuperDocCommand('text-color');
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const current = typeof state.value === 'string' && state.value ? state.value : '#000000';
  return (
    <>
      <ToolbarIconButton
        attributeName="textColor"
        ariaLabel="Text color"
        disabled={!ui || state.disabled}
        isActive={Boolean(anchorEl)}
        onClick={(e: MouseEvent<HTMLButtonElement>) => setAnchorEl(e.currentTarget)}
      >
        <FormatColorTextIcon fontSize="small" />
      </ToolbarIconButton>
      {anchorEl && (
        <ColorPopup
          open
          anchorEl={anchorEl}
          currentColor={current}
          onClose={(color, isValueSet) => {
            setAnchorEl(null);
            if (isValueSet && color) ui?.toolbar.execute('text-color', color);
          }}
        />
      )}
    </>
  );
}
