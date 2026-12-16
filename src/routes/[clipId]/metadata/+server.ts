// https://www.twitch.tv/tessa_rae27/clip/NaiveStupidWoodpeckerTwitchRPG-dM6JAEZizcdB79zO

import { ensureClip } from '#lib/server/db/clips.js';
import { db } from '#lib/server/db/index.js';
import DiscordMetaProvider, { SeparatorSpacing, type Component } from '#lib/util/DiscordMetaProvider.js';
import { CLIENT_ID } from "$app/env/private";
import { join } from 'path';

import fse from "fs-extra";
import yt from "yt-dlp-exec";
import type { clips } from '#lib/server/db/schema.js';

const { existsSync } = fse;


interface Clip {
  id: string;
  url: string;
  embed_url: string;
  broadcaster_id: string;
  broadcaster_name: string;
  creator_id: string;
  creator_name: string;
  video_id: string;
  game_id: string;
  language: string;
  title: string;
  view_count: number;
  created_at: string;
  thumbnail_url: string;
  duration: number;
  vod_offset: number | null;
  is_featured: boolean;
}

interface User {
  id: string;
  login: string;
  display_name: string;
  type: string;
  broadcaster_type: string;
  description: string;
  profile_image_url: string;
  offline_image_url: string;
  view_count: number;
  email?: string;
  created_at: string;
}

interface Game {
  id: string;
  name: string;
  box_art_url: string;
  igdb_id: string;
}

interface PaginatedResponse<T> {
  data: T[];
}

function addFooter(meta: DiscordMetaProvider, clip: typeof clips.$inferInsert, url: URL, withInfo: boolean = false): DiscordMetaProvider {
  meta.addSeparator()
  if (withInfo) {
    meta.addLinkButtonAccessorySection(`### **Clipped by [${clip.created_by_username}](https://twitch.tv/${clip.created_by_username})** <t:${Math.floor(new Date(clip.published_at).getTime() / 1000)}:R>${withInfo ? `\n-# ${clip.game_name ? `${clip.broadcaster_username} playing **${clip.game_name}**` : `${clip.broadcaster_username}`}` : ""}`, "Open Clip", new URL(clip.url));
  } else {
    meta.addTextDisplay(`### **Clipped by [${clip.created_by_username}](https://twitch.tv/${clip.created_by_username})** <t:${Math.floor(new Date(clip.published_at).getTime() / 1000)}:R>${withInfo ? `\n-# ${clip.game_name ? `${clip.broadcaster_username} playing **${clip.game_name}**` : `${clip.broadcaster_username}`}` : ""}`)
  }
  meta.addSeparator(SeparatorSpacing.SMALL, false).addTextDisplay(`-# [Clipfix](https://${url.hostname}) by [ducky](https://ducky.wiki)`);
  return meta;
}

function addHeader(meta: DiscordMetaProvider, clip: typeof clips.$inferInsert, withDivider: boolean = true): DiscordMetaProvider {
  meta.addLinkButtonAccessorySection(`${(clip.title || "")?.length > 30 ? "###" : "##"} ${clip.title}\n-# ${clip.game_name ? `[${clip.broadcaster_username}](https://twitch.tv/${clip.broadcaster_username}) playing **${clip.game_name}**` : `[${clip.broadcaster_username}](https://twitch.tv/${clip.broadcaster_username})`}`, "Watch Clip on Twitch", new URL(clip.url));
  if (withDivider) meta.addSeparator();

  return meta;
}

function errorContainer(id: string, url: URL): DiscordMetaProvider {
  const meta = new DiscordMetaProvider(url).setAccentColor(0xad4935);

  const phrases: string[] = [
    "I searched far and wide, I promise!",
    "In the grand calculus of the multiverse, your sacrifice is worth more than this clip.",
    "THE PYLONS ARE FALLING!!!",
    "Maybe it exists in another timeline?"
  ];
  const phrase: string = phrases?.[Math.floor(Math.random() * phrases.length - 1)] || phrases[0];

  meta.addTextDisplay(`### Clip not Found\n-# A clip with the ID \`${id}\` could not be found :(\n\n*${phrase}*`)
  meta.addSeparator().addTextDisplay(`-# [Clipfix](https://${url.hostname}) by [ducky](https://ducky.wiki)`);
  return meta;
}


export const GET = async ({ params, locals, url, fetch }) => {
  const getClip = async (id: string): Promise<Clip | null> => {
    const res = await fetch(`https://api.twitch.tv/helix/clips?id=${id}`, { headers: { "Client-Id": CLIENT_ID, "Authorization": `Bearer ${locals.access_token}` } });
    if (!res.ok) return null;
    const clip: PaginatedResponse<Clip> | null = await res.json();
    if (!clip || !clip.data?.[0]) return null;
    return clip.data?.[0] || null;
  }

  const getUser = async (id: string, fetchType: "login" | "id" = "id"): Promise<User | null> => {
    const res = await fetch(`https://api.twitch.tv/helix/users?${fetchType}=${id}`, { headers: { "Client-Id": CLIENT_ID, "Authorization": `Bearer ${locals.access_token}` } });
    if (!res.ok) return null;
    const user: PaginatedResponse<User> | null = await res.json();
    if (!user || !user?.data?.[0]) return null;
    return user.data?.[0] || null;
  }

  const getGame = async (id: string): Promise<Game | null> => {
    const res = await fetch(`https://api.twitch.tv/helix/games?id=${id}`, { headers: { "Client-Id": CLIENT_ID, "Authorization": `Bearer ${locals.access_token}` } });
    if (!res.ok) return null;
    const game: PaginatedResponse<Game> | null = await res.json();
    if (!game || !game?.data?.[0]) return null;
    return game.data?.[0] || null;
  }

  const clipId = params.clipId;

  const meta = new DiscordMetaProvider(url).setAccentColor(0x6f35ad);

  let dbClip = ensureClip(clipId);

  if (!dbClip) {
    const clip = await getClip(clipId);

    if (!clip) return Response.json(errorContainer(clipId, url).build());

    const user = await getUser(clip.creator_id);
    const game = await getGame(clip.game_id);

    if (!user) return Response.json(errorContainer(clipId, url).build());

    dbClip = ensureClip(clip.id, { created_by_avatar: user.profile_image_url, created_by_username: user?.display_name || user.login, published_at: new Date(clip.created_at).getTime(), broadcaster_username: clip.broadcaster_name, id: clip.id, video_id: clip.video_id, game_name: game ? game.name : null, url: clip.url, title: clip.title });
  }

  if (!dbClip) return Response.json(errorContainer(clipId, url).build());

  try {
    const filePath = join(locals.outputPath, `${dbClip.id}.mp4`);

    if (!existsSync(filePath)) {
      const exec = await yt(dbClip.url, { format: "360", output: filePath.replace(".mp4", ".%(ext)s"), exec: "after_move:ffmpeg -y -i %(filepath)q -c:v libx264 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart %(filepath)q.compat.mp4 && mv %(filepath)q.compat.mp4 %(filepath)q" });


      console.log("CC", exec.ext)

    }

    let videoUrl = null;

    if (existsSync(filePath)) {
      videoUrl = `https://${url.hostname}/clip/${dbClip.id}.mp4`;
      // let video = await fetch(videoUrl);
      // if (!video.ok) videoUrl = null;
    }


    addHeader(meta, dbClip, videoUrl ? true : false);

    if (videoUrl) {
      meta.addMediaGallery([{ url: videoUrl }]);
    }

    return Response.json(addFooter(meta, dbClip, url).build());
  } catch (e) {
    console.log("download failed!", e)

    return Response.json(addFooter(meta, dbClip, url, true).build());
  }
}
