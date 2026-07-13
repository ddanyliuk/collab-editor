import { useState, type MouseEvent, type ReactNode } from 'react';
import FormatAlignLeftIcon from '@mui/icons-material/FormatAlignLeft';
import FormatAlignCenterIcon from '@mui/icons-material/FormatAlignCenter';
import FormatAlignRightIcon from '@mui/icons-material/FormatAlignRight';
import FormatAlignJustifyIcon from '@mui/icons-material/FormatAlignJustify';
import { useSuperDocCommand, useSuperDocUI } from 'superdoc/ui/react';
import {TOOLBAR_COLORS, ToolbarIconButton, ToolbarMenu, ToolbarMenuItem} from '../ToolbarSharableComponents';

type TextAlign = 'left' | 'center' | 'right' | 'justify';

const ALIGN_OPTIONS: { value: TextAlign; label: string; icon: ReactNode }[] = [
  { value: 'left', label: 'Align left', icon: <FormatAlignLeftIcon fontSize="small" /> },
  { value: 'center', label: 'Align center', icon: <FormatAlignCenterIcon fontSize="small" /> },
  { value: 'right', label: 'Align right', icon: <FormatAlignRightIcon fontSize="small" /> },
  { value: 'justify', label: 'Justify', icon: <FormatAlignJustifyIcon fontSize="small" /> },
];

export function AlignmentMenu() {
  const ui = useSuperDocUI();
  const state = useSuperDocCommand('text-align');
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const currentValue = (typeof state.value === 'string' ? state.value : 'left') as TextAlign;
  const currentIcon = ALIGN_OPTIONS.find((o) => o.value === currentValue)?.icon ?? ALIGN_OPTIONS[0].icon;

  const pick = (value: TextAlign) => {
    ui?.toolbar.execute('text-align', value);
    setAnchorEl(null);
  };

  return (
    <>
      <ToolbarIconButton
        attributeName="textAlign"
        ariaLabel="Text alignment"
        disabled={!ui || state.disabled}
        isActive={Boolean(anchorEl)}
        onClick={(e: MouseEvent<HTMLButtonElement>) => setAnchorEl(e.currentTarget)}
      >
        {currentIcon}
      </ToolbarIconButton>
      <ToolbarMenu
        testId="text-align-menu"
        id="text-align-menu"
        menuListProps="toolbar-textAlign-button"
        anchorEl={anchorEl}
        isMenuOpen={Boolean(anchorEl)}
        handleClose={() => setAnchorEl(null)}
        direction="row"
      >
        {ALIGN_OPTIONS.map((o) => (
          <ToolbarMenuItem
            key={o.value}
            customStyle={{
              '&': {
                padding: '2px',
                '&:hover': { backgroundColor: 'transparent', color: TOOLBAR_COLORS.emphasis },
              },
            }}
            testId={`text-align-option-${o.value}`}
            menuItem={
              <ToolbarIconButton attributeName={`align-${o.value}`} ariaLabel={o.label} isActive={o.value === currentValue}>
                {o.icon}
              </ToolbarIconButton>
            }
            onClick={() => pick(o.value)}
          />
        ))}
      </ToolbarMenu>
    </>
  );
}
