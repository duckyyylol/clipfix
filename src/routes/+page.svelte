<script lang="ts">
    import { page } from "$app/state";
    import { onMount } from "svelte";
    import { EXAMPLE_CLIP_ID } from "$app/env/public";

    let container: HTMLDivElement;

    function onresize() {
        container.style.top = `calc((100vh / 2) - ${(container.getBoundingClientRect().height || 0) / 2}px)`;
    }

    let loading = $state(true);

    onMount(() => {
        onresize();

        setTimeout(() => {
            loading = false;
        }, 5e2);
    });

    let copyText = $state("Copy Example URL");
    let copyButtonColor = $state("var(--accent)");
</script>

<svelte:head>
    <link
        rel="discord:component-embed"
        type="application/json"
        href="https://{page.url.hostname}/api/metadata"
    />
</svelte:head>

<div
    bind:this={container}
    style:opacity={loading ? 0 : 1}
    class="container"
    {onresize}
>
    <div class="row start" style:gap="0.2em">
        <h1 class="font-bold">Clipfix</h1>
    </div>
    <p class="font-light">
        Tired of horrible Twitch clip embeds on Discord? Clipfix replaces the
        existing embeds using Components V2.
    </p>
    <div class="row center">
        <button
            style:box-shadow="0px 0px 10px 1px {copyButtonColor}"
            style:background-color={copyButtonColor}
            onclick={() => {
                try {
                    window.navigator.clipboard.writeText(`https://${page.url.hostname}/${EXAMPLE_CLIP_ID}`)
                  copyButtonColor = "var(--success)";
                  copyText = "Copied!";
                } catch (e) {
                    copyButtonColor = "var(--error)";
                    copyText = "Failed to Copy :(";
                }

                setTimeout(() => {
                    copyButtonColor = "var(--accent)";
                    copyText = "Copy Example URL";
                }, 3e3);
            }}
        >
            <h5 class="font-bold">{copyText}</h5>
        </button>
    </div>

    <div class="row center">
        <h5 class="font-normal">
            <a href="https://ducky.wiki/travel/github" target="_blank">
                by ducky
            </a>
        </h5>
        <h5 class="font-light">&bullet;</h5>
        <h5 class="font-normal">
            <a href="https://github.com/duckyyylol/clipfix" target="_blank">
                Source Code
            </a>
        </h5>
    </div>
</div>

<style>
    @import url("https://fonts.googleapis.com/css2?family=Kode+Mono:wght@400..700&display=swap");

    :root {
        --background-color: #030303;
        --background-faded: #03030348;
        --accent: #6f35ad;
        --error: #ad4935;
        --success: #35ad3d;
        --text: #fff;
    }

    ::selection {
        background-color: var(--accent);
        color: var(--text);
        text-shadow: 3px 3px 3px var(--background-faded);
    }

    :global(body) {
        color: var(--text);
        font-family: "Kode Mono";
        background-color: var(--background-color);
        margin: 0;
        padding: 0;
        box-sizing: border-box;
        overflow-x: hidden;
    }

    .row {
        display: flex;
        flex-direction: row;
        gap: 1em;

        &.center {
            align-items: center;
            justify-content: center;
        }

        &.start {
            align-items: flex-start;
            justify-content: center;
        }
    }

    a {
        transition: all 0.3s;
        color: inherit;
        font-size: inherit;
        font-weight: inherit;
        font-style: inherit;
        text-decoration: none;

        &:hover {
            color: var(--accent);
        }
    }

    h1,
    /*h2,
    h3,
    h4,*/
    h5,
    p {
        margin: 0;
        letter-spacing: 0.1em;
    }

    h1 {
        font-size: 2.66em;
    }

    /*h2 {
        font-size: 2em;
    }

    h3 {
        font-size: 1.66em;
    }

    h4 {
        font-size: 1.33em;
    }*/

    h5 {
        font-size: 1em;
    }

    p {
        font-size: 1.33em;
    }

    .font-bold {
        font-weight: 700;
    }

    /*.font-semibold {
        font-weight: 600;
    }*/

    .font-normal {
        font-weight: 500;
    }

    .font-light {
        font-weight: 400;
    }

    .container {
        transition: all 0.5s;
        position: relative;
        width: 90%;
        margin-right: auto;
        margin-left: auto;
        /*top: calc((100vh / 3) - inherit);*/
        bottom: auto;
        margin-top: auto;
        margin-bottom: auto;
        display: flex;
        padding: 1em;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2em;
        text-align: center;
    }

    button {
        transition: all 0.3s;
        font: inherit;
        font-weight: inherit;
        outline: none;
        user-select: none;
        border: none;
        padding: 0.66em 1.33em;
        background-color: var(--accent);
        color: var(--text);
        box-shadow: 0px 0px 10px 1px var(--accent);

        &:hover {
            cursor: pointer;
            filter: brightness(1.2);
            box-shadow: 0px 5px 13px 0px var(--accent);
        }

        &:active {
            transform: scale(0.8);
        }
    }
</style>
