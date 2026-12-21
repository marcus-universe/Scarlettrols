<script lang="ts">
  import SettingsIcon from "@lucide/svelte/icons/settings";
  import * as Tabs from "$lib/components/ui/tabs";
  import type { ViewId } from "$lib/config";
  import { t } from "$lib/i18n/index.svelte";
  import { help } from "$lib/store.svelte";
  import { ui } from "$lib/ui-state.svelte";
  import { cn } from "$lib/utils";
  import AppMenu from "./AppMenu.svelte";
  import Brand from "./Brand.svelte";
  import SettingsToggle from "./SettingsToggle.svelte";
  import SpeakerSwitch from "./SpeakerSwitch.svelte";
  import SyncStatus from "./SyncStatus.svelte";
  import TalkButton from "./TalkButton.svelte";

  const tab = "h-8 min-w-0 rounded-none border-0 px-4 text-sm not-first:border-s xl:min-w-38";
</script>

<header class="bg-bar flex h-(--topbar-h) items-center gap-3 border-b px-3.5">
  <AppMenu />
  <SyncStatus />
  <SettingsToggle><SettingsIcon /></SettingsToggle>
  <SpeakerSwitch />
  <TalkButton />
  <Tabs.Root bind:value={() => ui.view, (v) => (ui.view = v as ViewId)} class="mx-auto min-w-0">
    <Tabs.List class="bg-secondary h-auto gap-0 overflow-hidden rounded-md border p-0" aria-label={t("topbar.views")}>
      <Tabs.Trigger
        value="inputs"
        class={cn(tab, "data-active:bg-inputs! data-active:text-inputs-foreground!")}
        {...help(t("topbar.inputs.help"))}>{t("view.inputs")}</Tabs.Trigger
      >
      <Tabs.Trigger
        value="routing"
        class={cn(tab, "data-active:bg-routing! data-active:text-routing-foreground!")}
        {...help(t("topbar.routing.help"))}>{t("view.routing")}</Tabs.Trigger
      >
      <Tabs.Trigger
        value="patchbay"
        class={cn(tab, "data-active:bg-pressed! data-active:text-pressed-foreground!")}
        {...help(t("topbar.patchbay.help"))}>{t("view.patchbay")}</Tabs.Trigger
      >
    </Tabs.List>
  </Tabs.Root>
  <Brand class="flex-none" compact />
</header>
