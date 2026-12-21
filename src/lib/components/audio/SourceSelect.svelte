<script lang="ts">
  import { Button } from "$lib/components/ui/button";
  import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
  import { t } from "$lib/i18n/index.svelte";
  import {
    groupSourceLabel,
    pairLabel,
    sameSrc,
    srcLabel,
    type Choice,
    type GroupSource,
    type Layout,
    type Src,
  } from "$lib/model/routing";
  import { help } from "$lib/store.svelte";
  import { cn } from "$lib/utils";

  /** Source of an output (pair): DAW playback, hardware input, custom mix or off. */
  let {
    channels,
    source,
    layout,
    canMix,
    onselect,
    class: className,
  }: {
    channels: 1 | 2;
    source: GroupSource;
    layout: Layout;
    /** a free bus (pair) exists or the output already has a mix */
    canMix: boolean;
    onselect: (c: Choice) => void;
    class?: string;
  } = $props();

  type Option = { id: string; label: string; srcs: Src[] };

  function options(cat: Src["cat"], count: number): Option[] {
    const out: Option[] = [];
    if (channels === 2) {
      for (let n = 1; n < count; n += 2) {
        const a = { cat, n };
        const b = { cat, n: n + 1 };
        out.push({ id: `${cat}:${n}`, label: pairLabel(a, b), srcs: [a, b] });
      }
    } else {
      for (let n = 1; n <= count; n++) out.push({ id: `${cat}:${n}`, label: srcLabel({ cat, n }), srcs: [{ cat, n }] });
    }
    return out;
  }

  const daw = $derived(options("pcm", layout.sources.pcm));
  const tb = $derived(layout.talkbackInput);
  const talkback = $derived<Option[]>(
    tb === null
      ? []
      : [
          {
            id: "talkback",
            label: srcLabel({ cat: "analogue", n: tb }),
            srcs: Array.from({ length: channels }, (): Src => ({ cat: "analogue", n: tb })),
          },
        ],
  );
  const hwGroups = $derived(
    [
      options("analogue", tb === null ? layout.sources.analogue : tb - 1),
      talkback,
      options("dsp", layout.sources.dsp),
      options("spdif", layout.sources.spdif),
      options("adat", layout.sources.adat),
    ].filter((g) => g.length),
  );
  const all = $derived([...daw, ...hwGroups.flat()]);

  const current = $derived.by(() => {
    if (source.type !== "direct") return source.type;
    const srcs = source.srcs;
    return all.find((o) => o.srcs.length === srcs.length && o.srcs.every((s, i) => sameSrc(s, srcs[i])))?.id ?? "";
  });

  function pick(id: string) {
    if (id === "mix" || id === "off") return onselect({ type: id });
    const o = all.find((x) => x.id === id);
    if (o) onselect({ type: "direct", srcs: o.srcs });
  }
</script>

<DropdownMenu.Root>
  <DropdownMenu.Trigger>
    {#snippet child({ props })}
      <Button
        {...props}
        variant={source.type === "mix" ? "default" : "secondary"}
        class={cn("w-full truncate", className)}
        {...help(t("source.help"))}
      >
        {source.type === "mix" ? t("source.customMix") : groupSourceLabel(source)}
      </Button>
    {/snippet}
  </DropdownMenu.Trigger>
  <DropdownMenu.Content class="min-w-48">
    <DropdownMenu.RadioGroup bind:value={() => current, pick}>
      <DropdownMenu.Sub>
        <DropdownMenu.SubTrigger>{t("source.playback")}</DropdownMenu.SubTrigger>
        <DropdownMenu.SubContent class="max-h-(--bits-dropdown-menu-content-available-height) overflow-y-auto">
          <DropdownMenu.RadioGroup bind:value={() => current, pick}>
            {#each daw as o (o.id)}
              <DropdownMenu.RadioItem value={o.id}>{o.label}</DropdownMenu.RadioItem>
            {/each}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.SubContent>
      </DropdownMenu.Sub>
      <DropdownMenu.Sub>
        <DropdownMenu.SubTrigger>{t("source.hardware")}</DropdownMenu.SubTrigger>
        <DropdownMenu.SubContent class="max-h-(--bits-dropdown-menu-content-available-height) overflow-y-auto">
          <DropdownMenu.RadioGroup bind:value={() => current, pick}>
            {#each hwGroups as group, gi (gi)}
              {#if gi > 0}<DropdownMenu.Separator />{/if}
              {#each group as o (o.id)}
                <DropdownMenu.RadioItem value={o.id}>{o.label}</DropdownMenu.RadioItem>
              {/each}
            {/each}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.SubContent>
      </DropdownMenu.Sub>
      <DropdownMenu.RadioItem value="mix" disabled={!canMix}>
        {t("source.customMix")}
        {#if !canMix}<DropdownMenu.Shortcut>{t("source.noFreeMix")}</DropdownMenu.Shortcut>{/if}
      </DropdownMenu.RadioItem>
      <DropdownMenu.Separator />
      <DropdownMenu.RadioItem value="off">{t("source.off")}</DropdownMenu.RadioItem>
    </DropdownMenu.RadioGroup>
  </DropdownMenu.Content>
</DropdownMenu.Root>
