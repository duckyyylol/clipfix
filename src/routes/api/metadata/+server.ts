import DiscordMetaProvider from '#lib/util/DiscordMetaProvider.ts'

export const GET = async ({ url }) => {
  const meta = new DiscordMetaProvider(url).setAccentColor(0x6f35ad);

  meta.addTextDisplay(`## [Clipfix](${url.toString()})\nTired of horrible Twitch clip embeds on Discord?\n\nClipfix replaces the existing embeds using Components V2.`)

  meta.addSeparator().addLinkButtonAccessorySection(`Clipfix by [**ducky**](https://ducky.wiki)`, "Source Code", new URL("https://github.com/duckyyylol/clipfix"))

  console.log(meta.build().component.components)

  return Response.json(meta.build());
}
