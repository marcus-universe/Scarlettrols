<script lang="ts">
  import logo from "../../../../assets/logo-mark.svg?raw";
  import { Badge } from "$lib/components/ui/badge";
  import { APP_NAME_PARTS } from "$lib/config";
  import { t } from "$lib/i18n/index.svelte";
  import { device } from "$lib/store.svelte";
  import { cn } from "$lib/utils";

  /** `compact`: drop the word mark on narrow windows */
  let { class: className, compact = false }: { class?: string; compact?: boolean } = $props();
</script>

<div class={cn("flex items-center gap-2.5", className)}>
  {#if device.mode === "demo"}
    <Badge class="bg-info text-info-foreground">{t("mode.demo")}</Badge>
  {:else if device.mode === "read-only"}
    <Badge class="bg-inputs text-inputs-foreground">{t("mode.readOnly")}</Badge>
  {/if}
  <!-- the logo is a trusted build-time asset -->
  <span class="text-brand size-6 flex-none [&>svg]:size-full" aria-hidden="true">{@html logo}</span>
  <span class={cn("text-lg font-semibold tracking-tight", compact && "max-lg:hidden")}><span class="text-brand">{APP_NAME_PARTS[0]}</span>{APP_NAME_PARTS[1]}</span>
</div>
