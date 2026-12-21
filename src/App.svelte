<script lang="ts">
  import { api } from "$lib/api";
  import ConfirmDialog from "$lib/components/app/ConfirmDialog.svelte";
  import { SHORTCUTS, THEMES, VIEW_IDS, type ViewId, type ViewMode } from "$lib/config";
  import { LOCALES, t, type Locale } from "$lib/i18n/index.svelte";
  import { settings, type Settings } from "$lib/settings.svelte";
  import { device } from "$lib/store.svelte";
  import { ui } from "$lib/ui-state.svelte";
  import { startDemoAnimation } from "$lib/demo-animate";
  import ClassicShell from "$lib/views/classic/ClassicShell.svelte";
  import Control2Shell from "$lib/views/control2/Control2Shell.svelte";

  let failed = $state<string | null>(null);
  let booted = $state(false);

  async function boot() {
    // command-line overrides (screenshots, testing) win over saved settings
    const start = await api.startOptions().catch(() => null);
    const overrides: Partial<Settings> = {};
    if (start?.theme && THEMES.some((x) => x.id === start.theme)) overrides.theme = start.theme;
    if (start?.language && LOCALES.some((l) => l.code === start.language)) overrides.language = start.language as Locale;
    if (start?.viewMode === "classic" || start?.viewMode === "control2") overrides.viewMode = start.viewMode as ViewMode;
    await settings.init(overrides);
    if (start?.view && VIEW_IDS.includes(start.view as ViewId)) ui.view = start.view as ViewId;
    if (start?.panel) ui.settingsOpen = true;
    if (start?.themes) ui.themePickerOpen = true;
    if (start?.output) ui.startOutput = start.output;
    if (start?.mix) ui.startMix = start.mix;
    if (start?.animate) startDemoAnimation();
    booted = true;
    await device.init();
  }
  boot().catch((e) => (failed = String(e)));

  // the tray menu lives in the backend; keep its texts in the UI language
  $effect(() => {
    if (booted) api.setTrayLabels(t("tray.toggle"), t("tray.quit")).catch(() => {});
  });

  function onkeydown(e: KeyboardEvent) {
    if (!e.ctrlKey || e.altKey || e.metaKey) return;
    const target = SHORTCUTS[e.key];
    if (!target) return;
    if (target === "settings") ui.settingsOpen = !ui.settingsOpen;
    else ui.view = target;
    e.preventDefault();
  }

  const fallback = $derived(
    failed ? failedView : !device.ready ? loadingView : !device.info?.connected ? missingView : !device.supported ? unsupportedView : null,
  );
</script>

<svelte:window {onkeydown} />

{#snippet message(title: string, text: string)}
  <div class="grid h-full flex-1 place-content-center justify-items-center gap-1.5">
    {#if title}<h1 class="text-lg">{title}</h1>{/if}
    <p class="text-muted-foreground">{text}</p>
  </div>
{/snippet}
{#snippet failedView()}{@render message(t("boot.failed"), failed ?? "")}{/snippet}
{#snippet loadingView()}{@render message("", t("boot.loading"))}{/snippet}
{#snippet missingView()}{@render message(t("boot.missing", { device: t("device.generic") }), t("boot.missing.text"))}{/snippet}
{#snippet unsupportedView()}{@render message(t("boot.unsupported", { device: device.model || t("device.generic") }), t("boot.unsupported.text"))}{/snippet}

{#if booted}
  {#if settings.value.viewMode === "control2"}
    <Control2Shell {fallback} />
  {:else}
    <ClassicShell {fallback} />
  {/if}
{/if}
<ConfirmDialog />
