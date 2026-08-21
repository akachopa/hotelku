import { mkdir, writeFile, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { AppError } from "@neraca/shared";

const ALLOWED = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "text/csv",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
]);

export function assertAllowedUpload(mime: string, size: number) {
  if (!ALLOWED.has(mime)) {
    throw new AppError("FILE_TYPE_NOT_ALLOWED", "Tipe file tidak diizinkan.");
  }
  if (size > 20 * 1024 * 1024) {
    throw new AppError("FILE_TOO_LARGE", "Ukuran file maksimal 20MB.");
  }
}

export function objectKey(tenantId: string, companyId: string, year: string, filename: string) {
  const safe = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  return `tenant/${tenantId}/company/${companyId}/year/${year}/${crypto.randomUUID()}-${safe}`;
}

export async function putObject(key: string, body: Buffer, mime: string) {
  const endpoint = process.env.S3_ENDPOINT;
  if (endpoint && process.env.S3_ACCESS_KEY) {
    const client = new S3Client({
      region: process.env.S3_REGION || "us-east-1",
      endpoint,
      forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "false",
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY,
        secretAccessKey: process.env.S3_SECRET_KEY || "",
      },
    });
    await client.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET || "neraca",
        Key: key,
        Body: body,
        ContentType: mime,
      }),
    );
    return { key, backend: "s3" as const };
  }
  const dest = join(process.cwd(), ".data", "storage", key);
  await mkdir(dirname(dest), { recursive: true });
  await writeFile(dest, body);
  return { key, backend: "local" as const };
}

export async function readObject(key: string) {
  const dest = join(process.cwd(), ".data", "storage", key);
  return readFile(dest);
}
