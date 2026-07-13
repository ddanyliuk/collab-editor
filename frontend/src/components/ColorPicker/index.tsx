import { useState } from 'react';
import { HexColorPicker, HexColorInput } from 'react-colorful';
import { Box, Popover, Stack, ButtonBase } from '@mui/material';
import { styled } from '@mui/material/styles';
import { DEFAULT_PRESET_COLORS } from './constants';

export type ColorResult = string;

interface ColorPopupProps {
  open: boolean;
  /** Element to anchor the popover to (the control that opened the picker). */
  anchorEl: HTMLElement | null;
  currentColor: ColorResult;
  presetColors?: ColorResult[];
  /**
   * Called when the popover closes. `isValueSet` is false when the user
   * dismissed with Escape, true for click-away close — the caller decides
   * whether to apply `color`.
   */
  onClose?: (color: ColorResult, isValueSet: boolean) => void;
  /** Live color updates while the user is picking. */
  onColorChange?: (color: ColorResult) => void;
}

const Swatch = styled(ButtonBase, {
  shouldForwardProp: (prop) => prop !== 'swatchColor' && prop !== 'selected',
})<{ swatchColor: string; selected: boolean }>(({ theme, swatchColor, selected }) => ({
  width: 20,
  height: 20,
  borderRadius: 6,
  backgroundColor: swatchColor,
  border: `2px solid ${selected ? theme.palette.secondary.main : theme.palette.divider}`,
  '&:hover': {
    transform: 'scale(1.15)',
  },
  transition: theme.transitions.create('transform', { duration: theme.transitions.duration.shortest }),
}));

const HexField = styled(HexColorInput)(({ theme }) => ({
  width: 90,
  padding: theme.spacing(0.5, 1),
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: Number(theme.shape.borderRadius) / 2,
  font: 'inherit',
  fontSize: 13,
  textAlign: 'center',
  outline: 'none',
  '&:focus': {
    borderColor: theme.palette.secondary.main,
  },
}));

/**
 * Popover color picker built on react-colorful's saturation/hue surface,
 * with a hex field and preset swatches. Selection is committed on close
 * (Escape cancels); `onColorChange` streams live values for previews.
 *
 * Mount it on open (`{open && <ColorPopup …>}`): the draft color state is
 * seeded from `currentColor` at mount, so each opening starts fresh.
 */
export function ColorPopup({
  open,
  anchorEl,
  currentColor,
  presetColors = DEFAULT_PRESET_COLORS,
  onClose,
  onColorChange,
}: ColorPopupProps) {
  const [color, setColor] = useState<ColorResult>(currentColor);

  const handleChange = (next: ColorResult) => {
    setColor(next);
    onColorChange?.(next);
  };

  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={(_event, reason) => onClose?.(color, reason !== 'escapeKeyDown')}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      data-testid="color-popup"
    >
      <Stack spacing={1.5} sx={{ p: 1.5, width: 232 }}>
        <HexColorPicker color={color} onChange={handleChange} style={{ width: '100%' }} />
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
          {presetColors.map((preset) => (
            <Swatch
              key={preset}
              aria-label={`Preset ${preset}`}
              swatchColor={preset}
              selected={preset.toLowerCase() === color.toLowerCase()}
              onClick={() => handleChange(preset)}
            />
          ))}
        </Box>
        <Stack direction="row" justifyContent="center">
          <HexField color={color} onChange={handleChange} prefixed />
        </Stack>
      </Stack>
    </Popover>
  );
}
