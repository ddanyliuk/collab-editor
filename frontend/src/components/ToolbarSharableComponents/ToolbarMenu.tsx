import type { MouseEvent, ReactNode } from 'react';
import Menu from '@mui/material/Menu';

interface ToolbarMenuProps {
  anchorEl: HTMLElement | null;
  isMenuOpen: boolean;
  handleClose: (event: MouseEvent<HTMLElement>) => void;
  id: string;
  testId: string;
  /** aria-labelledby target — the id/testId of the control that opened the menu. */
  menuListProps: string;
  /** 'row' lays items out horizontally (e.g. alignment icon strip). */
  direction?: 'row' | 'column';
  children: ReactNode;
}

/** Dropdown surface for toolbar controls, anchored below the opener. */
export default function ToolbarMenu({
  anchorEl,
  isMenuOpen,
  handleClose,
  id,
  testId,
  menuListProps,
  direction = 'column',
  children,
}: ToolbarMenuProps) {
  return (
    <Menu
      id={id}
      data-testid={testId}
      anchorEl={anchorEl}
      open={isMenuOpen}
      onClose={handleClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      MenuListProps={{
        'aria-labelledby': menuListProps,
        sx: direction === 'row' ? { display: 'flex', flexDirection: 'row', p: 0.5 } : undefined,
      }}
      slotProps={{
        paper: {
          elevation: 3,
          sx: { borderRadius: 2, mt: 0.5 },
        },
      }}
    >
      {children}
    </Menu>
  );
}
