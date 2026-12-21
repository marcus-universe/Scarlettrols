<script lang="ts">
  import { asset } from "$app/paths"
  import Seo from "#lib/components/Seo.svelte"
  import Wordmark from "#lib/components/Wordmark.svelte"
  import { DEFAULT_LOCALE, LOCALES, LOCALE_NAMES, MESSAGES, htmlLang } from "#lib/i18n/index.ts"
  import { localeHref } from "#lib/paths.ts"

  const m = MESSAGES[DEFAULT_LOCALE]

  // Runs before hydration so visitors land on their language without a visible flash.
  const redirect = `<script>(function(){var s=${JSON.stringify(LOCALES)};var p=navigator.languages||[navigator.language||"en"];for(var i=0;i<p.length;i++){var t=String(p[i]).toLowerCase(),b=t.split("-")[0];var hit=s.indexOf(t)>-1?t:(s.indexOf(b)>-1?b:null);if(hit){location.replace(hit+"/");return}}location.replace("${DEFAULT_LOCALE}/")})()<\/script>`
</script>

<Seo title={m["root.meta.title"]} description={m["root.meta.description"]} locale={null} />

<svelte:head>
  {@html redirect}
</svelte:head>

<main class="chooser">
  <img src={asset("logo.svg")} alt="" width="96" height="96" fetchpriority="high" />
  <h1><Wordmark /></h1>
  <p class="status" role="status">{m["root.redirecting"]}</p>
  <h2>{m["root.title"]}</h2>
  <ul>
    {#each LOCALES as locale (locale)}
      <li>
        <a href={localeHref(locale, "home")} hreflang={htmlLang(locale)} lang={htmlLang(locale)}
          >{LOCALE_NAMES[locale]}</a
        >
      </li>
    {/each}
  </ul>
</main>

<style>
  .chooser {
    min-block-size: 100dvh;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 0.5rem;
    padding: 2rem;
    text-align: center;
    background: radial-gradient(60rem 30rem at 50% 0%, rgb(227 27 35 / 0.18), transparent 70%);
  }

  h1 {
    font-size: clamp(2.2rem, 1.6rem + 3vw, 3.5rem);
    margin: 0.5rem 0 0;
  }

  h2 {
    font-size: 1.1rem;
    color: var(--color-ink-300);
    margin-block: 1.5rem 0.5rem;
  }

  .status {
    color: var(--color-ink-400);
    margin: 0;
  }

  ul {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem;
    max-inline-size: 36rem;
  }

  a {
    display: block;
    padding: 0.55rem 1rem;
    border-radius: 999px;
    border: 1px solid var(--color-ink-500);
    text-decoration: none;
    font-weight: 600;
  }

  a:hover {
    border-color: var(--color-brand);
    color: #fff;
  }
</style>
