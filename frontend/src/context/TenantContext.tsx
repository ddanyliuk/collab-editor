import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

const STORAGE_KEY = 'superdoc-collab:tenantId';
const DEFAULT_TENANT = 'acme';

interface TenantContextValue {
  tenantId: string;
  setTenantId: (tenantId: string) => void;
}

const TenantContext = createContext<TenantContextValue | undefined>(undefined);

export function TenantProvider({ children }: { children: ReactNode }) {
  const [tenantId, setTenantIdState] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEY) || DEFAULT_TENANT;
  });

  const setTenantId = (next: string) => {
    const clean = next.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-') || DEFAULT_TENANT;
    localStorage.setItem(STORAGE_KEY, clean);
    setTenantIdState(clean);
  };

  const value = useMemo(() => ({ tenantId, setTenantId }), [tenantId]);

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>;
}

export function useTenant(): TenantContextValue {
  const ctx = useContext(TenantContext);
  if (!ctx) throw new Error('useTenant must be used within a TenantProvider');
  return ctx;
}
