import { Router } from 'express';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { documentStore } from '../store.js';
import type { DocumentRecord, DocumentSummary } from '../types.js';

const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.docx';
    cb(null, `${randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const okExt = /\.docx$/i.test(file.originalname);
    const okMime =
      file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      file.mimetype === 'application/octet-stream';
    if (okExt && okMime) return cb(null, true);
    cb(new Error('Only .docx files are supported'));
  },
});

function getTenantId(req: import('express').Request): string {
  const header = req.header('x-tenant-id');
  const query = typeof req.query.tenantId === 'string' ? req.query.tenantId : undefined;
  const body = req.body?.tenantId as string | undefined;
  const tenantId = header || query || body;
  if (!tenantId || !/^[a-z0-9-]{1,64}$/i.test(tenantId)) {
    throw Object.assign(new Error('A valid tenantId (header x-tenant-id) is required'), { status: 400 });
  }
  return tenantId;
}

function toSummary(record: DocumentRecord): DocumentSummary {
  return {
    id: record.id,
    tenantId: record.tenantId,
    originalName: record.originalName,
    fileUrl: `/uploads/${record.tenantId}/${record.storedName}`,
    sizeBytes: record.sizeBytes,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export const documentsRouter = Router();

documentsRouter.post('/', upload.single('file'), (req, res) => {
  try {
    const tenantId = getTenantId(req);
    if (!req.file) {
      return res.status(400).json({ error: 'A .docx file is required (field name "file")' });
    }

    const record = documentStore.create({
      tenantId,
      originalName: req.file.originalname,
      storedName: req.file.filename,
      mimeType: req.file.mimetype,
      sizeBytes: req.file.size,
    });

    res.status(201).json(toSummary(record));
  } catch (err) {
    const status = (err as { status?: number }).status ?? 500;
    res.status(status).json({ error: (err as Error).message });
  }
});

documentsRouter.get('/', (req, res) => {
  try {
    const tenantId = getTenantId(req);
    const records = documentStore.listByTenant(tenantId).map(toSummary);
    res.json(records);
  } catch (err) {
    const status = (err as { status?: number }).status ?? 500;
    res.status(status).json({ error: (err as Error).message });
  }
});

documentsRouter.get('/:id', (req, res) => {
  try {
    const tenantId = getTenantId(req);
    const record = documentStore.get(tenantId, req.params.id);
    if (!record) return res.status(404).json({ error: 'Document not found for this tenant' });
    res.json(toSummary(record));
  } catch (err) {
    const status = (err as { status?: number }).status ?? 500;
    res.status(status).json({ error: (err as Error).message });
  }
});

documentsRouter.delete('/:id', (req, res) => {
  try {
    const tenantId = getTenantId(req);
    const record = documentStore.delete(tenantId, req.params.id);
    if (!record) return res.status(404).json({ error: 'Document not found for this tenant' });

    // Best-effort file cleanup; the metadata record is already gone, so a
    // failed unlink only leaves an orphaned file behind.
    fs.promises.unlink(path.join(UPLOAD_DIR, record.storedName)).catch(() => {});

    res.status(204).end();
  } catch (err) {
    const status = (err as { status?: number }).status ?? 500;
    res.status(status).json({ error: (err as Error).message });
  }
});

export { UPLOAD_DIR };
