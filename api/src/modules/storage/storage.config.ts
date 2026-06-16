export type StorageConfig = {
  accessKeyId: string;
  bucket: string;
  endpoint: string;
  forcePathStyle: boolean;
  publicRoutePrefix: string;
  region: string;
  secretAccessKey: string;
};

const DEFAULT_MINIO_ENDPOINT = 'http://localhost:9000';
const DEFAULT_BUCKET = 'avatars';
const DEFAULT_REGION = 'us-east-1';

export function getStorageConfig(): StorageConfig {
  const endpoint = readEnv('STORAGE_ENDPOINT') ?? DEFAULT_MINIO_ENDPOINT;
  const bucket =
    readEnv('STORAGE_BUCKET') ??
    readEnv('MINIO_DEFAULT_BUCKET') ??
    DEFAULT_BUCKET;

  return {
    accessKeyId:
      readEnv('STORAGE_ACCESS_KEY_ID') ??
      readEnv('MINIO_ROOT_USER') ??
      'minioadmin',
    bucket,
    endpoint,
    forcePathStyle: readBooleanEnv('STORAGE_FORCE_PATH_STYLE', true),
    publicRoutePrefix: readEnv('STORAGE_PUBLIC_ROUTE_PREFIX') ?? '/api/avatar',
    region: readEnv('STORAGE_REGION') ?? DEFAULT_REGION,
    secretAccessKey:
      readEnv('STORAGE_SECRET_ACCESS_KEY') ??
      readEnv('MINIO_ROOT_PASSWORD') ??
      'Minio123456',
  };
}

function readEnv(name: string) {
  return process.env[name]?.trim() || undefined;
}

function readBooleanEnv(name: string, fallback: boolean) {
  const value = readEnv(name);
  if (!value) {
    return fallback;
  }

  return value.toLowerCase() === 'true';
}
