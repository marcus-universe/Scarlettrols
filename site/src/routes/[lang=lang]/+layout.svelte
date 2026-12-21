<script lang="ts">
  import { page } from "$app/state"
  import Lightbox from "#lib/components/Lightbox.svelte"
  import SiteFooter from "#lib/components/SiteFooter.svelte"
  import SiteHeader from "#lib/components/SiteHeader.svelte"
  import { createLightbox } from "#lib/lightbox.ts"
  import type { PageId } from "#lib/paths.ts"

  let { children } = $props()

  const lightbox = createLightbox()
  const pageId = $derived<PageId>(
    page.route.id?.endsWith("/docs") ? "docs" : page.route.id?.endsWith("/download") ? "download" : "home",
  )
</script>

<SiteHeader {pageId} />
<main id="content" tabindex="-1">
  {@render children()}
</main>
<SiteFooter />
<Lightbox controller={lightbox} />

<style>
  main:focus {
    outline: none;
  }
</style>
