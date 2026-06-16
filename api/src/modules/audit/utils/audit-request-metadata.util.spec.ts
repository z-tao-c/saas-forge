import { Readable } from 'node:stream';
import { buildRequestAuditMetadata } from './audit-request-metadata.util';

describe('buildRequestAuditMetadata', () => {
  it('omits undefined request sections', () => {
    const metadata = buildRequestAuditMetadata({
      body: undefined,
      params: { id: 'user-id' },
      query: undefined,
    });

    expect(metadata).toEqual({
      request: {
        params: {
          id: 'user-id',
        },
      },
    });
  });

  it('redacts binary request body values', () => {
    const metadata = buildRequestAuditMetadata({
      body: Buffer.from([1, 2, 3]),
    });

    expect(metadata.request.body).toEqual({
      type: 'Buffer',
      byteLength: 3,
      content: '[binary redacted]',
    });
  });

  it('redacts nested binary fields', () => {
    const metadata = buildRequestAuditMetadata({
      body: {
        avatar: {
          buffer: Buffer.from([1, 2, 3]),
          note: 'keep me',
        },
      },
    });

    expect(metadata.request.body).toEqual({
      avatar: {
        buffer: '[redacted]',
        note: 'keep me',
      },
    });
  });

  it('keeps safe file metadata without file content', () => {
    const metadata = buildRequestAuditMetadata({
      body: {
        avatar: {
          buffer: Buffer.from([1, 2, 3]),
          encoding: '7bit',
          fieldname: 'avatar',
          mimetype: 'image/png',
          originalname: 'avatar.png',
          size: 3,
        },
      },
    });

    expect(metadata.request.body).toEqual({
      avatar: {
        type: 'file',
        fieldname: 'avatar',
        originalname: 'avatar.png',
        filename: undefined,
        mimetype: 'image/png',
        encoding: '7bit',
        size: 3,
        content: '[file redacted]',
      },
    });
  });

  it('redacts stream-like request body values', () => {
    const metadata = buildRequestAuditMetadata({
      body: {
        stream: Readable.from(['content']),
      },
    });

    expect(metadata.request.body).toEqual({
      stream: '[redacted]',
    });
  });

  it('redacts normalized sensitive keys', () => {
    const metadata = buildRequestAuditMetadata({
      body: {
        'API Key': 'secret-api-key',
        new_password: 'secret-password',
        refreshToken: 'secret-refresh-token',
      },
    });

    expect(metadata.request.body).toEqual({
      'API Key': '[redacted]',
      new_password: '[redacted]',
      refreshToken: '[redacted]',
    });
  });
});
