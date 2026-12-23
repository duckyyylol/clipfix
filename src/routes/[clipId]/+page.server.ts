import type { Clip, PaginatedResponse } from "#lib/util/twitch.ts";
import { CLIENT_ID } from "$app/env/private";
import { redirect, type ServerLoad } from "@sveltejs/kit";

export const load: ServerLoad = async ({ params, locals, request }) => {
  const getClip = async (id: string): Promise<Clip | null> => {
    const res = await fetch(`https://api.twitch.tv/helix/clips?id=${id}`, { headers: { "Client-Id": CLIENT_ID, "Authorization": `Bearer ${locals.access_token}` } });
    if (!res.ok) return null;
    const clip: PaginatedResponse<Clip> | null = await res.json();
    if (!clip || !clip.data?.[0]) return null;
    return clip.data?.[0] || null;
  }

  const clip = await getClip(params.clipId as string);

  const agent = request.headers.get("user-agent");

  if (clip && agent && !agent.includes("Discordbot")) return redirect(302, clip.url, {external: true});

  return { clip };
}
