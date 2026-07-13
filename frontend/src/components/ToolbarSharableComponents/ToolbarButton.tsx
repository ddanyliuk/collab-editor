import type { MouseEvent, ReactNode } from 'react';
import ButtonBase from '@mui/material/ButtonBase';
import { styled } from '@mui/material/styles';
import { TOOLBAR_COLORS, TOOLBAR_DIMENSION } from './toolbarStyleSettings';

const Root = styled(ButtonBase, {
  shouldForwardProp: (prop) => prop !== 'menuOpen' && prop !== 'minWidth',
})<{ menuOpen?: boolean; minWidth: number }>(({ theme, menuOpen, minWidth }) => ({
  minWidth,
  height: TOOLBAR_DIMENSION.height,
  padding: theme.spacing(0.75, 0.5),
  borderRadius: theme.shape.borderRadius,
  justifyContent: 'space-between',
  font: 'inherit',
  color: menuOpen ? TOOLBAR_COLORS.emphasis : TOOLBAR_COLORS.idle,
  backgroundColor: menuOpen ? TOOLBAR_COLORS.selected : 'transparent',
  '&:hover': {
    backgroundColor: TOOLBAR_COLORS.hover,
  },
  '&.Mui-disabled': {
    color: TOOLBAR_COLORS.disabled,
  },
}));

interface ToolbarButtonProps {
  onClickAction: (event: MouseEvent<HTMLElement>) => void;
  width: number;
  testId: string;
  isMenuOpen?: boolean;
  disabled?: boolean;
  id?: string;
  children: ReactNode;
}

/** Labeled dropdown-opener control (font family, font size, …). */
export default function ToolbarButton({
  onClickAction,
  width,
  testId,
  isMenuOpen,
  disabled,
  id,
  children,
}: ToolbarButtonProps) {
  return (
    <Root
      id={id}
      data-testid={testId}
      type="button"
      minWidth={width}
      menuOpen={isMenuOpen}
      disabled={disabled}
      onClick={onClickAction}
      aria-haspopup="menu"
      aria-expanded={isMenuOpen || undefined}
    >
      {children}
    </Root>
  );
}
