import { Readable } from "node:stream";
import { GridFSBucket, ObjectId } from "mongodb";
import { getDb } from "@/lib/db";

/** Serves files uploaded in the admin. Supports ranges, which Safari needs to play video. */
export async function GET(request, { params }) {
  const { id } = await params;
  if (!ObjectId.isValid(id)) return new Response("Not found", { status: 404 });
  const bucket = new GridFSBucket(await getDb(), { bucketName: "uploads" });
  const [file] = await bucket.find({ _id: new ObjectId(id) }).toArray();
  if (!file) return new Response("Not found", { status: 404 });

  const headers = {
    "content-type": file.metadata.contentType,
    "cache-control": "public, max-age=31536000, immutable",
    "accept-ranges": "bytes",
    "x-content-type-options": "nosniff",
  };
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") || "");
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, file.length - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), file.length - 1) : file.length - 1;
    if (start > end) return new Response(null, { status: 416, headers: { "content-range": `bytes */${file.length}` } });
    return new Response(Readable.toWeb(bucket.openDownloadStream(file._id, { start, end: end + 1 })), {
      status: 206,
      headers: { ...headers, "content-length": String(end - start + 1), "content-range": `bytes ${start}-${end}/${file.length}` },
    });
  }
  return new Response(Readable.toWeb(bucket.openDownloadStream(file._id)), { headers: { ...headers, "content-length": String(file.length) } });
}
