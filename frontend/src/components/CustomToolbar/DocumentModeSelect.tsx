import { Select, MenuItem } from '@mui/material';
import type { DocumentMode } from '@superdoc-dev/react';
import { TOOLBAR_DIMENSION } from '../ToolbarSharableComponents';

interface DocumentModeSelectProps {
  documentMode: DocumentMode;
  onDocumentModeChange: (mode: DocumentMode) => void;
}

/** Document mode is app-level UI state, so this stays a controlled component. */
export function DocumentModeSelect({ documentMode, onDocumentModeChange }: DocumentModeSelectProps) {
  return (
    <Select
      size="small"
      value={documentMode}
      onChange={(e) => onDocumentModeChange(e.target.value as DocumentMode)}
      sx={{ mr: 1, minWidth: 120, height: TOOLBAR_DIMENSION.height, fontSize: 12, fontWeight: 600 }}
      data-testid="document-mode-select"
    >
      <MenuItem value="editing">Editing</MenuItem>
      <MenuItem value="suggesting">Suggesting</MenuItem>
      <MenuItem value="viewing">Viewing</MenuItem>
    </Select>
  );
}
