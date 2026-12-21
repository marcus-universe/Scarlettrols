<script lang="ts">
  import { Toggle } from "$lib/components/ui/toggle";
  import { t } from "$lib/i18n/index.svelte";
  import { help } from "$lib/store.svelte";
  import { ui } from "$lib/ui-state.svelte";
  import { cn } from "$lib/utils";
  import type { Snippet } from "svelte";

  /** Opens/closes the settings panel; the icon is passed in by the shell. */
  let { children, class: className }: { children: Snippet; class?: string } = $props();
</script>

<Toggle
  variant="solid"
  class={cn("w-10", className)}
  bind:pressed={() => ui.settingsOpen, (on) => (ui.settingsOpen = on)}
  aria-label={t("topbar.settings")}
  {...help(t("topbar.settings.help"))}
>
  {@render children()}
</Toggle>
