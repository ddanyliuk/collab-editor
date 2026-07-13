import type { DocumentSummary } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE ?? '';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, tenantId: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      ...(init?.headers ?? {}),
      'x-tenant-id': tenantId,
    },
  });

  if (!res.ok) {
    let message = res.statusText;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch {
      // ignore non-JSON error bodies
    }
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  listDocuments(tenantId: string): Promise<DocumentSummary[]> {
    return request<DocumentSummary[]>('/api/documents', tenantId);
  },

  getDocument(tenantId: string, id: string): Promise<DocumentSummary> {
    return request<DocumentSummary>(`/api/documents/${id}`, tenantId);
  },

  async uploadDocument(tenantId: string, file: File): Promise<DocumentSummary> {
    const form = new FormData();
    form.append('file', file);
    return request<DocumentSummary>('/api/documents', tenantId, {
      method: 'POST',
      body: form,
    });
  },

  deleteDocument(tenantId: string, id: string): Promise<void> {
    return request<void>(`/api/documents/${id}`, tenantId, { method: 'DELETE' });
  },

  fileUrl(fileUrl: string): string {
    return `${API_BASE}${fileUrl}`;
  },
};
