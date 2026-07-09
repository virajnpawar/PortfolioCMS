import { S3Client } from "@aws-sdk/client-s3";
import { env } from "../config/env.js";

/**
 * Cloudflare R2 client (S3-compatible). Media uploads go direct-to-R2 via signed
 * URLs; the API never stores media on local disk (§23.5). Not exercised in Phase 0
 * — instantiated lazily so the server boots without R2 credentials in dev.
 */
let client: S3Client | null = null;

export function getStorageClient(): S3Client {
  if (!env.R2_ACCOUNT_ID || !env.R2_ACCESS_KEY_ID || !env.R2_SECRET_ACCESS_KEY) {
    throw new Error("R2 storage is not configured (set R2_* env vars).");
  }
  client ??= new S3Client({
    region: "auto",
    endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: env.R2_ACCESS_KEY_ID,
      secretAccessKey: env.R2_SECRET_ACCESS_KEY,
    },
  });
  return client;
}
