<script lang="ts">
    import type { Clip } from "#lib/util/twitch.ts";
    import { page } from "$app/state";

    let href = $derived(`https://${page.url.hostname}/clip/${page.params.clipId}/metadata`)

    const {data}: {data: {clip: Clip | null;}} = $props();

    let clip = $derived(data.clip);

</script>
<svelte:head>
    <link rel="discord:component-embed" type="application/json" {href} />
    {#if clip}
        <meta property="og:title" content="{clip.title}" />
        <meta property="og:description" content="Clipped by {clip.creator_name} | {clip.broadcaster_name}" />
        <meta property="og:image" content="{clip.thumbnail_url}" />
        <meta property="og:url" content="{clip.url}" />
        <meta property="og:type" content="article" />
        <meta name="twitter:card" content="summary_large_image" />
    {/if}
</svelte:head>
