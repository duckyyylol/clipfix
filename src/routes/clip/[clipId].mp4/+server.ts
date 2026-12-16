import { ensureClip } from "#lib/server/db/clips.ts";
import { error } from "@sveltejs/kit";
import fse from "fs-extra";
import { join } from "path";

const { existsSync, readFileSync } = fse;

export const GET = async ({ params, locals }) => {
  const filePath = join(locals.outputPath, `${params.clipId}.mp4`);

  if (!existsSync(filePath)) return error(404);

  const dbClip = ensureClip(params.clipId);
  if (!dbClip) return error(404);

  const file = readFileSync(filePath);
  console.log(filePath)

  return new Response(Buffer.from(file), {headers: {"Content-Type": "video/mp4"}});
}
