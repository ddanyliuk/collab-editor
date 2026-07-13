import { alpha } from '@mui/material/styles';
import { theme } from '../../theme';

// Design tokens for the document toolbar, derived entirely from the app
// theme so palette/typography changes propagate automatically.
const ink = theme.palette.text.primary;

export const TOOLBAR_DIMENSION = {
  /** Square hit target for icon controls and row height for text controls. */
  height: '32px',
} as const;

export const TOOLBAR_COLORS = {
  idle: alpha(ink, 0.6),
  emphasis: alpha(ink, 0.87),
  disabled: alpha(ink, 0.38),
  hover: alpha(ink, 0.04),
  selected: alpha(ink, 0.08),
} as const;

export const TOOLBAR_FONT = {
  fontFamily: theme.typography.fontFamily,
  fontWeight: 600,
  fontSize: '16px',
  lineHeight: '20px',
  color: TOOLBAR_COLORS.idle,
} as const;
