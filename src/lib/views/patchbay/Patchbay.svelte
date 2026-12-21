<script lang="ts">
  import PatchCable from "$lib/components/audio/PatchCable.svelte";
  import PatchPort from "$lib/components/audio/PatchPort.svelte";
  import { Button } from "$lib/components/ui/button";
  import { Label } from "$lib/components/ui/label";
  import { Switch } from "$lib/components/ui/switch";
  import { PATCH } from "$lib/config";
  import { t, type MessageKey } from "$lib/i18n/index.svelte";
  import { patchGraph, patchWrite, nameOf, type PatchGroupId, type PatchPort as Port } from "$lib/model/routing";
  import { settings } from "$lib/settings.svelte";
  import { device, help } from "$lib/store.svelte";
  import UnplugIcon from "@lucide/svelte/icons/unplug";
  import { tick } from "svelte";

  /**
   * Routing as a patchbay: every source and sink of the device is a jack,
   * every connection a cable. Drag from jack to jack, or click one and then
   * the other; a sink takes one cable, a source feeds any number.
   */
  type Point = { x: number; y: number };
  type Side = "start" | "end" | "top" | "bottom";

  /** where the jack sits and the direction its cable leaves in */
  const GROUPS: Record<PatchGroupId, { side: Side; dir: readonly [number, number]; title: MessageKey; source: boolean }> = {
    hwIn: { side: "end", dir: [1, 0], title: "patchbay.group.hwIn", source: true },
    pcmOut: { side: "end", dir: [1, 0], title: "patchbay.group.pcmOut", source: true },
    mixIn: { side: "bottom", dir: [0, 1], title: "patchbay.group.mixIn", source: false },
    mixOut: { side: "top", dir: [0, -1], title: "patchbay.group.mixOut", source: true },
    hwOut: { side: "start", dir: [-1, 0], title: "patchbay.group.hwOut", source: false },
    pcmIn: { side: "start", dir: [-1, 0], title: "patchbay.group.pcmIn", source: false },
  };

  const uid = $props.id();
  const graph = $derived(patchGraph(device.ctls));
  const ports = $derived(new Map([...graph.sources, ...graph.sinks].map((p) => [p.id, p])));
  const sourceOf = $derived(new Map(graph.links.map((l) => [l.sink, l.source])));
  const showNames = $derived(settings.value.patchbayNames);
  const inGroup = (list: Port[], group: PatchGroupId) => list.filter((p) => p.group === group);
  const isSource = (p: Port) => GROUPS[p.group].source;
  const hueOf = (sourceId: string) => ((ports.get(sourceId)?.hue ?? 0) * PATCH.hueStep) % 360;

  /** name shown next to the jack; the mixer rows only have room for the number */
  function display(p: Port): string {
    if (p.group === "mixIn" || p.group === "mixOut") return p.short;
    return showNames ? nameOf(device.app.names ?? {}, p.nameKeys, p.label) : p.label;
  }
  function fullName(p: Port): string {
    const custom = nameOf(device.app.names ?? {}, p.nameKeys, "");
    return custom ? `${custom} (${p.label})` : p.label;
  }
  function describe(p: Port): string {
    if (isSource(p)) return t("patchbay.port.source", { name: fullName(p), n: graph.links.filter((l) => l.source === p.id).length });
    const src = ports.get(sourceOf.get(p.id) ?? "");
    return src ? t("patchbay.port.sink", { name: fullName(p), source: fullName(src) }) : t("patchbay.port.free", { name: fullName(p) });
  }
  const hasLinks = (p: Port) => (isSource(p) ? graph.links.some((l) => l.source === p.id) : sourceOf.has(p.id));

  // ───────── selection, connect, disconnect ─────────
  let armedId = $state<string | null>(null);
  let hoverId = $state<string | null>(null);
  let announcement = $state("");
  const armed = $derived(armedId ? (ports.get(armedId) ?? null) : null);
  const focusId = $derived(hoverId ?? armedId);
  const lit = (l: { sink: string; source: string }) => focusId != null && (l.sink === focusId || l.source === focusId);

  function connect(a: Port, b: Port) {
    const [source, sink] = isSource(a) ? [a, b] : [b, a];
    device.write(patchWrite(device.ctls, sink.id, source.id));
    announcement = t("patchbay.connected", { source: fullName(source), sink: fullName(sink) });
    armedId = null;
  }

  function disconnect(p: Port) {
    const sinks = isSource(p) ? graph.links.filter((l) => l.source === p.id).map((l) => l.sink) : [p.id];
    device.write(sinks.flatMap((s) => patchWrite(device.ctls, s, null)));
    announcement = t("patchbay.disconnected", { name: fullName(p) });
    armedId = null;
  }

  let dragEnded = 0;
  function activate(p: Port, e: MouseEvent) {
    // the click that ends a drag must not arm the port again
    if (e.timeStamp - dragEnded < PATCH.clickGuardMs) return;
    if (armed && isSource(armed) !== isSource(p)) connect(armed, p);
    else armedId = armedId === p.id ? null : p.id;
  }

  // ───────── dragging a cable ─────────
  let stage = $state<HTMLElement>();
  let scroller = $state<HTMLElement>();
  let press: { port: Port; x: number; y: number } | null = null;
  let drag = $state<{ port: Port; to: Point; over: string | null } | null>(null);

  const portAt = (target: EventTarget | null) => {
    const el = target instanceof Element ? target.closest<HTMLElement>("[data-port]") : null;
    return el ? (ports.get(el.dataset.port ?? "") ?? null) : null;
  };
  const compatible = (a: Port, b: Port | null): boolean => !!b && isSource(a) !== isSource(b);

  function onpointerdown(e: PointerEvent) {
    const port = e.button === 0 ? portAt(e.target) : null;
    if (port) press = { port, x: e.clientX, y: e.clientY };
  }

  function onpointermove(e: PointerEvent) {
    if (!press || !stage) {
      hoverId = portAt(e.target)?.id ?? null;
      return;
    }
    if (!drag && Math.hypot(e.clientX - press.x, e.clientY - press.y) < PATCH.dragThreshold) return;
    if (!drag) stage.setPointerCapture(e.pointerId);
    const box = stage.getBoundingClientRect();
    const over = portAt(document.elementFromPoint(e.clientX, e.clientY));
    drag = {
      port: press.port,
      to: { x: e.clientX - box.left, y: e.clientY - box.top },
      over: over && compatible(press.port, over) ? over.id : null,
    };
  }

  function onpointerup(e: PointerEvent) {
    if (drag) {
      const over = portAt(document.elementFromPoint(e.clientX, e.clientY));
      if (over && compatible(drag.port, over)) connect(drag.port, over);
      dragEnded = e.timeStamp;
    }
    endDrag();
  }

  function endDrag() {
    press = null;
    drag = null;
  }

  function onkeydown(e: KeyboardEvent) {
    if (e.key === "Escape" && (armedId || drag)) {
      armedId = null;
      endDrag();
    } else if ((e.key === "Delete" || e.key === "Backspace") && armed && hasLinks(armed)) {
      e.preventDefault();
      disconnect(armed);
    }
  }

  // ───────── jack positions (relative to the stage) ─────────
  let pos = $state.raw<Record<string, Point>>({});
  let frame = 0;

  function measure() {
    frame = 0;
    if (!stage) return;
    const box = stage.getBoundingClientRect();
    const next: Record<string, Point> = {};
    for (const el of stage.querySelectorAll<HTMLElement>("[data-jack]")) {
      const r = el.getBoundingClientRect();
      next[el.dataset.jack ?? ""] = { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
    }
    pos = next;
  }
  const schedule = () => (frame ||= requestAnimationFrame(measure));

  $effect(() => {
    if (!stage || !scroller) return;
    const ro = new ResizeObserver(schedule);
    ro.observe(stage);
    ro.observe(scroller);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
      frame = 0;
    };
  });
  // labels change the column widths
  $effect(() => {
    void [showNames, device.app.names, graph.sources.length, graph.sinks.length];
    tick().then(schedule);
  });

  const hint = $derived(
    !armed
      ? t("patchbay.hint")
      : isSource(armed)
        ? t("patchbay.pick.sink", { name: fullName(armed) })
        : t("patchbay.pick.source", { name: fullName(armed) }),
  );
</script>

{#snippet port(p: Port)}
  {const src = $derived(isSource(p) ? (hasLinks(p) ? p.id : null) : (sourceOf.get(p.id) ?? null))}
  <PatchPort
    id={p.id}
    label={display(p)}
    description={describe(p)}
    side={GROUPS[p.group].side}
    hue={src ? hueOf(src) : null}
    armed={armedId === p.id}
    target={drag?.over === p.id || (!!armed && !drag && isSource(armed) !== isSource(p) && hoverId === p.id)}
    dim={!!drag && !compatible(drag.port, p) && drag.port.id !== p.id}
    onactivate={(e) => activate(p, e)}
    ondisconnect={isSource(p) ? undefined : () => hasLinks(p) && disconnect(p)}
  />
{/snippet}

{#snippet column(list: Port[], groups: PatchGroupId[])}
  <div class="relative z-10 flex flex-col gap-3">
    {#each groups as g (g)}
      <section class="flex flex-col" aria-labelledby="{uid}-{g}">
        <h3 id="{uid}-{g}" class="text-subtle-foreground px-1 pb-1 text-[0.625rem] font-medium tracking-wide uppercase">{t(GROUPS[g].title)}</h3>
        {#each inGroup(list, g) as p (p.id)}{@render port(p)}{/each}
      </section>
    {/each}
  </div>
{/snippet}

{#snippet row(list: Port[], g: PatchGroupId, headingFirst: boolean)}
  <section class={["relative z-10 flex flex-col items-center gap-1", !headingFirst && "flex-col-reverse"]} aria-labelledby="{uid}-{g}">
    <h3 id="{uid}-{g}" class="text-subtle-foreground text-[0.625rem] font-medium tracking-wide uppercase">{t(GROUPS[g].title)}</h3>
    <div class="bg-card flex rounded-md border px-1">
      {#each inGroup(list, g) as p (p.id)}{@render port(p)}{/each}
    </div>
  </section>
{/snippet}

<div class="flex min-w-0 flex-1 flex-col">
  <header class="bg-bar flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b px-3 py-1.5">
    <h2 class="text-sm font-medium">{t("view.patchbay")}</h2>
    <div class="flex items-center gap-2" {...help(t("patchbay.names.help"))}>
      <Switch id="{uid}-names" bind:checked={() => showNames, (on) => settings.set("patchbayNames", on)} />
      <Label for="{uid}-names" class="text-xs font-normal">{t("patchbay.names")}</Label>
    </div>
    <Button
      variant="outline"
      size="sm"
      disabled={!armed || !hasLinks(armed)}
      onclick={() => armed && disconnect(armed)}
      {...help(t("patchbay.disconnect.help"))}
    >
      <UnplugIcon data-icon="inline-start" />
      {t("patchbay.disconnect")}
    </Button>
    <p class="text-muted-foreground min-w-0 flex-1 truncate text-[0.6875rem]">{hint}</p>
    <p class="sr-only" aria-live="polite">{announcement}</p>
  </header>

  <div bind:this={scroller} class="min-h-0 flex-1 overflow-auto [container-type:size]" onscroll={schedule}>
    <!-- svelte-ignore a11y_no_static_element_interactions: pointer dragging is an extra to the buttons inside -->
    <div
      bind:this={stage}
      class="relative grid min-h-full w-max min-w-full grid-cols-[auto_1fr_auto] gap-x-10 p-3"
      data-dragging={drag ? "" : undefined}
      {onpointerdown}
      {onpointermove}
      {onpointerup}
      onpointercancel={endDrag}
      onlostpointercapture={endDrag}
      onpointerleave={() => (hoverId = null)}
      {onkeydown}
    >
      {@render column(graph.sources, ["hwIn", "pcmOut"])}
      <div class="sticky top-3 z-10 flex h-[calc(100cqh-1.5rem)] min-h-64 flex-col justify-between">
        {@render row(graph.sinks, "mixIn", true)}
        {@render row(graph.sources, "mixOut", false)}
      </div>
      {@render column(graph.sinks, ["hwOut", "pcmIn"])}

      <svg class="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
        {#each graph.links as l (l.sink)}
          {const a = $derived(pos[l.source])}
          {const b = $derived(pos[l.sink])}
          {const from = $derived(ports.get(l.source))}
          {const to = $derived(ports.get(l.sink))}
          {#if a && b && from && to}
            <PatchCable
              from={a}
              to={b}
              fromDir={GROUPS[from.group].dir}
              toDir={GROUPS[to.group].dir}
              hue={hueOf(l.source)}
              lit={lit(l)}
              dim={(focusId != null && !lit(l)) || drag?.port.id === l.sink}
              onselect={() => (armedId = l.sink)}
            />
          {/if}
        {/each}
        {#if drag && pos[drag.port.id]}
          {const end = $derived(drag.over ? (pos[drag.over] ?? drag.to) : drag.to)}
          {const src = $derived(isSource(drag.port) ? drag.port.id : (drag.over ?? sourceOf.get(drag.port.id) ?? drag.port.id))}
          <PatchCable from={pos[drag.port.id]} to={end} fromDir={GROUPS[drag.port.group].dir} hue={hueOf(src)} lit loose={!drag.over} />
        {/if}
      </svg>
    </div>
  </div>
</div>
