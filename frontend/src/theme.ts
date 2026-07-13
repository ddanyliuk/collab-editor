import { createTheme } from '@mui/material/styles';

// A calm, "ink & paper" palette suited to a document tool: deep indigo ink
// against warm paper, with a focused teal accent reserved for live
// collaboration state (presence, connection) so it reads as signal, not decoration.
export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#2A2F6B' }, // ink indigo
    secondary: { main: '#0F8B8D' }, // collaboration teal
    background: { default: '#FAF8F3', paper: '#FFFFFF' },
    text: { primary: '#1C1B1F', secondary: '#5B5A63' },
  },
  typography: {
    fontFamily: '"IBM Plex Sans", "Segoe UI", sans-serif',
    h1: { fontFamily: '"IBM Plex Serif", Georgia, serif', fontWeight: 600 },
    h2: { fontFamily: '"IBM Plex Serif", Georgia, serif', fontWeight: 600 },
    h3: { fontFamily: '"IBM Plex Serif", Georgia, serif', fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: { backgroundColor: '#2A2F6B' },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },
  },
});
