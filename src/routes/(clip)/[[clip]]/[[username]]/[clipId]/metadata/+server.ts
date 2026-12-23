import { ensureClip } from "#lib/server/db/clips.js";
import { CLIENT_ID } from "$app/env/private";

import type { clips } from "#lib/server/db/schema.js";
import type { Clip, Game, PaginatedResponse, User } from "#lib/util/twitch.ts";
import {
  SeparatorSpacings,
  EmbedContainerBuilder,
  Components,
  ThumbnailSizes,
} from "discord-component-builder";
import type { RequestHandler } from "@sveltejs/kit";

const IRL_CATEGORIES = [
  "Just Chatting",
  "IRL",
  "Animals, Aquariums, and Zoos",
  "Special Events",
  "Music",
  "Software & Game Development",
  "Shopping",
  "ASMR",
  "Pools, Hot Tubs, and Beaches",
  "Sports",
  "Politics",
  "Crypto",
  "Science & Technology",
  "Fitness & Health",
  "Podcasts",
  "Talk Shows & Podcasts",
];

function addFooter(
  meta: EmbedContainerBuilder,
  clip: typeof clips.$inferInsert,
  url: URL,
  withInfo: boolean = false,
): EmbedContainerBuilder {
  meta.addSeparator();
  // if (withInfo) {
  //   meta.addLinkButtonAccessorySection(
  //     `### **Clipped by [${clip.created_by_username}](https://twitch.tv/${clip.created_by_username})** <t:${Math.floor(new Date(clip.published_at).getTime() / 1000)}:R>${withInfo ? `\n-# ${clip.game_name ? `${clip.broadcaster_username} playing **${clip.game_name}**` : `${clip.broadcaster_username}`}` : ""}`,
  //     "Open Clip",
  //     new URL(clip.url),
  //   );
  // } else {
  //   meta.addTextDisplay(
  //     `### **Clipped by [${clip.created_by_username}](https://twitch.tv/${clip.created_by_username})** <t:${Math.floor(new Date(clip.published_at).getTime() / 1000)}:R>${withInfo ? `\n-# ${clip.game_name ? `${clip.broadcaster_username} playing **${clip.game_name}**` : `${clip.broadcaster_username}`}` : ""}`,
  //   );
  // }

  let discoverOptions = [
    Components.linkMenuActionItem(
      `${clip.broadcaster_username}'s Clips`,
      `https://twitch.tv/${clip.broadcaster_username}/clips`,
    ),
  ];

  if (clip?.game_name && clip?.game_id)
    discoverOptions.push(
      Components.linkMenuActionItem(
        `More "${clip.game_name}"`,
        `https://twitch.tv/directory/category/${clip.game_name.toLowerCase().replaceAll(" ", "-").replaceAll("&", "and").replaceAll(/[^0-9a-z\-]|(?![a-z0-9]\-[a-z0-9])/gim, "").trim().replaceAll("--","-")}`,
      ),
    );

  meta
    .addSeparator(SeparatorSpacings.SMALL, false)
    .addOverflowMenuAccessorySection(
      `### ${clip.broadcaster_username}${clip?.game_name ? ` ${IRL_CATEGORIES.includes(clip.game_name) ? "streaming" : "playing"} ${clip.game_name}` : ""}\nClipped by **${clip.created_by_username}** <t:${Math.floor(clip.published_at / 1000)}:R>`,
      [
        Components.overflowMenuGroup(
          [
            Components.linkMenuActionItem("Watch Clip on Twitch", clip.url),
            Components.linkMenuActionItem(
              `View Clipper (${clip.created_by_username})`,
              `https://twitch.tv/${clip.created_by_username}`,
            ),
            Components.linkMenuActionItem(
              `View Streamer (${clip.broadcaster_username})`,
              `https://twitch.tv/${clip.broadcaster_username}`,
            ),
          ],
          "This Clip",
        ),

        Components.overflowMenuGroup(discoverOptions, `Discover More`),

        Components.overflowMenuGroup(
          [
            Components.linkMenuActionItem(
              `Source Code`,
              `https://github.com/duckyyylol/clipfix`,
              undefined,
              { name: "📁" },
            ),
            Components.linkMenuActionItem(
              `Landing Page`,
              `https://clipfix.ducky.wiki`,
              undefined,
              { name: "🌐" },
            ),
            Components.linkMenuActionItem(
              `Made by Ducky`,
              `https://ducky.wiki`,
              undefined,
              { name: "🦆" },
            ),
          ],
          `About Clipfix`,
        ),
      ],
    );
  return meta;
}

function addHeader(
  meta: EmbedContainerBuilder,
  clip: typeof clips.$inferInsert,
  withDivider: boolean = true,
): EmbedContainerBuilder {
  console.log(clip)
  let minutes = Math.max(Math.round((clip?.duration_seconds || 0) / 60), 0);
  let seconds = Math.max(Math.round((clip?.duration_seconds || 0) - (minutes*60)), 0);

  meta.addThumbnailAccessorySection(
    `${(clip.title || "")?.length > 50 ? "###" : "##"} [${clip.title}](${clip.url})\n👀 **${(clip.view_count || 0).toLocaleString()}** view${(clip.view_count || 0) === 1 ? "" : "s"} ⋅ ⏱️ **${minutes}:${seconds >= 10 ? seconds : `0${seconds}`}**\n\n-# Published <t:${Math.floor(clip.published_at / 1000)}:f>`,
    new URL(clip.broadcaster_avatar),
    ThumbnailSizes.LARGE
  );
  if (withDivider) meta.addSeparator();

  return meta;
}

function errorContainer(
  id: string,
  url: URL,
  code: number = 0,
): EmbedContainerBuilder {
  const meta = new EmbedContainerBuilder().setAccentColor(0xad4935);

  const phrases: string[] = [
    "I searched far and wide, I promise!",
    "In the grand calculus of the multiverse, your sacrifice is worth more than this clip.",
    "THE PYLONS ARE FALLING!!!",
    "Maybe it exists in another timeline?",
  ];
  const phrase: string =
    phrases?.[Math.floor(Math.random() * phrases.length - 1)] || phrases[0];

  meta.addTextDisplay(
    `### Clip not Found\n-# A clip with the ID \`${id}\` could not be found :(\n\n*${phrase}*${code ? `\n\n\`Error #${code}\`\n-# Please include this error code in your issue report.` : ""}`,
  );
  meta
    .addSeparator()
    .addOverflowMenuAccessorySection(
      `-# [Clipfix](https://${url.hostname}) by [ducky](https://ducky.wiki)`,
      [
        Components.overflowMenuGroup(
          [
            Components.linkMenuActionItem(
              `Error #${code}`,
              "https://github.com/duckyyylol/clipfix/issues",
              undefined,
              undefined,
              true,
            ),
            Components.linkMenuActionItem(
              "Report an Issue",
              "https://github.com/duckyyylol/clipfix/issues",
              code
                ? `Include "Error #${code}" in your issue, please.`
                : undefined,
            ),
          ],
          "About this Error",
        ),

        Components.overflowMenuGroup(
          [
            Components.linkMenuActionItem(
              `Source Code`,
              `https://github.com/duckyyylol/clipfix`,
              "MIT License",
              { name: "📁" },
            ),
            Components.linkMenuActionItem(
              `Landing Page`,
              `https://clipfix.ducky.wiki`,
              undefined,
              { name: "🌐" },
            ),
            Components.linkMenuActionItem(
              `Made by Ducky`,
              `https://ducky.wiki`,
              undefined,
              { name: "🦆" },
            ),
          ],
          `About Clipfix`,
        ),
      ],
    );
  return meta;
}

export const GET: RequestHandler = async ({ params, locals, url, fetch }) => {
  const getClip = async (id: string): Promise<Clip | null> => {
    const res = await fetch(`https://api.twitch.tv/helix/clips?id=${id}`, {
      headers: {
        "Client-Id": CLIENT_ID,
        Authorization: `Bearer ${locals.access_token}`,
      },
    });
    if (!res.ok) return null;
    const clip: PaginatedResponse<Clip> | null = await res.json();
    if (!clip || !clip.data?.[0]) return null;
    return clip.data?.[0] || null;
  };

  const getUser = async (
    id: string,
    fetchType: "login" | "id" = "id",
  ): Promise<User | null> => {
    const res = await fetch(
      `https://api.twitch.tv/helix/users?${fetchType}=${id}`,
      {
        headers: {
          "Client-Id": CLIENT_ID,
          Authorization: `Bearer ${locals.access_token}`,
        },
      },
    );
    if (!res.ok) return null;
    const user: PaginatedResponse<User> | null = await res.json();
    if (!user || !user?.data?.[0]) return null;
    return user.data?.[0] || null;
  };

  const getGame = async (id: string): Promise<Game | null> => {
    const res = await fetch(`https://api.twitch.tv/helix/games?id=${id}`, {
      headers: {
        "Client-Id": CLIENT_ID,
        Authorization: `Bearer ${locals.access_token}`,
      },
    });
    if (!res.ok) return null;
    const game: PaginatedResponse<Game> | null = await res.json();
    if (!game || !game?.data?.[0]) return null;
    return game.data?.[0] || null;
  };

  const clipId: string = params.clipId as string;

  const meta = new EmbedContainerBuilder().setAccentColor(0x6f35ad);

  let dbClip = ensureClip(clipId);
  let videoUrl: string | null = `https://${url.hostname}/clip/${clipId}.mp4`;

  let RECHECK_THRESHOLD = 60 * 1000 * 60 * 6;

  if (
    !dbClip ||
    (dbClip && Date.now() - dbClip.last_saved >= RECHECK_THRESHOLD)
  ) {
    try {
      const clip = await getClip(clipId);

      if (!clip)
        return Response.json(
          errorContainer(clipId, url, 456).buildLinkPreviewEmbed(),
        );

      const user = await getUser(clip.creator_id);
      const streamer = await getUser(clip.broadcaster_id);
      const game = clip?.game_id ? await getGame(clip.game_id) : null;



      if (!user)
        return Response.json(
          errorContainer(clipId, url, 576).buildLinkPreviewEmbed(),
        );

      if (!streamer)
        return Response.json(
          errorContainer(clipId, url, 577).buildLinkPreviewEmbed(),
        );

      dbClip = ensureClip(clip.id, {
        created_by_avatar: user.profile_image_url,
        created_by_username: user?.display_name || user.login,
        published_at: new Date(clip.created_at).getTime(),
        broadcaster_username: clip.broadcaster_name,
        id: clip.id,
        video_id: clip.video_id,
        game_name: game ? game.name : null,
        url: clip.url,
        title: clip.title,
        game_id: game ? game.id : null,
        duration_seconds: clip.duration,
        last_saved: Date.now(),
        broadcaster_avatar: streamer.profile_image_url,
        view_count: clip.view_count
      });
    } catch (e) {
      console.log(e);
      dbClip = null;
    }
  }

  if (!dbClip)
    return Response.json(
      errorContainer(clipId, url, 345).buildLinkPreviewEmbed(),
    );

  try {
    console.log("url", videoUrl);

    addHeader(meta, dbClip, videoUrl ? true : false);

    if (videoUrl) {
      meta.addMediaGallery([Components.mediaGalleryItem(videoUrl)]);
    }

    console.log("URL", videoUrl);

    return Response.json(addFooter(meta, dbClip, url).buildLinkPreviewEmbed());
  } catch (e) {
    console.log("download failed!", e);

    return Response.json(
      addFooter(meta, dbClip, url, true).buildLinkPreviewEmbed(),
    );
  }
};
