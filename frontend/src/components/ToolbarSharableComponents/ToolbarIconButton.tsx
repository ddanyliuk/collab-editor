import { forwardRef, type MouseEvent, type ReactNode } from 'react';
import IconButton from '@mui/material/IconButton';
import { styled } from '@mui/material/styles';
import { TOOLBAR_COLORS, TOOLBAR_DIMENSION } from './toolbarStyleSettings';

const Root = styled(IconButton, {
  shouldForwardProp: (prop) => prop !== 'active',
})<{ active?: boolean }>(({ theme, active }) => ({
  width: TOOLBAR_DIMENSION.height,
  height: TOOLBAR_DIMENSION.height,
  borderRadius: theme.shape.borderRadius,
  color: active ? TOOLBAR_COLORS.emphasis : TOOLBAR_COLORS.idle,
  backgroundColor: active ? TOOLBAR_COLORS.selected : 'transparent',
  '&:hover': {
    backgroundColor: TOOLBAR_COLORS.hover,
  },
  '&.Mui-disabled': {
    color: TOOLBAR_COLORS.disabled,
  },
}));

interface ToolbarIconButtonProps {
  /** Command/control name; becomes the `toolbar-<name>-button` test id. */
  attributeName?: string;
  ariaLabel?: string;
  ariaPressed?: boolean;
  isActive?: boolean;
  disabled?: boolean;
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
  children: ReactNode;
}

/** Square 32px icon control for the document toolbar. */
const ToolbarIconButton = forwardRef<HTMLButtonElement, ToolbarIconButtonProps>(
  ({ attributeName, ariaLabel, ariaPressed, isActive, disabled, onClick, children }, ref) => (
    <Root
      ref={ref}
      size="small"
      active={isActive}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel ?? attributeName}
      aria-pressed={ariaPressed}
      data-testid={`toolbar-${attributeName}-button`}
    >
      {children}
    </Root>
  ),
);

ToolbarIconButton.displayName = 'ToolbarIconButton';

export default ToolbarIconButton;
