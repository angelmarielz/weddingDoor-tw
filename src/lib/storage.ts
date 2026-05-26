/**
 * 圖片儲存抽象層。
 *
 * - 若環境有設定 R2_* 變數，則上傳到 Cloudflare R2（S3 相容 API）
 * - 否則 fallback 寫入到 public/uploads/{projectId}/{filename}（給本機開發用）
 *
 * 對應的環境變數（皆需設定才會啟用 R2 路徑）：
 *   R2_ACCOUNT_ID         Cloudflare 帳號 ID
 *   R2_ACCESS_KEY_ID      R2 API token 的 access key
 *   R2_SECRET_ACCESS_KEY  R2 API token 的 secret
 *   R2_BUCKET_NAME        Bucket 名稱
 *   R2_PUBLIC_URL         公開存取的 base URL（custom domain 或 pub-*.r2.dev）
 */

import { mkdir, writeFile } from "node:fs/promises";
import { join, extname } from "node:path";
import { customAlphabet } from "nanoid";
import {
  PutObjectCommand,
  S3Client,
  type PutObjectCommandInput,
} from "@aws-sdk/client-s3";

const fileId = customAlphabet(
  "23456789abcdefghijkmnpqrstuvwxyz",
  16,
);

export interface UploadOptions {
  projectId: string;
  fileName: string;
  contentType: string;
  body: Buffer;
}

export interface UploadResult {
  url: string;
  storage: "r2" | "local";
  key: string;
  size: number;
}

function r2Configured() {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET_NAME &&
      process.env.R2_PUBLIC_URL,
  );
}

let cachedClient: S3Client | null = null;
function getR2Client(): S3Client {
  if (cachedClient) return cachedClient;
  cachedClient = new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  });
  return cachedClient;
}

function safeBaseName(name: string) {
  const base = name
    .normalize("NFKC")
    .replace(/[^\w.\u4e00-\u9fff-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 80);
  return base || "file";
}

export const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
  "image/heif",
]);

export const MAX_FILE_BYTES = 12 * 1024 * 1024; // 12 MiB per photo

export async function uploadImage(opts: UploadOptions): Promise<UploadResult> {
  if (!ALLOWED_MIME.has(opts.contentType)) {
    throw new Error(`unsupported_mime:${opts.contentType}`);
  }
  if (opts.body.length > MAX_FILE_BYTES) {
    throw new Error(`file_too_large:${opts.body.length}`);
  }

  const ext = extname(opts.fileName).slice(0, 8).toLowerCase() || ".jpg";
  const baseName = safeBaseName(
    opts.fileName.replace(/\.[^.]+$/, ""),
  );
  const key = `projects/${opts.projectId}/photos/${fileId()}-${baseName}${ext}`;

  if (r2Configured()) {
    const cmd: PutObjectCommandInput = {
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: key,
      Body: opts.body,
      ContentType: opts.contentType,
      CacheControl: "public, max-age=31536000, immutable",
    };
    await getR2Client().send(new PutObjectCommand(cmd));
    const base = process.env.R2_PUBLIC_URL!.replace(/\/+$/, "");
    return {
      storage: "r2",
      key,
      size: opts.body.length,
      url: `${base}/${key}`,
    };
  }

  // Local fallback — write to public/uploads/<projectId>/<filename>.
  const localDir = join(
    process.cwd(),
    "public",
    "uploads",
    opts.projectId,
  );
  await mkdir(localDir, { recursive: true });
  const localFile = `${fileId()}-${baseName}${ext}`;
  await writeFile(join(localDir, localFile), opts.body);
  return {
    storage: "local",
    key,
    size: opts.body.length,
    url: `/uploads/${opts.projectId}/${localFile}`,
  };
}

export function storageStatus() {
  return {
    mode: r2Configured() ? ("r2" as const) : ("local" as const),
    maxSizeMB: Math.round(MAX_FILE_BYTES / 1024 / 1024),
    allowedMimes: Array.from(ALLOWED_MIME),
  };
}
