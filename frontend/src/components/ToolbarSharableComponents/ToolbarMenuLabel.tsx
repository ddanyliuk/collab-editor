import { styled } from '@mui/material/styles';

/** Truncating label inside a ToolbarButton (current font, size, …). */
const ToolbarMenuLabel = styled('span')({
  minWidth: 120,
  textAlign: 'left',
  fontSize: 12,
  fontWeight: 600,
  lineHeight: 1.5,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

export default ToolbarMenuLabel;
