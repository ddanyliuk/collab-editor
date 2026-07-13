export interface DocumentRecord {
  id: string;
  tenantId: string;
  originalName: string;
  storedName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentSummary {
  id: string;
  tenantId: string;
  originalName: string;
  fileUrl: string;
  sizeBytes: number;
  createdAt: string;
  updatedAt: string;
}
