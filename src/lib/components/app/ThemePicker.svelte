<script lang="ts">
  import MoonIcon from "@lucide/svelte/icons/moon";
  import SunIcon from "@lucide/svelte/icons/sun";
  import PaletteIcon from "@lucide/svelte/icons/palette";
  import { RadioGroup as RadioGroupPrimitive } from "bits-ui";
  import { Button } from "$lib/components/ui/button";
  import * as Dialog from "$lib/components/ui/dialog";
  import { THEMES, type ThemeDef } from "$lib/config";
  import { t } from "$lib/i18n/index.svelte";
  import { settings } from "$lib/settings.svelte";
  import { ui } from "$lib/ui-state.svelte";
  import Segmented from "./Segmented.svelte";
  import ThemePreview from "./ThemePreview.svelte";

  /** Theme selection as preview cards in a dialog, grouped by family, filterable by scheme. */
  let filter = $state<"all" | ThemeDef["scheme"]>("all");

  const current = $derived(THEMES.find((x) => x.id === settings.value.theme) ?? THEMES[0]);
  const families = $derived.by(() => {
    const out = new Map<string, ThemeDef[]>();
    for (const th of THEMES) {
      if (filter !== "all" && th.scheme !== filter) continue;
      out.set(th.family, [...(out.get(th.family) ?? []), th]);
    }
    return [...out];
  });
</script>

<Dialog.Root bind:open={ui.themePickerOpen}>
  <Dialog.Trigger>
    {#snippet child({ props })}
      <Button {...props} variant="outline" class="h-auto w-full justify-start gap-2.5 p-1.5 font-normal">
        <ThemePreview theme={current.id} class="w-16 flex-none" />
        <span class="flex min-w-0 flex-col items-start">
          <span class="truncate">{current.name}</span>
          <span class="text-muted-foreground text-[0.6875rem]">{t("app.theme.choose")}</span>
        </span>
        <PaletteIcon data-icon="inline-end" class="ms-auto" />
      </Button>
    {/snippet}
  </Dialog.Trigger>
  <Dialog.Content class="flex max-h-[min(44rem,calc(100dvh-2rem))] flex-col gap-3 sm:max-w-3xl">
    <Dialog.Header>
      <Dialog.Title>{t("app.theme")}</Dialog.Title>
      <Dialog.Description>{t("app.theme.dialog.text")}</Dialog.Description>
    </Dialog.Header>
    <Segmented
      label={t("app.theme.filter")}
      value={filter}
      variant="outline"
      size="sm"
      options={[
        { value: "all", label: t("app.theme.all") },
        { value: "dark", label: t("app.theme.dark") },
        { value: "light", label: t("app.theme.light") },
      ]}
      onchange={(v) => (filter = v)}
    />
    <RadioGroupPrimitive.Root
      class="-mx-1 flex min-h-0 flex-col gap-4 overflow-y-auto px-1 pb-1"
      aria-label={t("app.theme")}
      bind:value={() => settings.value.theme, (v) => settings.set("theme", v)}
    >
      {#each families as [family, list] (family)}
        <section class="flex flex-col gap-1.5" aria-label={family}>
          <h3 class="text-muted-foreground text-[0.6875rem] font-semibold tracking-wider uppercase">{family}</h3>
          <div class="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-2">
            {#each list as th (th.id)}
              <RadioGroupPrimitive.Item
                value={th.id}
                class="hover:bg-accent focus-visible:ring-ring data-[state=checked]:border-primary data-[state=checked]:ring-primary/40 flex flex-col gap-1.5 rounded-lg border p-1.5 text-start outline-none focus-visible:ring-2 data-[state=checked]:ring-2"
              >
                <ThemePreview theme={th.id} />
                <span class="flex items-center gap-1.5 px-0.5 text-xs">
                  <span class="min-w-0 flex-1 truncate">{th.name}</span>
                  {#if th.scheme === "light"}
                    <SunIcon class="text-muted-foreground size-3.5" aria-label={t("app.theme.light")} />
                  {:else}
                    <MoonIcon class="text-muted-foreground size-3.5" aria-label={t("app.theme.dark")} />
                  {/if}
                </span>
              </RadioGroupPrimitive.Item>
            {/each}
          </div>
        </section>
      {/each}
    </RadioGroupPrimitive.Root>
  </Dialog.Content>
</Dialog.Root>
