<script lang="ts">
  import CommandBlock from "#lib/components/CommandBlock.svelte"
  import Rich from "#lib/components/Rich.svelte"
  import Screenshot from "#lib/components/Screenshot.svelte"
  import Seo from "#lib/components/Seo.svelte"
  import SupportedInterfaces from "#lib/components/SupportedInterfaces.svelte"
  import {
    BINARY_NAME,
    BUILD_COMMAND,
    BUILD_OUTPUT_DIR,
    CLI_OPTIONS,
    CONFIG_DIR,
    ENV_VAR,
    MODPROBE_FILE,
    MODPROBE_OPTION,
    USB_VENDOR_ID,
  } from "#lib/config.ts"
  import { useI18n } from "#lib/i18n/use.svelte.ts"
  import { localeHref } from "#lib/paths.ts"

  const i18n = useI18n()
  const m = $derived(i18n.m)

  const sections = [
    { id: "installation", title: "docs.install.title" },
    { id: "requirements", title: "docs.req.title" },
    { id: "devices", title: "docs.supported.title" },
    { id: "first-start", title: "docs.start.title" },
    { id: "views", title: "docs.views.title" },
    { id: "routing", title: "docs.routing.title" },
    { id: "inputs", title: "docs.inputs.title" },
    { id: "loopback", title: "docs.loopback.title" },
    { id: "presets", title: "docs.presets.title" },
    { id: "streaming", title: "docs.streaming.title" },
    { id: "tray", title: "docs.tray.title" },
    { id: "themes", title: "docs.themes.title" },
    { id: "cli", title: "docs.cli.title" },
    { id: "config", title: "docs.config.title" },
    { id: "troubleshooting", title: "docs.trouble.title" },
    { id: "build", title: "docs.build.title" },
  ] as const

  const downloadLink = $derived({ href: localeHref(i18n.locale, "download"), label: m["docs.install.link"] })
  const code = (value: string) => ({ code: value })
  const devicesLink = $derived({ href: "#devices", label: m["docs.supported.link"] })
</script>

<Seo title={m["docs.meta.title"]} description={m["docs.meta.description"]} locale={i18n.locale} pageId="docs" />

<header class="page-head">
  <div class="wrap">
    <p class="kicker">Scarlettrols</p>
    <h1>{m["docs.title"]}</h1>
    <p class="section-lead">{m["docs.intro"]}</p>
  </div>
</header>

<div class="wrap docs">
  <nav class="toc" aria-labelledby="toc-title">
    <h2 id="toc-title">{m["docs.toc"]}</h2>
    <ol>
      {#each sections as section (section.id)}
        <li><a href="#{section.id}">{m[section.title]}</a></li>
      {/each}
    </ol>
  </nav>

  <article class="prose">
    <section id="installation">
      <h2>{m["docs.install.title"]}</h2>
      <p><Rich text={m["docs.install.text"]} values={{ link: downloadLink }} /></p>
    </section>

    <section id="requirements">
      <h2>{m["docs.req.title"]}</h2>
      <ul>
        <li><Rich text={m["docs.req.device"]} values={{ id: code(USB_VENDOR_ID), link: devicesLink }} /></li>
        <li>{m["docs.req.arch"]}</li>
        <li>
          <Rich
            text={m["docs.req.kernel"]}
            values={{ option: code(MODPROBE_OPTION), dir: code("/etc/modprobe.d/"), link: devicesLink }}
          />
        </li>
        <li>{m["docs.req.pipewire"]}</li>
      </ul>
    </section>

    <section id="devices">
      <h2>{m["docs.supported.title"]}</h2>
      <p>{m["docs.supported.text"]}</p>
      <div class="supported-wrap">
        <SupportedInterfaces idPrefix="docs-supported" />
      </div>
      <h3>{m["docs.supported.selectionTitle"]}</h3>
      <p>{m["docs.supported.selection"]}</p>
      <h3>{m["docs.supported.differencesTitle"]}</h3>
      <p>{m["docs.supported.differences"]}</p>
    </section>

    <section id="first-start">
      <h2>{m["docs.start.title"]}</h2>
      <p>
        <Rich
          text={m["docs.start.text"]}
          values={{ cmd: code(BINARY_NAME), link: { href: "#troubleshooting", label: m["docs.start.troubleshootingLink"] } }}
        />
      </p>
      <p>
        <Rich
          text={m["docs.start.safe"]}
          values={{ readonly: code(`${BINARY_NAME} --read-only`), demo: code(`SCARLETTROLS_MODE=demo ${BINARY_NAME}`) }}
        />
      </p>
    </section>

    <section id="views">
      <h2>{m["docs.views.title"]}</h2>
      <p>{m["docs.views.text"]}</p>
      <h3>Classic</h3>
      <p>{m["docs.views.classic"]}</p>
      <Screenshot id="classicRouting" />
      <h3>Control 2</h3>
      <p>{m["docs.views.control2"]}</p>
      <Screenshot id="control2Mixer" />
      <h3>Patchbay</h3>
      <p>{m["docs.views.patchbay"]}</p>
      <Screenshot id="patchbay" />
      <p>
        <Rich
          text={m["docs.views.shortcuts"]}
          values={{ inputs: { kbd: "Ctrl+1" }, routing: { kbd: "Ctrl+2" }, settings: { kbd: "Ctrl+," } }}
        />
      </p>
    </section>

    <section id="routing">
      <h2>{m["docs.routing.title"]}</h2>
      <p>{m["docs.routing.text"]}</p>
      <p>{m["docs.routing.mixer"]}</p>
      <p><Rich text={m["docs.routing.storage"]} values={{ file: code(`${CONFIG_DIR}state.json`) }} /></p>
    </section>

    <section id="inputs">
      <h2>{m["docs.inputs.title"]}</h2>
      <p>{m["docs.inputs.text"]}</p>
      <p class="callout">{m["docs.inputs.phantom"]}</p>
      <Screenshot id="classicInputs" />
    </section>

    <section id="loopback">
      <h2>{m["docs.loopback.title"]}</h2>
      <p>{m["docs.loopback.text"]}</p>
      <p><Rich text={m["docs.loopback.proaudio"]} values={{ aux: code("AUX0…AUX19"), aux89: code("AUX8/AUX9") }} /></p>
      <p>{m["docs.loopback.hifi"]}</p>
      <p>{m["docs.loopback.hint"]}</p>
    </section>

    <section id="presets">
      <h2>{m["docs.presets.title"]}</h2>
      <p><Rich text={m["docs.presets.text"]} values={{ dir: code(`${CONFIG_DIR}presets/`) }} /></p>
      <p>{m["docs.presets.import"]}</p>
    </section>

    <section id="streaming">
      <h2>{m["docs.streaming.title"]}</h2>
      <dl>
        <dt>Buffer Size</dt>
        <dd>{m["docs.streaming.buffer"]}</dd>
        <dt>Safe Mode</dt>
        <dd>{m["docs.streaming.safe"]}</dd>
      </dl>
      <p>{m["docs.streaming.live"]}</p>
    </section>

    <section id="tray">
      <h2>{m["docs.tray.title"]}</h2>
      <p>{m["docs.tray.text"]}</p>
    </section>

    <section id="themes">
      <h2>{m["docs.themes.title"]}</h2>
      <p>{m["docs.themes.text"]}</p>
      <Screenshot id="themePicker" />
    </section>

    <section id="cli">
      <h2>{m["docs.cli.title"]}</h2>
      <p>{m["docs.cli.text"]}</p>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div class="table-wrap" role="region" aria-labelledby="cli-caption" tabindex="0">
        <table>
          <caption id="cli-caption" class="visually-hidden">{m["docs.cli.title"]}</caption>
          <thead>
            <tr><th scope="col">{m["docs.cli.option"]}</th><th scope="col">{m["docs.cli.effect"]}</th></tr>
          </thead>
          <tbody>
            {#each CLI_OPTIONS as option (option.flag)}
              <tr><td><code>{option.flag}</code></td><td>{m[option.key]}</td></tr>
            {/each}
          </tbody>
        </table>
      </div>
      <p><Rich text={m["docs.cli.env"]} values={{ env: code(ENV_VAR) }} /></p>
    </section>

    <section id="config">
      <h2>{m["docs.config.title"]}</h2>
      <p><Rich text={m["docs.config.text"]} values={{ dir: code(CONFIG_DIR) }} /></p>
      <ul>
        <li><Rich text={m["docs.config.state"]} values={{ file: code("state.json"), demo: code("state-demo.json") }} /></li>
        <li><Rich text={m["docs.config.settings"]} values={{ file: code("settings.json") }} /></li>
        <li><Rich text={m["docs.config.presets"]} values={{ dir: code("presets/") }} /></li>
      </ul>
    </section>

    <section id="troubleshooting">
      <h2>{m["docs.trouble.title"]}</h2>
      <h3>{m["docs.trouble.notFound.title"]}</h3>
      <p>
        <Rich
          text={m["docs.trouble.notFound.text"]}
          values={{ cmd: code("lsusb"), id: code(USB_VENDOR_ID), option: code(MODPROBE_OPTION), file: code(MODPROBE_FILE) }}
        />
      </p>
      <h3>{m["docs.trouble.permission.title"]}</h3>
      <p><Rich text={m["docs.trouble.permission.text"]} values={{ dev: code("/dev/snd/controlC*"), group: code("audio") }} /></p>
      <h3>{m["docs.trouble.readonly.title"]}</h3>
      <p>
        <Rich text={m["docs.trouble.readonly.text"]} values={{ flag: code("--read-only"), env: code("SCARLETTROLS_MODE=read-only") }} />
      </p>
      <h3>{m["docs.trouble.backup.title"]}</h3>
      <p>
        <Rich
          text={m["docs.trouble.backup.text"]}
          values={{
            store: code("alsactl --file ~/scarlett-backup.state store USB"),
            restore: code("alsactl --file ~/scarlett-backup.state restore USB"),
          }}
        />
      </p>
    </section>

    <section id="build">
      <h2>{m["docs.build.title"]}</h2>
      <p>
        <Rich
          text={m["docs.build.text"]}
          values={{ link: { href: localeHref(i18n.locale, "download", "#source"), label: m["docs.build.link"] } }}
        />
      </p>
      <CommandBlock code={BUILD_COMMAND} name={m["download.source.build"]} />
      <p><Rich text={m["docs.build.output"]} values={{ dir: code(BUILD_OUTPUT_DIR) }} /></p>
    </section>
  </article>
</div>

<style>
  .page-head {
    padding-block: clamp(3rem, 2rem + 4vw, 5rem) 2.5rem;
    border-block-end: 1px solid var(--line);
    background:
      radial-gradient(40rem 18rem at 85% 0%, rgb(227 27 35 / 0.18), transparent 70%),
      linear-gradient(180deg, #101013, var(--color-ink-900));
  }

  h1 {
    font-size: clamp(2.2rem, 1.6rem + 3vw, 3.75rem);
    margin-block: 0.75rem 1rem;
  }

  .docs {
    display: grid;
    gap: 2.5rem;
    padding-block: 3rem 2rem;
  }

  @media (width >= 64rem) {
    .docs {
      grid-template-columns: 15rem minmax(0, 1fr);
      gap: 4rem;
    }

    .toc {
      position: sticky;
      inset-block-start: 5.5rem;
      align-self: start;
      max-block-size: calc(100dvh - 7rem);
      overflow: auto;
    }
  }

  .toc {
    padding: 1.1rem 1.1rem 1rem;
    border-radius: var(--radius);
    border: 1px solid var(--line);
    background: var(--color-ink-850);
  }

  .toc h2 {
    margin: 0 0 0.6rem;
    font-size: 0.8rem;
    font-family: var(--font-mono);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-ink-300);
  }

  .toc ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.1rem;
    counter-reset: toc;
  }

  .toc a {
    display: flex;
    gap: 0.6rem;
    padding: 0.3rem 0.5rem;
    border-radius: 0.4rem;
    color: var(--color-ink-300);
    text-decoration: none;
    font-size: 0.93rem;
    counter-increment: toc;
  }

  .toc a::before {
    content: counter(toc, decimal-leading-zero);
    font-family: var(--font-mono);
    font-size: 0.8em;
    color: var(--color-ink-400);
    padding-block-start: 0.15em;
  }

  .toc a:hover {
    color: #fff;
    background: var(--color-ink-750);
  }

  @media (width < 64rem) {
    .toc ol {
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 14rem), 1fr));
    }
  }

  .prose {
    max-inline-size: 48rem;
    min-inline-size: 0;
  }

  .prose section {
    padding-block-end: 2.5rem;
    margin-block-end: 2.5rem;
    border-block-end: 1px solid var(--line);
  }

  .prose section:last-child {
    border: 0;
  }

  .prose h2 {
    font-size: clamp(1.5rem, 1.25rem + 0.8vw, 1.9rem);
    margin-block: 0 1rem;
    display: flex;
    align-items: center;
    gap: 0.7rem;
  }

  .prose h2::before {
    content: "";
    inline-size: 0.35rem;
    block-size: 1.1em;
    border-radius: 2px;
    background: var(--color-brand);
  }

  .prose h3 {
    font-size: 1.15rem;
    margin-block: 1.75rem 0.5rem;
  }

  .prose p,
  .prose li,
  .prose dd {
    color: var(--color-ink-300);
    max-inline-size: 70ch;
  }

  .prose :global(a) {
    color: #fff;
    text-decoration-color: var(--color-brand-text);
    text-underline-offset: 0.2em;
  }

  .prose ul {
    padding-inline-start: 1.25rem;
    display: grid;
    gap: 0.4rem;
  }

  .prose li::marker {
    color: var(--color-brand-text);
  }

  .prose :global(.shot) {
    margin-block: 1.25rem;
  }

  .supported-wrap {
    margin-block: 1.5rem;
  }

  .supported-wrap :global(.supported) {
    grid-template-columns: 1fr;
  }

  .prose dt {
    font-weight: 700;
    color: #fff;
    margin-block-start: 1rem;
  }

  .prose dd {
    margin-inline-start: 0;
    margin-block-start: 0.25rem;
  }

  .callout {
    padding: 0.85rem 1rem;
    border-radius: 0.75rem;
    border: 1px solid var(--color-ink-600);
    border-inline-start: 3px solid var(--color-amber);
    background: var(--color-ink-850);
  }

  .table-wrap {
    overflow-x: auto;
    border-radius: 0.75rem;
    border: 1px solid var(--color-ink-600);
  }

  table {
    inline-size: 100%;
    border-collapse: collapse;
    font-size: 0.95rem;
  }

  th,
  td {
    text-align: start;
    padding: 0.7rem 1rem;
    border-block-end: 1px solid var(--line);
    vertical-align: top;
  }

  th {
    background: var(--color-ink-800);
    color: #fff;
    font-size: 0.85rem;
  }

  td {
    color: var(--color-ink-300);
  }

  td:first-child {
    white-space: nowrap;
  }

  tr:last-child td {
    border-block-end: 0;
  }
</style>
