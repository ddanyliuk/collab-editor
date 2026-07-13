import { randomUUID } from 'node:crypto';
import type { DocumentRecord } from './types.js';

/**
 * In-memory, multi-tenant document metadata store.
 *
 * This is intentionally simple for a prototype: everything lives in a Map and
 * is lost on restart. Documents are always looked up scoped to a tenantId so
 * one tenant can never see or open another tenant's documents.
 */
export class DocumentStore {
  private records = new Map<string, DocumentRecord>();

  create(input: Omit<DocumentRecord, 'id' | 'createdAt' | 'updatedAt'>): DocumentRecord {
    const now = new Date().toISOString();
    const record: DocumentRecord = {
      ...input,
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    this.records.set(record.id, record);
    return record;
  }

  get(tenantId: string, id: string): DocumentRecord | undefined {
    const record = this.records.get(id);
    if (!record || record.tenantId !== tenantId) return undefined;
    return record;
  }

  /** Lookup without tenant scoping — only used internally by the WS layer,
   * which validates the tenant itself from the room name. */
  getUnscoped(id: string): DocumentRecord | undefined {
    return this.records.get(id);
  }

  listByTenant(tenantId: string): DocumentRecord[] {
    return [...this.records.values()]
      .filter((r) => r.tenantId === tenantId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  touch(id: string) {
    const record = this.records.get(id);
    if (record) record.updatedAt = new Date().toISOString();
  }

  /** Tenant-scoped delete. Returns the removed record so callers can clean up
   * the stored file, or undefined if the document doesn't exist for this tenant. */
  delete(tenantId: string, id: string): DocumentRecord | undefined {
    const record = this.get(tenantId, id);
    if (!record) return undefined;
    this.records.delete(id);
    return record;
  }
}

export const documentStore = new DocumentStore();
