import { describe, it, expect, vi, beforeEach } from 'vitest';
import { api, ApiError } from '../api/client';

describe('api client', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('sends the tenant id as a header when listing documents', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    });
    vi.stubGlobal('fetch', fetchMock);

    await api.listDocuments('acme');

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/documents',
      expect.objectContaining({
        headers: expect.objectContaining({ 'x-tenant-id': 'acme' }),
      }),
    );
  });

  it('throws an ApiError with the backend message on failure', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        statusText: 'Not Found',
        json: async () => ({ error: 'Document not found for this tenant' }),
      }),
    );

    await expect(api.getDocument('acme', 'missing-id')).rejects.toMatchObject({
      message: 'Document not found for this tenant',
    } satisfies Partial<ApiError>);
  });

  it('builds an absolute file url from a relative path', () => {
    expect(api.fileUrl('/uploads/acme/file.docx')).toBe('/uploads/acme/file.docx');
  });

  it('deletes a document and tolerates the empty 204 response', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 204,
      json: async () => {
        throw new Error('204 responses have no body');
      },
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(api.deleteDocument('acme', 'doc-1')).resolves.toBeUndefined();

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/documents/doc-1',
      expect.objectContaining({
        method: 'DELETE',
        headers: expect.objectContaining({ 'x-tenant-id': 'acme' }),
      }),
    );
  });
});
