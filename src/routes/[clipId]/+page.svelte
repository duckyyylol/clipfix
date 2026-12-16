<script>
    import { page } from "$app/state";

    let href = $derived(`https://${page.url.hostname}/${page.params.clipId}/metadata`)

</script>
<svelte:head>
    <link rel="discord:component-embed" type="application/json" {href} />
</svelte:head>
