import { getClipUrl, saveClipUrl } from "#lib/server/db/clips.js";
import { error, type RequestHandler } from "@sveltejs/kit";

interface VideoQualitiesResponse {
  errors?: { message: string; path: string[] }[];
  data: {
    clip: {
      id: string;
      videoQualities: { sourceURL: string }[];
      playbackAccessToken: {
        signature: string;
        value: string;
      };
    };
  };
}

export const GET: RequestHandler = async ({ params, fetch, url }) => {
  const query = `query($slug: ID!) {
      clip(slug: $slug) {
        id
        title
        viewCount
        createdAt
        durationSeconds
        isFeatured
        videoOffsetSeconds
        thumbnailURL
        broadcaster {
          id
          login
          displayName
          profileImageURL(width: 70)
          roles { isPartner }
          followers { totalCount }
        }
        curator {
          id
          login
          displayName
          profileImageURL(width: 70)
        }
        game {
          id
          displayName
          slug
        }
        video { id }
        videoQualities { sourceURL }
        playbackAccessToken(params: {
          platform: "web",
          playerBackend: "mediaplayer",
          playerType: "site"
        }) {
          signature
          value
        }
      }
    }`;

  try {
    let dbClipUrl = getClipUrl(params.clipId as string);
    if (!dbClipUrl || url.searchParams.has("new")) {
      const res = await fetch(`https://gql.twitch.tv/gql`, {
        method: "POST",
        body: JSON.stringify({ query, variables: { slug: params.clipId } }),
        headers: {
          "Content-Type": "application/json",
          "Client-ID": "kimne78kx3ncx6brgo4mv6wki5h1ko",
        },
      });

      if (!res.ok) {
        console.log(res);
        return error(404);
      }

      const json: VideoQualitiesResponse = await res.json();

      if (
        (json.errors &&
          json.errors.find(
            (e) =>
              e.path.includes("sourceURL") ||
              e.path.includes("videoQualities") ||
              e.path.includes("playbackAccessToken") ||
              e.path.includes("signature") ||
              e.path.includes("value"),
          )) ||
        !json?.data?.clip?.videoQualities ||
        !json?.data?.clip?.playbackAccessToken
      )
        return error(404);

      const clip = json.data.clip;
      const qualities = clip.videoQualities;


      const urls: [number, string][] = [];

      for (const q of qualities) {
        const url = new URL(q.sourceURL);
        const quality = parseInt(
          url.pathname
            .split("/")
            .filter((i) => i.trim() !== "index.mp4")
            .slice(-1)
            .filter((i) => i.trim() !== "")[0]
            .trim(),
        );
        if (!Number.isNaN(quality) && q.sourceURL)
          urls.push([quality, q.sourceURL]);
      }

      dbClipUrl = `${urls.find(u => u[0] === 720)?.[1] || (urls.sort((a, b) => b[0] - a[0])?.[1] || urls.sort((a, b) => b[0] - a[0])[0])[1]
        }?sig=${clip.playbackAccessToken.signature}&token=${encodeURIComponent(clip.playbackAccessToken.value)}`;
      saveClipUrl(params.clipId as string, dbClipUrl);
      console.log(`Requesting new URL for clip ${params.clipId}`)
    } else {
      console.log(`Using saved URL for clip ${params.clipId}`)
    }

    return Response.json({ id: params.clipId, url: dbClipUrl });
  } catch (e) {
    console.log(e);
    return error(404);
  }
};
