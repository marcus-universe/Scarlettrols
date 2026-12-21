<script lang="ts">
  import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@ui-sdk/svelte/tabs"
  import { ASSETS, BINARY_NAME, DISTROS, type DistroId } from "#lib/config.ts"
  import type { MessageKey } from "#lib/i18n/index.ts"
  import { useI18n } from "#lib/i18n/use.svelte.ts"
  import CommandBlock from "./CommandBlock.svelte"
  import Rich from "./Rich.svelte"

  interface Props {
    value?: DistroId
  }

  let { value = $bindable("debian") }: Props = $props()
  const i18n = useI18n()

  const installName: Record<string, MessageKey> = {
    apt: "download.cmd.apt",
    dnf: "download.cmd.dnf",
    zypper: "download.cmd.zypper",
    pacman: "download.cmd.pacman",
    makepkg: "download.cmd.makepkg",
    appimage: "download.cmd.appimage",
  }
  const installLabel: Record<string, MessageKey | undefined> = {
    dnf: "download.label.dnf",
    zypper: "download.label.zypper",
    pacman: "download.label.pacman",
    makepkg: "download.label.makepkg",
    appimage: "download.label.appimage",
  }
  const removeName: Record<string, MessageKey> = {
    apt: "download.cmd.removeApt",
    dnf: "download.cmd.removeDnf",
    zypper: "download.cmd.removeZypper",
    pacman: "download.cmd.removePacman",
    appimage: "download.cmd.removeAppimage",
  }
  const labelFor = (id: string) => {
    const key = installLabel[id]
    return key ? i18n.m[key] : undefined
  }
  const packageFile = { deb: ASSETS.deb, rpm: ASSETS.rpm, pkg: ASSETS.arch, appimage: ASSETS.appImage } as const
</script>

<Tabs hiddenUntilFound bind:value={() => value, (next) => next && (value = next as DistroId)} class="distro-tabs">
  <TabsList aria-label={i18n.m["download.choose"]} class="distro-list">
    {#each DISTROS as distro (distro.id)}
      <TabsTab value={distro.id} class="distro-tab">{distro.name}</TabsTab>
    {/each}
    <TabsIndicator class="distro-indicator" />
  </TabsList>

  {#each DISTROS as distro (distro.id)}
    <TabsPanel value={distro.id} class="distro-panel">
      <div class="panel-head">
        <p class="family">{i18n.t("download.family", { family: distro.family })}</p>
        <p class="package">
          <Rich text={i18n.m["download.package"]} values={{ file: { code: packageFile[distro.kind] } }} />
        </p>
      </div>

      <h3>{i18n.m["download.installTitle"]}</h3>
      <div class="commands">
        {#each distro.install as command (command.id)}
          <CommandBlock
            code={command.code}
            name={i18n.m[installName[command.id]]}
            label={labelFor(command.id)}
          />
        {/each}
      </div>

      <h3>{i18n.m["download.stepsTitle"]}</h3>
      <ol class="steps">
        <li>{i18n.m[`download.${distro.id}.step1` as MessageKey]}</li>
        <li>
          <Rich
            text={i18n.m[`download.${distro.id}.step2` as MessageKey]}
            values={{ cmd: { code: BINARY_NAME }, dir: { code: "~/Applications" } }}
          />
        </li>
      </ol>

      <h3>{i18n.m["download.uninstallTitle"]}</h3>
      <div class="commands">
        {#each distro.uninstall as command (command.id)}
          <CommandBlock code={command.code} name={i18n.m[removeName[command.id]]} />
        {/each}
      </div>
    </TabsPanel>
  {/each}
</Tabs>

<style>
  :global(.distro-list) {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    padding: 0.3rem;
    border-radius: 999px;
    border: 1px solid var(--color-ink-500);
    background: var(--color-ink-850);
    inline-size: fit-content;
    max-inline-size: 100%;
  }

  @media (width < 40rem) {
    :global(.distro-list) {
      border-radius: 1rem;
      inline-size: 100%;
      display: grid;
      grid-template-columns: 1fr 1fr;
    }
  }

  :global(.distro-tab) {
    position: relative;
    z-index: 1;
    min-block-size: 2.5rem;
    padding: 0.45rem 1rem;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: var(--color-ink-300);
    font: inherit;
    font-weight: 650;
    cursor: pointer;
    transition: color 0.15s;
  }

  :global(.distro-tab:hover) {
    color: #fff;
  }

  :global(.distro-tab[data-selected]) {
    color: #fff;
  }

  :global(.distro-indicator) {
    position: absolute;
    top: var(--active-tab-top);
    left: var(--active-tab-left);
    width: var(--active-tab-width);
    height: var(--active-tab-height);
    border-radius: 999px;
    background: var(--color-brand);
  }

  :global(.distro-indicator:not([data-visible])) {
    display: none;
  }

  /* Until the indicator is measured (and in forced colors), the selected tab draws its own fill. */
  :global(.distro-list:not(:has(.distro-indicator[data-visible])) .distro-tab[data-selected]) {
    background: var(--color-brand);
  }

  @media (prefers-reduced-motion: no-preference) {
    :global(.distro-indicator) {
      transition-property: top, left, width, height;
      transition-duration: 0.25s;
      transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
    }
    :global(.distro-indicator[data-activation-direction="none"]) {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    :global(.distro-tab[data-selected]) {
      outline: 2px solid Highlight;
    }
  }

  :global(.distro-panel) {
    margin-block-start: 1.5rem;
    padding: clamp(1.25rem, 1rem + 1.5vw, 2rem);
    border-radius: var(--radius);
    border: 1px solid var(--line);
    background: linear-gradient(180deg, var(--color-ink-800), var(--color-ink-850));
  }

  /* hidden="until-found" keeps closed panels in the layout as empty boxes, so drop their chrome. */
  :global(.distro-panel[hidden]) {
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
  }

  .panel-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.5rem 1.5rem;
    margin-block-end: 0.5rem;
  }

  .family {
    margin: 0;
    font-weight: 700;
    color: #fff;
  }

  .package {
    margin: 0;
    color: var(--color-ink-300);
    font-size: 0.95rem;
  }

  h3 {
    font-size: 0.8rem;
    font-family: var(--font-mono);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-ink-300);
    margin-block: 1.75rem 0.75rem;
  }

  .commands {
    display: grid;
    gap: 1rem;
  }

  .steps {
    margin: 0;
    padding-inline-start: 1.25rem;
    display: grid;
    gap: 0.5rem;
    color: var(--color-ink-100);
  }

  .steps li::marker {
    color: var(--color-brand-text);
    font-weight: 700;
  }
</style>
