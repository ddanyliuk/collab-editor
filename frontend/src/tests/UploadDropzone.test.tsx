import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UploadDropzone } from '../components/UploadDropzone';

const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

describe('UploadDropzone', () => {
  it('uploads a .docx file through the file input', async () => {
    const user = userEvent.setup({ applyAccept: false });
    const onFileSelected = vi.fn().mockResolvedValue(undefined);
    render(<UploadDropzone onFileSelected={onFileSelected} />);

    const file = new File(['content'], 'contract.docx', { type: DOCX_MIME });
    await user.upload(screen.getByTestId('file-input'), file);

    expect(onFileSelected).toHaveBeenCalledWith(file);
  });

  it('rejects non-docx files without calling the upload handler', async () => {
    const user = userEvent.setup({ applyAccept: false });
    const onFileSelected = vi.fn();
    render(<UploadDropzone onFileSelected={onFileSelected} />);

    const file = new File(['x'], 'image.png', { type: 'image/png' });
    await user.upload(screen.getByTestId('file-input'), file);

    expect(onFileSelected).not.toHaveBeenCalled();
    expect(screen.getByText(/only \.docx files are supported/i)).toBeInTheDocument();
  });

  it('surfaces upload errors from the handler', async () => {
    const user = userEvent.setup({ applyAccept: false });
    const onFileSelected = vi.fn().mockRejectedValue(new Error('Tenant quota exceeded'));
    render(<UploadDropzone onFileSelected={onFileSelected} />);

    const file = new File(['content'], 'contract.docx', { type: DOCX_MIME });
    await user.upload(screen.getByTestId('file-input'), file);

    expect(await screen.findByText('Tenant quota exceeded')).toBeInTheDocument();
  });
});
