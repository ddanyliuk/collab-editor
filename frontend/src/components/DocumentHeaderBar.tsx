import { AppBar, Toolbar, Typography, IconButton, Tooltip, Chip } from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import type { DocumentMode } from '@superdoc-dev/react';
import { PresenceBar, type Collaborator } from './PresenceBar';

interface DocumentHeaderBarProps {
  title: string;
  documentMode: DocumentMode;
  collaborators: Collaborator[];
  connectionStatus: 'connecting' | 'connected' | 'disconnected';
  onBack: () => void;
}

const MODE_LABEL: Record<DocumentMode, string> = {
  editing: 'Editing',
  suggesting: 'Suggesting',
  viewing: 'Viewing',
};

/**
 * Deliberately separate from CustomToolbar: this bar only knows about
 * navigation, the document's identity, and who's present. It has no
 * dependency on the editor/instance handles, so it can be repositioned,
 * restyled, or reused (e.g. in a read-only viewer) independently of the
 * formatting toolbar underneath it.
 */
export function DocumentHeaderBar({
  title,
  documentMode,
  collaborators,
  connectionStatus,
  onBack,
}: DocumentHeaderBarProps) {
  return (
    <AppBar position="static" elevation={0}>
      <Toolbar>
        <Tooltip title="Back to documents">
          <IconButton edge="start" color="inherit" onClick={onBack} sx={{ mr: 1 }}>
            <ArrowBackRoundedIcon />
          </IconButton>
        </Tooltip>
        <Typography variant="h6" sx={{ flexGrow: 1 }} noWrap>
          {title}
        </Typography>
        <Chip
          size="small"
          label={MODE_LABEL[documentMode]}
          sx={{ mr: 2, backgroundColor: 'rgba(255,255,255,0.16)', color: 'inherit' }}
        />
        <PresenceBar collaborators={collaborators} connectionStatus={connectionStatus} />
      </Toolbar>
    </AppBar>
  );
}
