<script lang="ts">
  import { SITE_URL } from "#lib/config.ts"
  import { LOCALES, htmlLang, type Locale } from "#lib/i18n/index.ts"
  import { absoluteUrl, type PageId } from "#lib/paths.ts"

  interface Props {
    title: string
    description: string
    locale: Locale | null
    pageId?: PageId
  }

  let { title, description, locale, pageId = "home" }: Props = $props()
  const canonical = $derived(absoluteUrl(locale, pageId))
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={canonical} />
  {#each LOCALES as code (code)}
    <link rel="alternate" hreflang={htmlLang(code)} href={absoluteUrl(code, pageId)} />
  {/each}
  <link rel="alternate" hreflang="x-default" href={pageId === "home" ? `${SITE_URL}/` : absoluteUrl("en", pageId)} />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Scarlettrols" />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={canonical} />
  <meta property="og:image" content={`${SITE_URL}/screenshots/control2-mixer.webp`} />
  {#if locale}<meta property="og:locale" content={htmlLang(locale)} />{/if}
  <meta name="twitter:card" content="summary_large_image" />
</svelte:head>
