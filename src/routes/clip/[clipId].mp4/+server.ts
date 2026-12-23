import { ensureClip, getClipUrl } from "#lib/server/db/clips.js";
import { error, type RequestHandler } from "@sveltejs/kit";

export const GET: RequestHandler = async ({ params, fetch }) => {

  const dbClip = ensureClip(params.clipId as string);
  if (!dbClip) return error(400, "Clip is not stored in database");
  console.log("db clip exists")

  let downloadUrl: string | null = getClipUrl(params.clipId as string);

  if (!downloadUrl) {
    const downloadRes = await fetch(`/api/clip/${dbClip.id}`);
    if (!downloadRes.ok) return error(400, "Invalid download URL provided from API");
    console.log("file OK")
    const download = await downloadRes.json();

    if (!download?.url) return error(400, "API did not provide a download URL");
    downloadUrl = download.url;
    console.log("D", downloadUrl)
  }

  if (!downloadUrl) return error(400, "Could not deduce a download URL");

  const file = await fetch(downloadUrl);

  if (!file.ok || !file.body) return error(400, "Invalid download URL");

  let headers: Record<string, string> = { "Content-Type": file.headers.get("Content-Type") ?? "video/mp4", "Cache-Control": "no-store" };

  for (const h of ["content-length", "content-range", "accept-ranges"]) {
    const value = file.headers.get(h);
    if (value) headers[h] = value;
  }

  return new Response(file.body, { headers });
}
