import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { DocumentMode } from '@superdoc-dev/react';
import FormatBoldIcon from '@mui/icons-material/FormatBold';
import FormatItalicIcon from '@mui/icons-material/FormatItalic';
import FormatUnderlinedIcon from '@mui/icons-material/FormatUnderlined';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';
import FormatClearIcon from '@mui/icons-material/FormatClear';
import UndoIcon from '@mui/icons-material/Undo';
import RedoIcon from '@mui/icons-material/Redo';
import { ToolbarDivider, TOOLBAR_FONT } from '../ToolbarSharableComponents';
import { CommandIconButton } from './CommandIconButton';
import { FontFamilyButton } from './FontFamilyButton';
import { FontSizeButton } from './FontSizeButton';
import { TextColorButton } from './TextColorButton';
import { HighlightButton } from './HighlightButton';
import { AlignmentMenu } from './AlignmentMenu';
import { LinkButton } from './LinkButton';
import { DocumentModeSelect } from './DocumentModeSelect';
import { ExportButton } from './ExportButton';

interface CustomToolbarProps {
  documentMode: DocumentMode;
  onDocumentModeChange: (mode: DocumentMode) => void;
}

/**
 * Decoupled document toolbar built from the shared Toolbar* primitives.
 * Pure layout: each control lives in its own file and talks to the
 * SuperDocUIProvider controller itself — no editor instance is prop-drilled.
 */
export function CustomToolbar({ documentMode, onDocumentModeChange }: CustomToolbarProps) {
  return (
    <Stack
      direction="row"
      sx={{
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid',
        borderColor: 'divider',
        padding: '4px 8px 4px 5px',
        width: '100%',
        height: '40px',
        ...TOOLBAR_FONT,
      }}
      data-testid="custom-toolbar"
    >
      <CommandIconButton id="undo" label="Undo" icon={<UndoIcon />} />
      <CommandIconButton id="redo" label="Redo" icon={<RedoIcon />} />

      <ToolbarDivider />

      <FontFamilyButton />
      <ToolbarDivider />
      <FontSizeButton />

      <ToolbarDivider />

      <Box sx={{ display: 'flex', flexDirection: 'row', gap: '1px' }}>
        <CommandIconButton id="bold" label="Bold" icon={<FormatBoldIcon />} />
        <CommandIconButton id="italic" label="Italic" icon={<FormatItalicIcon />} />
        <CommandIconButton id="underline" label="Underline" icon={<FormatUnderlinedIcon />} />
        <TextColorButton />
        <HighlightButton />
      </Box>

      <ToolbarDivider />

      <AlignmentMenu />
      <CommandIconButton id="bullet-list" label="Bulleted list" icon={<FormatListBulletedIcon />} />
      <CommandIconButton id="numbered-list" label="Numbered list" icon={<FormatListNumberedIcon />} />

      <ToolbarDivider />

      <LinkButton />
      <CommandIconButton id="clear-formatting" label="Clear formatting" icon={<FormatClearIcon />} />

      <ToolbarDivider />
      <Box sx={{ flexGrow: 1 }} />

      <DocumentModeSelect documentMode={documentMode} onDocumentModeChange={onDocumentModeChange} />
      <ExportButton />
    </Stack>
  );
}
