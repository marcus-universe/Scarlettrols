<script lang="ts">
  import { getEnum, setEnum } from "$lib/actions.svelte";
  import { t } from "$lib/i18n/index.svelte";
  import { N } from "$lib/model/routing";
  import { help } from "$lib/store.svelte";
  import Segmented from "./Segmented.svelte";

  /** Main/Alt speaker pair; only usable while Speaker Switching is on. */
  let { class: className, itemClass }: { class?: string; itemClass?: string } = $props();
  const speaker = $derived(getEnum(N.speakerSwitching));
</script>

<div {...help(t("topbar.speakers.help"))}>
  <Segmented
    label="Speaker Switching"
    value={speaker === "Off" ? null : speaker}
    disabled={!speaker || speaker === "Off"}
    options={[
      { value: "Main", label: "Main" },
      { value: "Alt", label: "Alt" },
    ]}
    onchange={(v) => setEnum(N.speakerSwitching, v)}
    class={className}
    {itemClass}
  />
</div>
