<script lang="ts">
  import MenuIcon from "@lucide/svelte/icons/menu";
  import { confirm, importFocusriteNames } from "$lib/actions.svelte";
  import { api } from "$lib/api";
  import { Button } from "$lib/components/ui/button";
  import * as Dialog from "$lib/components/ui/dialog";
  import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
  import * as Field from "$lib/components/ui/field";
  import { Input } from "$lib/components/ui/input";
  import { APP_NAME, PRESET_NAME_MAX_LENGTH, PRESET_NAME_PATTERN } from "$lib/config";
  import { t } from "$lib/i18n/index.svelte";
  import { presetSnapshot, presetWrites } from "$lib/model/routing";
  import { device, help } from "$lib/store.svelte";
  import { emptyAppState, type AppState } from "$lib/types";

  const uid = $props.id();
  let presets = $state<string[]>([]);
  let dialog = $state<"save" | "import" | "about" | null>(null);
  let name = $state("");
  let fcPath = $state("");
  let formError = $state("");

  async function refresh() {
    presets = await api.listPresets().catch(() => []);
  }

  function open(which: NonNullable<typeof dialog>) {
    formError = "";
    if (which === "save") name = "";
    if (which === "import") fcPath = device.app.fcFile ?? "";
    dialog = which;
  }

  async function save(e: SubmitEvent) {
    e.preventDefault();
    const n = name.trim();
    if (!n) return;
    if (presets.includes(n) && !(await confirm({ title: t("preset.overwrite.title", { name: n }), text: t("preset.overwrite.text"), confirm: t("preset.overwrite.confirm") })))
      return;
    try {
      await api.savePreset(n, {
        version: 1,
        created: new Date().toISOString(),
        controls: presetSnapshot(device.ctls),
        app: $state.snapshot(device.app),
      });
      dialog = null;
      device.help = t("preset.saved", { name: n });
      await refresh();
    } catch (err) {
      formError = String(err);
    }
  }

  async function load(n: string) {
    if (!(await confirm({ title: t("preset.load.title", { name: n }), text: t("preset.load.text"), confirm: t("preset.load.confirm") }))) return;
    try {
      const data = (await api.loadPreset(n)) as { controls: Parameters<typeof presetWrites>[1]; app?: Partial<AppState> };
      device.commit(presetWrites(device.ctls, data.controls), { ...emptyAppState(), ...(data.app ?? {}) } as AppState);
      device.help = t("preset.loaded", { name: n });
    } catch (err) {
      device.error = String(err);
    }
  }

  async function remove(n: string) {
    if (!(await confirm({ title: t("preset.delete.title", { name: n }), text: t("preset.delete.text"), confirm: t("common.delete"), danger: true }))) return;
    await api.deletePreset(n).catch((e) => (device.error = String(e)));
    await refresh();
  }

  async function doImport(e: SubmitEvent) {
    e.preventDefault();
    formError = "";
    try {
      const n = await importFocusriteNames(fcPath.trim());
      dialog = null;
      device.help = t("import.done", n);
    } catch (err) {
      formError = String(err);
    }
  }

  async function resetNames() {
    if (await confirm({ title: t("names.reset.title"), text: t("names.reset.text"), confirm: t("names.reset.confirm") }))
      device.updateApp((a) => ({ ...a, names: {} }));
  }
</script>

{#snippet presetList(action: (name: string) => void)}
  {#each presets as p (p)}
    <DropdownMenu.Item onSelect={() => action(p)}>{p}</DropdownMenu.Item>
  {:else}
    <DropdownMenu.Item disabled>{t("preset.none")}</DropdownMenu.Item>
  {/each}
{/snippet}

<DropdownMenu.Root onOpenChange={(o) => o && refresh()}>
  <DropdownMenu.Trigger>
    {#snippet child({ props })}
      <Button {...props} variant="ghost" size="icon-lg" aria-label={t("menu.label")} {...help(t("menu.help"))}><MenuIcon /></Button>
    {/snippet}
  </DropdownMenu.Trigger>
  <DropdownMenu.Content align="start" class="min-w-60">
    <DropdownMenu.Group>
      <DropdownMenu.Label>{t("menu.presets")}</DropdownMenu.Label>
      <DropdownMenu.Item onSelect={() => open("save")}>{t("preset.save")}</DropdownMenu.Item>
      <DropdownMenu.Sub>
        <DropdownMenu.SubTrigger>{t("preset.load")}</DropdownMenu.SubTrigger>
        <DropdownMenu.SubContent>{@render presetList(load)}</DropdownMenu.SubContent>
      </DropdownMenu.Sub>
      <DropdownMenu.Sub>
        <DropdownMenu.SubTrigger>{t("preset.delete")}</DropdownMenu.SubTrigger>
        <DropdownMenu.SubContent>{@render presetList(remove)}</DropdownMenu.SubContent>
      </DropdownMenu.Sub>
    </DropdownMenu.Group>
    <DropdownMenu.Separator />
    <DropdownMenu.Group>
      <DropdownMenu.Label>{t("menu.names")}</DropdownMenu.Label>
      <DropdownMenu.Item onSelect={() => open("import")}>{t("import.menu")}</DropdownMenu.Item>
      <DropdownMenu.Item onSelect={resetNames}>{t("names.reset")}</DropdownMenu.Item>
    </DropdownMenu.Group>
    <DropdownMenu.Separator />
    <DropdownMenu.Group>
      <DropdownMenu.Item onSelect={() => device.reload()}>{t("menu.reload")}</DropdownMenu.Item>
      <DropdownMenu.Item onSelect={() => open("about")}>{t("menu.about", { app: APP_NAME })}</DropdownMenu.Item>
    </DropdownMenu.Group>
    <DropdownMenu.Separator />
    <DropdownMenu.Group>
      <DropdownMenu.Item onSelect={() => api.quit()}>{t("menu.quit")}</DropdownMenu.Item>
    </DropdownMenu.Group>
  </DropdownMenu.Content>
</DropdownMenu.Root>

<Dialog.Root open={dialog === "save"} onOpenChange={(o) => !o && (dialog = null)}>
  <Dialog.Content>
    <form class="contents" onsubmit={save}>
      <Dialog.Header>
        <Dialog.Title>{t("preset.save.title")}</Dialog.Title>
        <Dialog.Description>{t("preset.save.text")}</Dialog.Description>
      </Dialog.Header>
      <Field.Field data-invalid={!!formError || undefined}>
        <Field.Label for="{uid}-preset">{t("common.name")}</Field.Label>
        <Input id="{uid}-preset" bind:value={name} required maxlength={PRESET_NAME_MAX_LENGTH} pattern={PRESET_NAME_PATTERN} aria-invalid={!!formError || undefined} />
        {#if formError}<Field.Error>{formError}</Field.Error>{/if}
      </Field.Field>
      <Dialog.Footer>
        <Button variant="outline" onclick={() => (dialog = null)}>{t("common.cancel")}</Button>
        <Button type="submit">{t("common.save")}</Button>
      </Dialog.Footer>
    </form>
  </Dialog.Content>
</Dialog.Root>

<Dialog.Root open={dialog === "import"} onOpenChange={(o) => !o && (dialog = null)}>
  <Dialog.Content>
    <form class="contents" onsubmit={doImport}>
      <Dialog.Header>
        <Dialog.Title>{t("import.title")}</Dialog.Title>
        <Dialog.Description>{t("import.text")}</Dialog.Description>
      </Dialog.Header>
      <Field.Field data-invalid={!!formError || undefined}>
        <Field.Label for="{uid}-fc">{t("import.file")}</Field.Label>
        <Input id="{uid}-fc" bind:value={fcPath} required placeholder={t("import.placeholder")} aria-invalid={!!formError || undefined} />
        {#if formError}<Field.Error>{formError}</Field.Error>{/if}
      </Field.Field>
      <Dialog.Footer>
        <Button variant="outline" onclick={() => (dialog = null)}>{t("common.cancel")}</Button>
        <Button type="submit">{t("import.confirm")}</Button>
      </Dialog.Footer>
    </form>
  </Dialog.Content>
</Dialog.Root>

<Dialog.Root open={dialog === "about"} onOpenChange={(o) => !o && (dialog = null)}>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>{APP_NAME} {device.info?.appVersion}</Dialog.Title>
      <Dialog.Description>{t("about.text", { device: device.model || t("device.generic") })}</Dialog.Description>
    </Dialog.Header>
    <p class="text-muted-foreground">
      {t("about.status", { mode: device.mode, card: device.info?.cardName ?? "–", index: device.info?.cardIndex ?? "–" })}
    </p>
    <p class="text-muted-foreground">{t("about.disclaimer")}</p>
    <Dialog.Footer>
      <Button variant="outline" onclick={() => (dialog = null)}>{t("common.close")}</Button>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>
