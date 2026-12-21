<script lang="ts">
  import { getEnum } from "$lib/actions.svelte";
  import { t } from "$lib/i18n/index.svelte";
  import { N } from "$lib/model/routing";
  import { help } from "$lib/store.svelte";
  import { cn } from "$lib/utils";

  /** Clock lock LED. */
  let { class: className }: { class?: string } = $props();
  const sync = $derived(getEnum(N.sync));
  const locked = $derived(sync === "Locked");
</script>

<div class={cn("text-muted-foreground flex items-center gap-1.5 text-sm", locked && "text-foreground", className)} {...help(t("topbar.sync.help"))}>
  <span
    class={cn("border-subtle-foreground size-3 rounded-full border-2", locked && "bg-meter-ok border-pressed shadow-[0_0_8px_var(--meter-ok)]")}
    aria-hidden="true"
  ></span>
  <span>Sync</span>
  <span class="sr-only">{sync}</span>
</div>
