<script lang="ts">
  import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@ui-sdk/svelte/tabs"
  import { BUILD_COMMAND, BUILD_OUTPUT_DIR, SOURCE_DEPS, type SourceDistroId } from "#lib/config.ts"
  import type { MessageKey } from "#lib/i18n/index.ts"
  import { useI18n } from "#lib/i18n/use.svelte.ts"
  import CommandBlock from "./CommandBlock.svelte"
  import Rich from "./Rich.svelte"

  interface Props {
    value?: SourceDistroId
  }

  let { value = $bindable("arch") }: Props = $props()
  const i18n = useI18n()

  const labels: Record<string, MessageKey> = {
    deps: "download.source.depsLabel",
    rust: "download.source.rustLabel",
    bun: "download.source.bunLabel",
  }
  const nameFor = (id: string, distro: string) =>
    id === "deps"
      ? i18n.t("download.source.deps", { distro })
      : i18n.m[id === "rust" ? "download.source.rust" : "download.source.bun"]
</script>

<Tabs hiddenUntilFound bind:value={() => value, (next) => next && (value = next as SourceDistroId)}>
  <TabsList aria-label={i18n.m["download.source.choose"]} class="distro-list">
    {#each SOURCE_DEPS as distro (distro.id)}
      <TabsTab value={distro.id} class="distro-tab">{distro.name}</TabsTab>
    {/each}
    <TabsIndicator class="distro-indicator" />
  </TabsList>
  {#each SOURCE_DEPS as distro (distro.id)}
    <TabsPanel value={distro.id} class="distro-panel">
      <div class="commands">
        {#each distro.commands as command (command.id)}
          <CommandBlock code={command.code} name={nameFor(command.id, distro.name)} label={i18n.m[labels[command.id]]} />
        {/each}
        <CommandBlock code={BUILD_COMMAND} name={i18n.m["download.source.build"]} label={i18n.m["download.source.buildLabel"]} />
      </div>
      <p class="output">
        <Rich text={i18n.m["download.source.output"]} values={{ dir: { code: BUILD_OUTPUT_DIR } }} />
      </p>
    </TabsPanel>
  {/each}
</Tabs>

<style>
  .commands {
    display: grid;
    gap: 1.25rem;
  }
  .output {
    margin-block: 1.25rem 0;
    color: var(--color-ink-300);
  }
</style>
