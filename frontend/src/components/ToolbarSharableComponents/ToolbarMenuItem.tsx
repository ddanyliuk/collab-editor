import type { MouseEventHandler, ReactNode } from 'react';
import type { SxProps } from '@mui/material';
import MenuItem from '@mui/material/MenuItem';
import { TOOLBAR_COLORS } from './toolbarStyleSettings';

interface ToolbarMenuItemProps {
  menuItem: string | ReactNode;
  testId: string;
  isActive?: boolean;
  onClick?: MouseEventHandler<HTMLLIElement>;
  customStyle?: SxProps;
}

/** Menu entry for toolbar dropdowns; highlights the currently applied value. */
export default function ToolbarMenuItem({ menuItem, testId, isActive, onClick, customStyle }: ToolbarMenuItemProps) {
  return (
    <MenuItem
      data-testid={testId}
      selected={isActive}
      onClick={onClick}
      sx={{
        fontSize: 14,
        lineHeight: 1.5,
        '&:hover': { backgroundColor: TOOLBAR_COLORS.hover, color: TOOLBAR_COLORS.emphasis },
        '&.Mui-selected': { backgroundColor: TOOLBAR_COLORS.selected },
        ...customStyle,
      }}
    >
      {menuItem}
    </MenuItem>
  );
}
