<script lang="ts">
  import PencilIcon from "@lucide/svelte/icons/pencil";
  import { isStereo, nameFor, routeToMix, selectSource } from "$lib/actions.svelte";
  import LevelMeter from "$lib/components/audio/LevelMeter.svelte";
  import MixStrips from "$lib/components/audio/MixStrips.svelte";
  import { Badge } from "$lib/components/ui/badge";
  import { Button } from "$lib/components/ui/button";
  import { Checkbox } from "$lib/components/ui/checkbox";
  import { Label } from "$lib/components/ui/label";
  import * as Popover from "$lib/components/ui/popover";
  import { t } from "$lib/i18n/index.svelte";
  import { outputDefs, outputGroups, routedToMix, type MixPair } from "$lib/model/routing";
  import { device, help } from "$lib/store.svelte";

  /** One fixed stereo mix: where it is routed to, its channel strips, its level. */
  let { mix }: { mix: MixPair } = $props();

  const uid = $props.id();
  const groups = $derived(outputDefs(device.ctls, device.app).flatMap((d) => outputGroups(d, isStereo(d))));
  const routed = $derived(groups.filter((g) => routedToMix(device.ctls, g, mix)));
  const meters = $derived(routed[0]?.meters ?? []);
  const title = (g: (typeof groups)[number]) => nameFor(g.nameKeys, g.label);
</script>

<div class="flex min-h-0 min-w-0 flex-1 flex-col gap-3 p-3.5" data-accent="routing">
  <div class="flex flex-wrap items-center gap-1.5">
    <span class="text-muted-foreground text-[0.6875rem]">{t("c2.routedTo")}</span>
    {#each routed as g (g.key)}
      <Badge variant="secondary">{title(g)}</Badge>
    {:else}
      <span class="text-subtle-foreground text-[0.6875rem]">{t("c2.routedTo.none")}</span>
    {/each}
    <Popover.Root>
      <Popover.Trigger>
        {#snippet child({ props })}
          <Button {...props} variant="ghost" size="icon-sm" aria-label={t("c2.routedTo.edit")} {...help(t("c2.routedTo.help"))}>
            <PencilIcon />
          </Button>
        {/snippet}
      </Popover.Trigger>
      <Popover.Content align="start" class="flex max-h-(--bits-popover-content-available-height) w-64 flex-col gap-2 overflow-y-auto">
        <p class="text-sm font-medium">{t("c2.routedTo.title", { name: mix.label })}</p>
        {#each groups as g (g.key)}
          <div class="flex items-center gap-2">
            <Checkbox
              id="{uid}-{g.key}"
              bind:checked={() => routedToMix(device.ctls, g, mix), (on) => (on ? routeToMix(g, mix) : selectSource(g, { type: "off" }))}
            />
            <Label for="{uid}-{g.key}" class="text-xs font-normal">{title(g)}</Label>
          </div>
        {/each}
      </Popover.Content>
    </Popover.Root>
  </div>

  <div class="flex min-h-0 flex-1 gap-2.5">
    <MixStrips buses={mix.buses} />
    <div class="bg-surface flex w-14 flex-none flex-col items-center gap-2 rounded-md border py-2" role="group" aria-label={mix.label}>
      <div class="flex min-h-0 flex-1 gap-1">
        {#each meters as m (m)}<LevelMeter index={m} />{/each}
      </div>
      <span class="text-[0.6875rem]">{mix.label}</span>
    </div>
  </div>
</div>
