<script lang="ts">
  import Section from "$lib/components/app/Section.svelte";
  import SelectField from "$lib/components/app/SelectField.svelte";
  import SettingRow from "$lib/components/app/SettingRow.svelte";
  import { Switch } from "$lib/components/ui/switch";
  import ThemePicker from "$lib/components/app/ThemePicker.svelte";
  import { APP_NAME, type ViewMode } from "$lib/config";
  import { LOCALES, t, type Locale } from "$lib/i18n/index.svelte";
  import { settings } from "$lib/settings.svelte";
  import { device, help } from "$lib/store.svelte";

  /** Preferences of the app itself: language, theme, view mode, tray. */
  const languages = $derived([{ value: "system", label: t("app.language.system") }, ...LOCALES.map((l) => ({ value: l.code, label: l.name }))]);
  const modes = $derived([
    { value: "classic", label: t("app.viewMode.classic") },
    { value: "control2", label: t("app.viewMode.control2") },
  ]);
</script>

<Section title={APP_NAME}>
  <p class="text-muted-foreground text-[0.6875rem]">{t("app.version", { version: device.info?.appVersion ?? "–" })}</p>
  <SettingRow stacked label={t("app.language")} {...help(t("app.language.help"))}>
    <SelectField
      label={t("app.language")}
      value={settings.value.language}
      options={languages}
      onchange={(v) => settings.set("language", v as Locale | "system")}
    />
  </SettingRow>
  <SettingRow stacked label={t("app.theme")} {...help(t("app.theme.help"))}>
    <ThemePicker />
  </SettingRow>
  <SettingRow stacked label={t("app.viewMode")} {...help(t("app.viewMode.help"))}>
    <SelectField label={t("app.viewMode")} value={settings.value.viewMode} options={modes} onchange={(v) => settings.set("viewMode", v as ViewMode)} />
  </SettingRow>
  <SettingRow label={t("app.closeToTray")} {...help(t("app.closeToTray.help"))}>
    <Switch aria-label={t("app.closeToTray")} bind:checked={() => settings.value.closeToTray, (on) => settings.set("closeToTray", on)} />
  </SettingRow>
</Section>
