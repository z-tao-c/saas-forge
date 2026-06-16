import { Injectable } from '@nestjs/common';
import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getStorageConfig, type StorageConfig } from './storage.config.js';
import type { Readable } from 'stream';

export type UploadPublicObjectInput = {
  body: Buffer | Uint8Array;
  contentType: string;
  key: string;
};

export type UploadedPublicObject = {
  bucket: string;
  key: string;
  url: string;
};

export type PublicObject = {
  body: Readable;
  contentLength: number | undefined;
  contentType: string | undefined;
};

@Injectable()
export class StorageService {
  private readonly client: S3Client;
  private readonly config: StorageConfig;

  constructor() {
    this.config = getStorageConfig();
    this.client = new S3Client({
      credentials: {
        accessKeyId: this.config.accessKeyId,
        secretAccessKey: this.config.secretAccessKey,
      },
      endpoint: this.config.endpoint,
      forcePathStyle: this.config.forcePathStyle,
      region: this.config.region,
    });
  }

  async uploadPublicObject(
    input: UploadPublicObjectInput,
  ): Promise<UploadedPublicObject> {
    await this.client.send(
      new PutObjectCommand({
        ACL: 'public-read',
        Body: input.body,
        Bucket: this.config.bucket,
        ContentType: input.contentType,
        Key: input.key,
      }),
    );

    return {
      bucket: this.config.bucket,
      key: input.key,
      url: this.createPublicObjectUrl(input.key),
    };
  }

  async getPublicObject(key: string): Promise<PublicObject> {
    const result = await this.client.send(
      new GetObjectCommand({
        Bucket: this.config.bucket,
        Key: key,
      }),
    );

    if (!result.Body || !('pipe' in result.Body)) {
      throw new Error('Storage object body is not readable.');
    }

    return {
      body: result.Body as Readable,
      contentLength: result.ContentLength,
      contentType: result.ContentType,
    };
  }

  createPublicObjectUrl(key: string) {
    return `${this.config.publicRoutePrefix.replace(/\/$/, '')}/${encodeURIComponent(key)}`;
  }
}
