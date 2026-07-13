import { useState } from 'react';
import Stack from '@mui/material/Stack';
import ArrowDropDownRoundedIcon from '@mui/icons-material/ArrowDropDownRounded';
import { useSuperDocCommand, useSuperDocFontOptions, useSuperDocUI } from 'superdoc/ui/react';
import { ToolbarButton, ToolbarMenu, ToolbarMenuItem, ToolbarMenuLabel } from '../ToolbarSharableComponents';

export function FontFamilyButton() {
  const ui = useSuperDocUI();
  const options = useSuperDocFontOptions();
  const state = useSuperDocCommand('font-family');
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const current = typeof state.value === 'string' ? state.value : '';
  // The command value can be a raw CSS stack ("Arial, sans-serif"); match
  // options on the first family name and use it as the display label.
  const firstFamily = current.split(',')[0]?.trim().replace(/^['"]|['"]$/g, '') ?? '';
  const selected =
    options.find((o) => o.value === current) ??
    options.find(
      (o) => o.value.toLowerCase() === firstFamily.toLowerCase() || o.label.toLowerCase() === firstFamily.toLowerCase(),
    );
  const selectedLabel = selected?.label || firstFamily || 'Font';

  const handleSelect = (value: string) => {
    ui?.toolbar.execute('font-family', value);
    setAnchorEl(null);
  };

  return (
    <Stack direction="row" alignItems="center">
      <ToolbarButton
        width={152}
        testId="font-family-button"
        isMenuOpen={Boolean(anchorEl)}
        disabled={!ui || options.length === 0}
        onClickAction={(e) => setAnchorEl(e.currentTarget)}
      >
        <ToolbarMenuLabel data-testid="font-family-label" style={{ fontFamily: selected?.previewFamily }}>
          {selectedLabel}
        </ToolbarMenuLabel>
        <ArrowDropDownRoundedIcon fontSize="small" />
      </ToolbarButton>

      <ToolbarMenu
        testId="font-family-menu"
        id="font-family-menu"
        menuListProps="font-family-button"
        anchorEl={anchorEl}
        isMenuOpen={Boolean(anchorEl)}
        handleClose={() => setAnchorEl(null)}
      >
        {options.map((o) => (
          <ToolbarMenuItem
            key={o.value}
            testId={`font-family-option-${o.label}`}
            menuItem={o.label}
            isActive={o.value === selected?.value}
            customStyle={{ fontFamily: o.previewFamily }}
            onClick={() => handleSelect(o.value)}
          />
        ))}
      </ToolbarMenu>
    </Stack>
  );
}
