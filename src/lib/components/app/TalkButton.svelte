<script lang="ts">
  import { getBool, getEnum, setBool, setEnum } from "$lib/actions.svelte";
  import { Toggle } from "$lib/components/ui/toggle";
  import { t } from "$lib/i18n/index.svelte";
  import { N } from "$lib/model/routing";
  import { device, help } from "$lib/store.svelte";
  import { cn } from "$lib/utils";

  /** Talkback on/off. */
  let { class: className }: { class?: string } = $props();
  // Gen 3 18i20: enum Disabled/Off/On. Gen 4 18i20 (FCP): enable switch + talk switch.
  const TALK = "Talk Playback Switch";
  const ENABLE = "Talkback Enable Playback Switch";
  const fcp = $derived(!device.ctls.byName(N.talkback) && !!device.ctls.byName(TALK));
  const talkback = $derived(fcp ? (!getBool(ENABLE) ? "Disabled" : getBool(TALK) ? "On" : "Off") : getEnum(N.talkback));
  function set(on: boolean) {
    if (fcp) setBool(TALK, on);
    else setEnum(N.talkback, on ? "On" : "Off");
  }
</script>

{#if talkback !== undefined}
  <Toggle
    variant="primary"
    class={cn("min-w-13", className)}
    bind:pressed={() => talkback === "On", set}
    disabled={talkback === "Disabled"}
    {...help(t("topbar.talk.help"))}>Talk</Toggle
  >
{/if}
