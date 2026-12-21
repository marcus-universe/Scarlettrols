<script lang="ts">
  import logo from "../../../../assets/logo-mark.svg?raw";
  import CableIcon from "@lucide/svelte/icons/cable";
  import MicIcon from "@lucide/svelte/icons/mic";
  import RouteIcon from "@lucide/svelte/icons/route";
  import SlidersIcon from "@lucide/svelte/icons/sliders-vertical";
  import AppMenu from "$lib/components/app/AppMenu.svelte";
  import { Button } from "$lib/components/ui/button";
  import type { ViewId } from "$lib/config";
  import { t, type MessageKey } from "$lib/i18n/index.svelte";
  import { help } from "$lib/store.svelte";
  import { ui } from "$lib/ui-state.svelte";
  import { cn } from "$lib/utils";
  import type { Component } from "svelte";

  /** Left navigation rail of the Control 2 view: pages on top, menu (presets) at the bottom. */
  let { class: className }: { class?: string } = $props();

  const pages: { id: ViewId; icon: Component; label: MessageKey; help: MessageKey }[] = [
    { id: "inputs", icon: MicIcon, label: "c2.nav.inputs", help: "topbar.inputs.help" },
    { id: "mixer", icon: SlidersIcon, label: "view.mixer", help: "topbar.mixer.help" },
    { id: "routing", icon: RouteIcon, label: "c2.nav.routing", help: "topbar.routing.help" },
    { id: "patchbay", icon: CableIcon, label: "view.patchbay", help: "topbar.patchbay.help" },
  ];
</script>

<nav class={cn("bg-bar flex w-(--rail-w) flex-none flex-col items-stretch gap-1 border-e p-2", className)} aria-label={t("topbar.views")}>
  <!-- the logo is a trusted build-time asset -->
  <span class="text-brand mx-auto mb-2 size-8 [&>svg]:size-full" aria-hidden="true">{@html logo}</span>
  {#each pages as p (p.id)}
    {const Icon = $derived(p.icon)}
    <Button
      variant="ghost"
      class={cn(
        "text-muted-foreground h-auto flex-col gap-1 px-1 py-2.5 text-[0.6875rem] font-normal",
        ui.view === p.id && "bg-accent text-foreground",
      )}
      aria-current={ui.view === p.id ? "page" : undefined}
      onclick={() => (ui.view = p.id)}
      {...help(t(p.help))}
    >
      <Icon class="size-5" />
      {t(p.label)}
    </Button>
  {/each}
  <div class="mt-auto flex justify-center"><AppMenu /></div>
</nav>
