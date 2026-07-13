import { useState } from 'react';
import Stack from '@mui/material/Stack';
import ArrowDropDownRoundedIcon from '@mui/icons-material/ArrowDropDownRounded';
import { useSuperDocCommand, useSuperDocFontSizeOptions, useSuperDocUI } from 'superdoc/ui/react';
import { ToolbarButton, ToolbarMenu, ToolbarMenuItem, ToolbarMenuLabel } from '../ToolbarSharableComponents';

export function FontSizeButton() {
  const ui = useSuperDocUI();
  const options = useSuperDocFontSizeOptions();
  const state = useSuperDocCommand('font-size');
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const current = typeof state.value === 'string' ? state.value : '';
  const selectedLabel = options.find((o) => o.value === current)?.label || current || 'Size';

  const handleSelect = (value: string) => {
    ui?.toolbar.execute('font-size', value);
    setAnchorEl(null);
  };

  return (
    <Stack direction="row" alignItems="center">
      <ToolbarButton
        width={64}
        testId="font-size-button"
        isMenuOpen={Boolean(anchorEl)}
        disabled={!ui || options.length === 0}
        onClickAction={(e) => setAnchorEl(e.currentTarget)}
      >
        <ToolbarMenuLabel data-testid="font-size-label" style={{ minWidth: 24 }}>
          {selectedLabel}
        </ToolbarMenuLabel>
        <ArrowDropDownRoundedIcon fontSize="small" />
      </ToolbarButton>

      <ToolbarMenu
        testId="font-size-menu"
        id="font-size-menu"
        menuListProps="font-size-button"
        anchorEl={anchorEl}
        isMenuOpen={Boolean(anchorEl)}
        handleClose={() => setAnchorEl(null)}
      >
        {options.map((o) => (
          <ToolbarMenuItem
            key={o.value}
            testId={`font-size-option-${o.label}`}
            menuItem={o.label}
            isActive={o.value === current}
            onClick={() => handleSelect(o.value)}
          />
        ))}
      </ToolbarMenu>
    </Stack>
  );
}
