import { once } from "node:events";
import { GridFSBucket } from "mongodb";
import sharp from "sharp";
import { getAdmin } from "@/lib/auth";
import { collection, getDb, newId } from "@/lib/db";
import { slugify } from "@/lib/format";

const MB = 1024 * 1024;
const LIMIT = { image: 20 * MB, video: 80 * MB };
const fail = (error, status = 400) => Response.json({ error }, { status });

/** Stores an upload in MongoDB. Images are resized and converted to WebP; the file type is read from the bytes, not the name. */
export async function POST(request) {
  if (!(await getAdmin())) return fail("Please sign in again.", 401);
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return fail("Not allowed.", 403);
  if (Number(request.headers.get("content-length")) > LIMIT.video + MB) return fail("This file is too large. Videos can be up to 80 MB.", 413);

  const file = (await request.formData()).get("file");
  if (!file || typeof file === "string") return fail("Choose a file to upload.");
  const input = Buffer.from(await file.arrayBuffer());
  const base = slugify(file.name.replace(/\.[^.]+$/, "")) || "file";

  let data, ext, contentType, kind, width = 0, height = 0;
  const isMp4 = input.subarray(4, 8).toString("latin1") === "ftyp";
  const isWebm = input.subarray(0, 4).toString("hex") === "1a45dfa3";
  if (isMp4 || isWebm) {
    if (input.length > LIMIT.video) return fail("This video is too large. The limit is 80 MB.", 413);
    [data, kind, ext, contentType] = [input, "video", isMp4 ? "mp4" : "webm", isMp4 ? "video/mp4" : "video/webm"];
  } else {
    if (input.length > LIMIT.image) return fail("This image is too large. The limit is 20 MB.", 413);
    try {
      const meta = await sharp(input).metadata();
      if (!["jpeg", "png", "webp", "avif", "heif", "gif"].includes(meta.format)) throw new Error("format");
      const out = await sharp(input).rotate().resize({ width: 2560, height: 2560, fit: "inside", withoutEnlargement: true }).webp({ quality: 88 }).toBuffer({ resolveWithObject: true });
      [data, kind, ext, contentType, width, height] = [out.data, "image", "webp", "image/webp", out.info.width, out.info.height];
    } catch {
      return fail("This file type is not supported. Use JPG, PNG, WebP, GIF, MP4 or WebM.");
    }
  }

  const name = `${base}.${ext}`;
  const upload = new GridFSBucket(await getDb(), { bucketName: "uploads" }).openUploadStream(name, { metadata: { contentType } });
  upload.end(data);
  await once(upload, "finish");
  const doc = { _id: newId(), fileId: String(upload.id), src: `/media/${upload.id}/${name}`, name, kind, alt: "", width, height, size: data.length, createdAt: new Date() };
  await (await collection("media")).insertOne(doc);
  return Response.json(doc);
}
