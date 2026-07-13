import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TenantProvider, useTenant } from '../context/TenantContext';

function Probe({ next }: { next: string }) {
  const { tenantId, setTenantId } = useTenant();
  return (
    <div>
      <span data-testid="tenant">{tenantId}</span>
      <button onClick={() => setTenantId(next)}>change</button>
    </div>
  );
}

describe('TenantContext', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('defaults to the "acme" tenant', () => {
    render(
      <TenantProvider>
        <Probe next="other" />
      </TenantProvider>,
    );
    expect(screen.getByTestId('tenant')).toHaveTextContent('acme');
  });

  it('persists the tenant to localStorage and restores it', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <TenantProvider>
        <Probe next="globex" />
      </TenantProvider>,
    );
    await user.click(screen.getByText('change'));
    expect(screen.getByTestId('tenant')).toHaveTextContent('globex');
    expect(localStorage.getItem('superdoc-collab:tenantId')).toBe('globex');

    unmount();
    render(
      <TenantProvider>
        <Probe next="other" />
      </TenantProvider>,
    );
    expect(screen.getByTestId('tenant')).toHaveTextContent('globex');
  });

  it('sanitizes tenant ids to lowercase alphanumerics and dashes', async () => {
    const user = userEvent.setup();
    render(
      <TenantProvider>
        <Probe next="My Tenant!" />
      </TenantProvider>,
    );
    await user.click(screen.getByText('change'));
    expect(screen.getByTestId('tenant')).toHaveTextContent('my-tenant-');
  });

  it('throws when useTenant is used outside the provider', () => {
    expect(() => render(<Probe next="x" />)).toThrow(/within a TenantProvider/);
  });
});
