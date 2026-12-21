<script lang="ts">
  import { Button } from "$lib/components/ui/button";
  import { t } from "$lib/i18n/index.svelte";
  import { device } from "$lib/store.svelte";
  import { cn } from "$lib/utils";

  const connection = $derived.by(() => {
    const info = device.info;
    if (!info) return "";
    if (!info.connected) return t("status.disconnected");
    const where = info.mode === "demo" ? t("status.demoData") : `hw:${info.cardIndex}`;
    return t("status.connected", { where, n: device.controls.length });
  });
</script>

<footer class="bg-statusbar flex h-(--statusbar-h) items-center gap-2.5 border-t px-3 text-[0.6875rem]" aria-live="polite">
  {#if device.error}
    <span class="text-destructive truncate" role="alert">{device.error}</span>
    <Button variant="ghost" size="xs" onclick={() => (device.error = null)}>{t("common.ok")}</Button>
  {:else}
    <span class="text-muted-foreground truncate">{device.help}</span>
  {/if}
  <span class="flex-1"></span>
  <span class={cn("text-subtle-foreground whitespace-nowrap", device.info && !device.info.connected && "text-inputs")}>{connection}</span>
</footer>
