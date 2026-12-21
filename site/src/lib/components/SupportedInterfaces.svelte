<script lang="ts">
  import {
    ALSA_SCARLETT_GUI_URL,
    FCP_SUPPORT_URL,
    INTERFACE_FAMILIES,
    ISSUES_URL,
    TESTED_DEVICE,
    type InterfaceFamily,
    type SupportTier,
  } from "#lib/config.ts"
  import { useI18n } from "#lib/i18n/use.svelte.ts"
  import Rich from "./Rich.svelte"

  interface Props {
    idPrefix: string
  }

  let { idPrefix }: Props = $props()
  const i18n = useI18n()
  const m = $derived(i18n.m)

  const full = INTERFACE_FAMILIES.filter((family) => family.tier === "full")
  const basic = INTERFACE_FAMILIES.filter((family) => family.tier === "basic")
</script>

{#snippet tierTable(tier: SupportTier, families: readonly InterfaceFamily[])}
  <section class="tier" data-tier={tier} aria-labelledby="{idPrefix}-{tier}">
    <h3 id="{idPrefix}-{tier}">
      <span class="tier-dot" aria-hidden="true"></span>{m[`supported.${tier}.title`]}
    </h3>
    <p class="tier-text">{m[`supported.${tier}.text`]}</p>
    <table aria-labelledby="{idPrefix}-{tier}">
      <thead>
        <tr>
          <th scope="col">{m["supported.col.series"]}</th>
          <th scope="col">{m["supported.col.models"]}</th>
          <th scope="col">{m["supported.col.requires"]}</th>
        </tr>
      </thead>
      <tbody>
        {#each families as family (family.id)}
          <tr>
            <th scope="row">{family.series}</th>
            <td data-label={m["supported.col.models"]}>
              <ul class="models">
                {#each family.models as model (model)}<li>{model}</li>{/each}
              </ul>
              {#if family.noDsp}<span class="note">{m["supported.noDsp"]}</span>{/if}
            </td>
            <td data-label={m["supported.col.requires"]}>
              {i18n.t("supported.kernel", { version: family.kernel })}
              {#if family.fcp}
                <span class="note">
                  <Rich text={m["supported.fcp"]} values={{ link: { href: FCP_SUPPORT_URL, label: "fcp-support" } }} />
                </span>
              {/if}
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </section>
{/snippet}

<div class="supported">
  {@render tierTable("full", full)}

  <div class="side">
    {@render tierTable("basic", basic)}

    <section class="tier unsupported" aria-labelledby="{idPrefix}-none">
      <h3 id="{idPrefix}-none"><span class="tier-dot" aria-hidden="true"></span>{m["supported.none.title"]}</h3>
      <ul>
        <li>
          <Rich text={m["supported.none.gen1"]} values={{ link: { href: ALSA_SCARLETT_GUI_URL, label: "alsa-scarlett-gui" } }} />
        </li>
        <li>{m["supported.none.classCompliant"]}</li>
      </ul>
    </section>

    <p class="tested" role="note">
      <Rich
        text={m["supported.tested"]}
        values={{ device: TESTED_DEVICE, link: { href: ISSUES_URL, label: m["supported.report"] } }}
      />
    </p>
  </div>
</div>

<style>
  .supported {
    display: grid;
    gap: 1.25rem;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 30rem), 1fr));
    align-items: start;
  }

  .side {
    display: grid;
    gap: 1.25rem;
  }

  .tier {
    container-type: inline-size;
    padding: clamp(1.1rem, 0.9rem + 1vw, 1.5rem);
    border-radius: var(--radius);
    border: 1px solid var(--line);
    background: linear-gradient(180deg, var(--color-ink-800), var(--color-ink-850));
  }

  h3 {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    margin: 0 0 0.35rem;
    font-size: 1.15rem;
  }

  .tier-dot {
    flex: none;
    inline-size: 0.65rem;
    block-size: 0.65rem;
    border-radius: 50%;
    background: var(--color-signal);
    box-shadow: 0 0 0.6rem color-mix(in oklab, var(--color-signal) 60%, transparent);
  }

  [data-tier="basic"] .tier-dot {
    background: var(--color-amber);
    box-shadow: 0 0 0.6rem color-mix(in oklab, var(--color-amber) 60%, transparent);
  }

  .unsupported .tier-dot {
    background: var(--color-ink-500);
    box-shadow: none;
  }

  .tier-text {
    margin: 0 0 1rem;
    color: var(--color-ink-300);
    font-size: 0.95rem;
  }

  table {
    inline-size: 100%;
    border-collapse: collapse;
    font-size: 0.95rem;
  }

  th,
  td {
    text-align: start;
    vertical-align: top;
    padding: 0.6rem 0.75rem 0.6rem 0;
    border-block-start: 1px solid var(--line);
  }

  thead th {
    border-block-start: 0;
    padding-block-start: 0;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--color-ink-400);
  }

  tbody th {
    color: #fff;
    font-weight: 650;
    white-space: nowrap;
  }

  td {
    color: var(--color-ink-300);
  }

  td:last-child {
    white-space: nowrap;
    padding-inline-end: 0;
  }

  .models {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
  }

  .models li {
    padding: 0.05rem 0.5rem;
    border-radius: 0.4rem;
    border: 1px solid var(--color-ink-600);
    background: var(--color-ink-900);
    color: var(--color-ink-100);
    font-family: var(--font-mono);
    font-size: 0.85rem;
  }

  .note {
    display: block;
    margin-block-start: 0.3rem;
    font-size: 0.85rem;
    color: var(--color-ink-400);
    white-space: normal;
  }

  .note :global(a),
  .tested :global(a),
  .unsupported :global(a) {
    color: #fff;
    text-decoration-color: var(--color-brand-text);
    text-underline-offset: 0.2em;
  }

  @container (width < 26rem) {
    thead {
      display: none;
    }

    table,
    tbody,
    tr,
    th,
    td {
      display: block;
    }

    tr {
      padding-block: 0.6rem;
      border-block-start: 1px solid var(--line);
    }

    tbody th,
    td {
      border: 0;
      padding: 0.15rem 0;
    }

    td::before {
      content: attr(data-label);
      display: block;
      font-family: var(--font-mono);
      font-size: 0.7rem;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--color-ink-400);
    }
  }

  .unsupported ul {
    margin: 0.75rem 0 0;
    padding-inline-start: 1.1rem;
    display: grid;
    gap: 0.5rem;
    color: var(--color-ink-300);
  }

  .unsupported li::marker {
    color: var(--color-ink-500);
  }

  .tested {
    margin: 0;
    align-self: stretch;
    padding: 1rem 1.15rem;
    border-radius: var(--radius);
    border: 1px solid var(--color-ink-600);
    border-inline-start: 3px solid var(--color-amber);
    background: var(--color-ink-850);
    color: var(--color-ink-300);
    font-size: 0.95rem;
  }
</style>
