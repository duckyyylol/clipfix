<script lang="ts">
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href="https://files.ducky.wiki/share/public_assets/ducky/icons/Ducky_Transparent_Square.png" />
	<title>Clipfix</title>
</svelte:head>

{@render children()}
