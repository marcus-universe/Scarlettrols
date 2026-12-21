<script lang="ts">
  import { getBool, getEnum, setBool, setEnum } from "$lib/actions.svelte";
  import { t } from "$lib/i18n/index.svelte";
  import { N } from "$lib/model/routing";
  import { device, help } from "$lib/store.svelte";
  import Segmented from "./Segmented.svelte";

  /** Main/Alt speaker pair; only usable while Speaker Switching is on. */
  let { class: className, itemClass }: { class?: string; itemClass?: string } = $props();
  // Gen 3: one enum Off/Main/Alt. 4th Gen 16i16/18i16/18i20 (FCP): monitor groups,
  // "Speaker Switching Alt" picks Alt (18i16 also has an on/off switch).
  const ALT = "Speaker Switching Alt Playback Switch";
  const ON = "Speaker Switching Playback Switch";
  const fcp = $derived(!device.ctls.byName(N.speakerSwitching) && !!device.ctls.byName(ALT));
  const speaker = $derived(
    fcp ? (device.ctls.byName(ON) && !getBool(ON) ? "Off" : getBool(ALT) ? "Alt" : "Main") : getEnum(N.speakerSwitching),
  );
  function set(v: string) {
    if (fcp) setBool(ALT, v === "Alt");
    else setEnum(N.speakerSwitching, v);
  }
</script>

{#if speaker !== undefined}
<div {...help(t("topbar.speakers.help"))}>
  <Segmented
    label="Speaker Switching"
    value={speaker === "Off" ? null : speaker}
    disabled={!speaker || speaker === "Off"}
    options={[
      { value: "Main", label: "Main" },
      { value: "Alt", label: "Alt" },
    ]}
    onchange={set}
    class={className}
    {itemClass}
  />
</div>
{/if}
