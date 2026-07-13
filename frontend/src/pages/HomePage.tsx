import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Box,
  Paper,
  TextField,
  InputAdornment,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Divider,
  Chip,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from '@mui/material';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import BusinessRoundedIcon from '@mui/icons-material/BusinessRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import { useTenant } from '../context/TenantContext';
import { api } from '../api/client';
import { UploadDropzone } from '../components/UploadDropzone';
import type { DocumentSummary } from '../types';

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function HomePage() {
  const { tenantId, setTenantId } = useTenant();
  const [documents, setDocuments] = useState<DocumentSummary[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DocumentSummary | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    api
      .listDocuments(tenantId)
      .then((docs) => {
        if (!cancelled) setDocuments(docs);
      })
      .catch((err) => {
        if (!cancelled) setLoadError(err instanceof Error ? err.message : 'Failed to load documents');
      });
    return () => {
      cancelled = true;
    };
  }, [tenantId]);

  const handleUpload = async (file: File) => {
    const doc = await api.uploadDocument(tenantId, file);
    navigate(`/documents/${doc.id}`, { state: { justUploaded: true } });
  };

  const closeDeleteDialog = () => {
    if (deleting) return;
    setDeleteTarget(null);
    setDeleteError(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await api.deleteDocument(tenantId, deleteTarget.id);
      setDocuments((docs) => docs.filter((d) => d.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Failed to delete document');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
      <AppBar position="static" elevation={0}>
        <Toolbar>
          <DescriptionRoundedIcon sx={{ mr: 1.5 }} />
          <Typography variant="h6" sx={{ flexGrow: 1, fontFamily: '"IBM Plex Serif", serif' }}>
            SuperDoc Collab
          </Typography>
          <TextField
            size="small"
            variant="filled"
            value={tenantId}
            onChange={(e) => setTenantId(e.target.value)}
            label="Tenant"
            data-testid="tenant-input"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <BusinessRoundedIcon fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              backgroundColor: 'rgba(255,255,255,0.12)',
              borderRadius: 1,
              width: 200,
              '& .MuiFilledInput-root': { backgroundColor: 'transparent' },
            }}
          />
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Typography variant="h4" sx={{ mb: 1 }}>
          Upload a document
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Everyone working under the <strong>{tenantId}</strong> tenant can open and co-edit
          documents uploaded here, in real time.
        </Typography>

        <UploadDropzone onFileSelected={handleUpload} />

        <Box sx={{ mt: 6 }}>
          <Typography variant="h6" sx={{ mb: 1.5 }}>
            Existing documents
          </Typography>
          <Paper variant="outlined" sx={{ borderRadius: 2 }}>
            {documents.length === 0 && !loadError && (
              <Box sx={{ p: 3 }}>
                <Typography variant="body2" color="text.secondary">
                  No documents yet for this tenant. Upload one above to get started.
                </Typography>
              </Box>
            )}
            {loadError && (
              <Box sx={{ p: 3 }}>
                <Typography variant="body2" color="error">
                  {loadError}
                </Typography>
              </Box>
            )}
            <List disablePadding data-testid="document-list">
              {documents.map((doc, i) => (
                <Box key={doc.id}>
                  {i > 0 && <Divider component="li" />}
                  <ListItem
                    disablePadding
                    sx={{ '& .MuiListItemButton-root:hover': { borderRadius: '20px' } }}
                    secondaryAction={
                      <Tooltip title="Delete document">
                        <IconButton
                          edge="end"
                          aria-label={`Delete ${doc.originalName}`}
                          onClick={() => setDeleteTarget(doc)}
                        >
                          <DeleteOutlineRoundedIcon />
                        </IconButton>
                      </Tooltip>
                    }
                  >
                    <ListItemButton onClick={() => navigate(`/documents/${doc.id}`)}>
                      <ListItemIcon>
                        <DescriptionRoundedIcon color="secondary" />
                      </ListItemIcon>
                      <ListItemText
                        primary={doc.originalName}
                        secondary={new Date(doc.updatedAt).toLocaleString()}
                      />
                      <Chip size="small" label={formatSize(doc.sizeBytes)} variant="outlined" sx={{ mr: 3 }} />
                    </ListItemButton>
                  </ListItem>
                </Box>
              ))}
            </List>
          </Paper>
        </Box>
      </Container>

      <Dialog open={deleteTarget !== null} onClose={closeDeleteDialog}>
        <DialogTitle>Delete document?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            “{deleteTarget?.originalName}” will be permanently removed for everyone in the{' '}
            <strong>{tenantId}</strong> tenant. This cannot be undone.
          </DialogContentText>
          {deleteError && (
            <Typography variant="body2" color="error" sx={{ mt: 1.5 }}>
              {deleteError}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeleteDialog} disabled={deleting}>
            Cancel
          </Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained" disabled={deleting}>
            {deleting ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
