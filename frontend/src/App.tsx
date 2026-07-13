import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, CssBaseline, Box, CircularProgress } from '@mui/material';
import { theme } from './theme';
import { TenantProvider } from './context/TenantContext';
import { HomePage } from './pages/HomePage';

// Lazy route so the SuperDoc bundle (~3 MB) is only downloaded when a
// document is actually opened; the home page ships without it. The
// SuperDocUIProvider lives inside EditorPage for the same reason.
const EditorPage = lazy(() => import('./pages/EditorPage').then((m) => ({ default: m.EditorPage })));

function RouteFallback() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <CircularProgress color="secondary" />
    </Box>
  );
}

export function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <TenantProvider>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/documents/:docId" element={<EditorPage />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </TenantProvider>
    </ThemeProvider>
  );
}
