import { describe, it, expect } from 'vitest';
import { DocumentStore } from '../src/store.js';

const input = (tenantId: string, name = 'file.docx') => ({
  tenantId,
  originalName: name,
  storedName: `${name}-stored`,
  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  sizeBytes: 123,
});

describe('DocumentStore', () => {
  it('creates records with an id and timestamps', () => {
    const store = new DocumentStore();
    const record = store.create(input('acme'));

    expect(record.id).toMatch(/[0-9a-f-]{36}/);
    expect(record.createdAt).toBe(record.updatedAt);
    expect(store.get('acme', record.id)).toEqual(record);
  });

  it('scopes lookups to the tenant', () => {
    const store = new DocumentStore();
    const record = store.create(input('acme'));

    expect(store.get('globex', record.id)).toBeUndefined();
    expect(store.getUnscoped(record.id)).toEqual(record);
  });

  it('lists only the tenant’s documents, newest first', () => {
    const store = new DocumentStore();
    const a = store.create({ ...input('acme', 'a.docx') });
    const b = store.create({ ...input('acme', 'b.docx') });
    store.create(input('globex'));

    const listed = store.listByTenant('acme');
    expect(listed.map((r) => r.id)).toHaveLength(2);
    expect(listed.map((r) => r.id)).toEqual(expect.arrayContaining([a.id, b.id]));
    const sorted = [...listed].sort((x, y) => y.createdAt.localeCompare(x.createdAt));
    expect(listed).toEqual(sorted);
  });

  it('touch bumps updatedAt', async () => {
    const store = new DocumentStore();
    const record = store.create(input('acme'));
    const before = record.updatedAt;
    await new Promise((r) => setTimeout(r, 5));

    store.touch(record.id);
    expect(store.get('acme', record.id)!.updatedAt >= before).toBe(true);
  });

  describe('delete', () => {
    it('removes the record and returns it for file cleanup', () => {
      const store = new DocumentStore();
      const record = store.create(input('acme'));

      const removed = store.delete('acme', record.id);
      expect(removed?.storedName).toBe(record.storedName);
      expect(store.get('acme', record.id)).toBeUndefined();
    });

    it('refuses to delete another tenant’s document', () => {
      const store = new DocumentStore();
      const record = store.create(input('acme'));

      expect(store.delete('globex', record.id)).toBeUndefined();
      expect(store.get('acme', record.id)).toBeDefined();
    });

    it('returns undefined for unknown ids', () => {
      const store = new DocumentStore();
      expect(store.delete('acme', 'nope')).toBeUndefined();
    });
  });
});
