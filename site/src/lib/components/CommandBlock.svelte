<script lang="ts">
  import { Button } from "@ui-sdk/svelte/button"
  import { useI18n } from "#lib/i18n/use.svelte.ts"

  interface Props {
    code: string
    name: string
    label?: string
  }

  let { code, name, label }: Props = $props()
  const i18n = useI18n()

  let status = $state<"idle" | "done" | "failed">("idle")
  let message = $state("")
  let timer: ReturnType<typeof setTimeout> | undefined

  // VoiceOver skips a status message identical to the last one, so a repeat gets a no-break space.
  let lastMessage = ""

  async function copy() {
    clearTimeout(timer)
    let ok = true
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      ok = false
    }
    status = ok ? "done" : "failed"
    let next = ok ? i18n.m["copy.done"] : i18n.m["copy.failed"]
    if (next === lastMessage) next += " "
    lastMessage = next
    message = ""
    requestAnimationFrame(() => (message = next))
    timer = setTimeout(() => {
      status = "idle"
      message = ""
    }, 2000)
  }
</script>

<figure class="command">
  {#if label}<figcaption>{label}</figcaption>{/if}
  <div class="frame">
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" aria-label={name}><code>{#each code.split("\n") as line}<span
            class="line"><span class="prompt" aria-hidden="true">$</span>{line}</span
          >{/each}</code></pre>
    <span class="copy">
      <Button
        class="copy-button"
        data-state={status}
        aria-label={i18n.t("copy.label", { what: name })}
        onclick={copy}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" class="icon-copy"
          ><rect x="8.5" y="8.5" width="11" height="11" rx="2" /><path
            d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"
          /></svg
        >
        <svg viewBox="0 0 24 24" aria-hidden="true" class="icon-done"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
        <svg viewBox="0 0 24 24" aria-hidden="true" class="icon-failed"><path d="M6 6l12 12M18 6 6 18" /></svg>
      </Button>
      <span class="tip" role="status" data-state={status}>{message}</span>
    </span>
  </div>
</figure>

<style>
  .command {
    margin: 0;
    min-inline-size: 0;
  }

  figcaption {
    font-size: 0.95rem;
    color: var(--color-ink-300);
    margin-block-end: 0.4rem;
  }

  .frame {
    display: flex;
    align-items: start;
    gap: 0.5rem;
    padding: 0.85rem 0.6rem 0.85rem 1rem;
    border-radius: 0.75rem;
    background: var(--color-ink-950);
    border: 1px solid var(--color-ink-600);
  }

  pre {
    flex: 1;
    margin: 0;
    min-inline-size: 0;
    overflow-x: auto;
    font-size: 0.9rem;
    line-height: 1.7;
    color: var(--color-ink-50);
    padding-block: 0.15rem;
  }

  .line {
    display: block;
    white-space: pre;
  }

  .prompt {
    color: var(--color-brand-text);
    margin-inline-end: 0.75ch;
    user-select: none;
  }

  .copy {
    position: relative;
    flex: none;
  }

  .copy :global([data-slot="button"]) {
    display: grid;
    place-items: center;
    min-inline-size: 2.25rem;
    min-block-size: 2.25rem;
    border-radius: 0.5rem;
    border: 1px solid var(--color-ink-500);
    background: var(--color-ink-800);
    color: var(--color-ink-100);
    cursor: pointer;
    transition:
      background-color 0.15s,
      border-color 0.15s;
  }

  .copy :global([data-slot="button"]:hover) {
    background: var(--color-ink-700);
    border-color: var(--color-ink-300);
  }

  .copy :global([data-slot="button"][data-state="done"]) {
    border-color: var(--color-signal);
    color: var(--color-signal);
  }

  .copy :global([data-slot="button"][data-state="failed"]) {
    border-color: var(--color-brand-text);
    color: var(--color-brand-text);
  }

  svg {
    grid-area: 1 / 1;
    inline-size: 1.1rem;
    block-size: 1.1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .icon-done,
  .icon-failed {
    opacity: 0;
  }

  .copy :global([data-state="done"] .icon-done),
  .copy :global([data-state="failed"] .icon-failed) {
    opacity: 1;
  }

  .copy :global([data-state="done"] .icon-copy),
  .copy :global([data-state="failed"] .icon-copy) {
    opacity: 0;
  }

  .tip {
    position: absolute;
    inset-block-end: calc(100% + 0.4rem);
    inset-inline-end: 0;
    padding: 0.2rem 0.55rem;
    border-radius: 0.4rem;
    background: var(--color-ink-50);
    color: var(--color-ink-900);
    font-size: 0.8rem;
    font-weight: 600;
    white-space: nowrap;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.15s;
  }

  .tip[data-state="done"],
  .tip[data-state="failed"] {
    opacity: 1;
  }

  @media (prefers-reduced-motion: no-preference) {
    .tip {
      transition:
        opacity 0.15s,
        translate 0.2s;
      translate: 0 0.25rem;
    }
    .tip[data-state="done"],
    .tip[data-state="failed"] {
      translate: 0 0;
    }
  }
</style>
