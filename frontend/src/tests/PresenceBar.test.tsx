import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material';
import { theme } from '../theme';
import { PresenceBar } from '../components/PresenceBar';

describe('PresenceBar', () => {
  it('shows the connection status and one avatar per collaborator', () => {
    render(
      <ThemeProvider theme={theme}>
        <PresenceBar
          connectionStatus="connected"
          collaborators={[
            { clientId: 1, name: 'Ada Lovelace', color: '#ff0000' },
            { clientId: 2, name: 'Grace Hopper', color: '#00ff00' },
          ]}
        />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('connection-status')).toHaveTextContent('Live');
    expect(screen.getByText('AL')).toBeInTheDocument();
    expect(screen.getByText('GH')).toBeInTheDocument();
  });

  it('reflects a disconnected state', () => {
    render(
      <ThemeProvider theme={theme}>
        <PresenceBar connectionStatus="disconnected" collaborators={[]} />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('connection-status')).toHaveTextContent('Offline');
  });
});
