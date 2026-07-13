import { useCallback, useRef, useState } from 'react';
import { Box, Typography, Button, CircularProgress, Alert } from '@mui/material';
import UploadFileRoundedIcon from '@mui/icons-material/UploadFileRounded';

interface UploadDropzoneProps {
  onFileSelected: (file: File) => Promise<void>;
}

export function UploadDropzone({ onFileSelected }: UploadDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      if (!file.name.toLowerCase().endsWith('.docx')) {
        setError('Only .docx files are supported.');
        return;
      }
      setError(null);
      setIsUploading(true);
      try {
        await onFileSelected(file);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Upload failed');
      } finally {
        setIsUploading(false);
      }
    },
    [onFileSelected],
  );

  return (
    <Box>
      <Box
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          void handleFile(e.dataTransfer.files?.[0]);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
        }}
        sx={{
          border: '2px dashed',
          borderColor: isDragging ? 'secondary.main' : 'divider',
          borderRadius: 3,
          p: 6,
          textAlign: 'center',
          cursor: 'pointer',
          backgroundColor: isDragging ? 'rgba(15, 139, 141, 0.06)' : 'background.paper',
          transition: 'border-color 120ms ease, background-color 120ms ease',
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".docx"
          hidden
          data-testid="file-input"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
        {isUploading ? (
          <CircularProgress size={32} color="secondary" />
        ) : (
          <UploadFileRoundedIcon sx={{ fontSize: 40, color: 'secondary.main', mb: 1 }} />
        )}
        <Typography variant="h6" sx={{ mt: 1 }}>
          Drop a .docx file here, or click to browse
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          A shareable, real-time editing room is created for it automatically.
        </Typography>
        <Button variant="outlined" color="secondary" sx={{ mt: 2 }} disabled={isUploading}>
          Choose file
        </Button>
      </Box>
      {error && (
        <Alert severity="error" sx={{ mt: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
    </Box>
  );
}
