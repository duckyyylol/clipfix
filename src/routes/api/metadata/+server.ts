import type { RequestHandler } from '@sveltejs/kit';
import { Components, EmbedContainerBuilder } from 'discord-component-builder';

export const GET: RequestHandler = async ({ url }) => {
  const meta = new EmbedContainerBuilder().setAccentColor(0x6f35ad);

  meta.addTextDisplay(`## [Clipfix](${url.toString()})\nTired of horrible Twitch clip embeds on Discord?\n\nClipfix replaces the existing embeds using Components V2.`)

  meta.addSeparator().addOverflowMenuAccessorySection(`Clipfix by [**ducky**](https://ducky.wiki)`, [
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
    )
  ])

  return Response.json(meta.buildLinkPreviewEmbed());
}
