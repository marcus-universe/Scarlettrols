<script lang="ts">
  import { getEnum, setEnum } from "$lib/actions.svelte";
  import { Toggle } from "$lib/components/ui/toggle";
  import { t } from "$lib/i18n/index.svelte";
  import { N } from "$lib/model/routing";
  import { help } from "$lib/store.svelte";
  import { cn } from "$lib/utils";

  /** Talkback on/off. */
  let { class: className }: { class?: string } = $props();
  const talkback = $derived(getEnum(N.talkback));
</script>

<Toggle
  variant="primary"
  class={cn("min-w-13", className)}
  bind:pressed={() => talkback === "On", (on) => setEnum(N.talkback, on ? "On" : "Off")}
  disabled={!talkback || talkback === "Disabled"}
  {...help(t("topbar.talk.help"))}>Talk</Toggle
>
