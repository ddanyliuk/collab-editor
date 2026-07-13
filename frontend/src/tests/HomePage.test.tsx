import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material';
import { theme } from '../theme';
import { TenantProvider } from '../context/TenantContext';
import { HomePage } from '../pages/HomePage';

function renderHomePage() {
  return render(
    <ThemeProvider theme={theme}>
      <TenantProvider>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </TenantProvider>
    </ThemeProvider>,
  );
}

describe('HomePage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [],
      }),
    );
  });

  it('renders the tenant selector and upload dropzone', async () => {
    renderHomePage();

    expect(screen.getByTestId('tenant-input')).toBeInTheDocument();
    expect(screen.getByText(/drop a \.docx file here/i)).toBeInTheDocument();

    await waitFor(() => expect(fetch).toHaveBeenCalled());
  });

  it('shows an empty state when the tenant has no documents', async () => {
    renderHomePage();

    expect(await screen.findByText(/no documents yet for this tenant/i)).toBeInTheDocument();
  });
});
