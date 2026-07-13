import { useState } from 'react';
import Button from '@mui/material/Button';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import { useSuperDocHost } from 'superdoc/ui/react';
import { TOOLBAR_DIMENSION } from '../ToolbarSharableComponents';

export function ExportButton() {
  const host = useSuperDocHost();
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    if (!host) return;
    setIsExporting(true);
    try {
      await host.export({ exportType: ['docx'], triggerDownload: true });
    } catch (err) {
      console.error('[CustomToolbar] export failed', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Button
      size="small"
      variant="outlined"
      color="secondary"
      startIcon={<DownloadRoundedIcon fontSize="small" />}
      onClick={handleExport}
      disabled={!host || isExporting}
      sx={{ height: TOOLBAR_DIMENSION.height }}
    >
      {isExporting ? 'Exporting…' : 'Export'}
    </Button>
  );
}
