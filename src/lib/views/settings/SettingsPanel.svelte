<script lang="ts">
  import { t } from "$lib/i18n/index.svelte";
  import { device } from "$lib/store.svelte";
  import { cn } from "$lib/utils";
  import AppSettings from "./AppSettings.svelte";
  import DeviceSettings from "./DeviceSettings.svelte";
  import LoopbackSettings from "./LoopbackSettings.svelte";
  import MonitorSettings from "./MonitorSettings.svelte";

  /** Side panel with device, monitoring, loopback and app settings. */
  let { class: className }: { class?: string } = $props();
</script>

<aside class={cn("flex w-(--side-w) flex-none flex-col gap-2.5 overflow-y-auto p-2.5", className)} aria-label={t("settings.label")}>
  <AppSettings />
  {#if device.info?.connected}
    <DeviceSettings />
    <MonitorSettings />
    <LoopbackSettings />
  {/if}
</aside>
