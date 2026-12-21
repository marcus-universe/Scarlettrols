import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import {
  N,
  addStrip,
  ctlsOf,
  dbToValue,
  defaultLoopback,
  layout,
  mixPairs,
  outputDefs,
  outputGroups,
  patchGraph,
  routeCustomMix,
  stripsOf,
  valueToDb,
} from "../src/lib/model/routing";
import { emptyAppState, type Control } from "../src/lib/types";

/** Demo state of every supported model (exported by `cargo test -- --ignored export_fixture`). */
const DIR = new URL("./fixtures/models/", import.meta.url).pathname;
const models = readdirSync(DIR)
  .filter((f) => f.endsWith(".json"))
  .map((f) => ({ name: f.slice(0, -5), list: JSON.parse(readFileSync(DIR + f, "utf8")) as Control[] }));

/** expected counts: [analogue outs, mixer inputs, buses, analogue inputs with controls] */
const EXPECT: Record<string, [number, number, number, number]> = {
  "Scarlett Gen 2 6i6": [4, 18, 10, 2],
  "Scarlett Gen 2 18i20": [10, 18, 10, 0],
  "Scarlett Gen 3 Solo": [2, 4, 6, 2],
  "Scarlett Gen 3 2i2": [0, 0, 0, 2],
  "Scarlett Gen 3 4i4": [4, 8, 6, 2],
  "Scarlett Gen 3 18i20": [10, 25, 12, 8],
  "Scarlett Gen 4 2i2": [2, 4, 4, 2],
  "Scarlett Gen 4 18i20": [14, 53, 12, 8],
  "Clarett Plus 8Pre": [10, 18, 10, 8],
  "Vocaster Two": [6, 12, 10, 2],
};

test("all demo models are present", () => {
  expect(models.length).toBeGreaterThanOrEqual(20);
});

describe.each(models.map((m) => [m.name, m.list] as const))("%s", (name, list) => {
  const ctls = ctlsOf(structuredClone(list));
  const L = layout(ctls);

  test("layout matches the driver", () => {
    const e = EXPECT[name];
    if (e) expect([L.analogueOuts, L.mixerIns, L.buses, L.analogueInputs.length]).toEqual(e);
  });

  test("every output sink exists", () => {
    for (const d of outputDefs(ctls, emptyAppState())) {
      for (const s of d.sinks) expect(ctls.byName(s), `${d.id}: ${s}`).toBeDefined();
      expect(outputGroups(d, false)).toHaveLength(d.sinks.length);
    }
  });

  test("meters stay inside the level meter", () => {
    const count = ctls.byName(N.meter)?.count ?? 0;
    if (!count) return;
    const idx: number[] = [];
    for (let n = 1; n <= L.analogueOuts; n++) idx.push(L.meter.analogueOut(n));
    for (let n = 1; n <= L.mixerIns; n++) idx.push(L.meter.mixerIn(n));
    for (let n = 1; n <= L.pcmIns; n++) idx.push(L.meter.pcmIn(n));
    const labelled = !!ctls.byName(N.meter)?.labels?.length;
    // FCP demo states carry no meter labels: only check the Scarlett2 order
    if (!labelled && L.analogueOuts + L.spdifOuts + L.adatOuts + L.mixerIns + L.dspIns + L.pcmIns === count)
      for (const i of idx) expect(i).toBeLessThan(count);
  });

  test("strips, patchbay and mixes build", () => {
    const strips = stripsOf(ctls);
    for (const s of strips) for (const slot of s.slots) expect(slot).toBeLessThanOrEqual(L.mixerIns);
    const g = patchGraph(ctls);
    for (const l of g.links) expect(g.sources.some((s) => s.id === l.source)).toBe(true);
    expect(mixPairs(ctls)).toHaveLength(Math.floor(L.buses / 2));
  });

  test("a custom mix and a new strip only touch existing controls", () => {
    const defs = outputDefs(ctls, emptyAppState());
    if (!L.buses || !defs.length) return;
    const g = outputGroups(defs[0], true)[0];
    const writes = routeCustomMix(ctls, g) ?? [];
    const numids = new Set(list.map((c) => c.numid));
    for (const w of writes) expect(numids.has(w.numid)).toBe(true);
    const add = addStrip(ctls, [{ cat: "pcm", n: 1 }]) ?? [];
    for (const w of add) expect(numids.has(w.numid)).toBe(true);
  });

  test("default loopback uses existing capture channels", () => {
    const lb = defaultLoopback(ctls);
    if (lb) for (const p of lb) expect(ctls.byName(N.pcmIn(p))).toBeDefined();
  });
});

describe("FCP (Scarlett 4th Gen 18i20)", () => {
  const ctls = ctlsOf(structuredClone(models.find((m) => m.name === "Scarlett Gen 4 18i20")!.list));

  test("FCP names map onto Scarlett2 names", () => {
    expect(ctls.byName("Analogue Output 01 Playback Enum")?.name).toBe("Analogue 1 Playback Enum");
    expect(ctls.byName("Mixer Input 01 Capture Enum")?.name).toBe("Mixer 1 Capture Enum");
    expect(ctls.byName("PCM 01 Capture Enum")?.name).toBe("PCM 1 Capture Enum");
  });

  test("linear mixer gain: 8192 is 0 dB, 32613 is +12 dB", () => {
    const c = ctls.byName(N.mixGain(1, 1))!;
    expect(c.dbLinear).toBe(true);
    expect(valueToDb(c, 8192)).toBeCloseTo(0, 1);
    expect(valueToDb(c, c.max)).toBeCloseTo(12, 5);
    expect(dbToValue(c, 0)).toBe(8192);
    expect(dbToValue(c, -Infinity)).toBe(0);
  });

  test("outputs in the active monitor group are routed through the group", () => {
    const d = outputDefs(ctls, emptyAppState())[0];
    const inGroup = !!ctls.byName("Main Group Output 1 Playback Switch")?.values[0];
    expect(d.sinks[0]).toBe(inGroup ? "Main Group Output 1 Source Playback Enum" : "Analogue Output 01 Playback Enum");
  });
});

describe("small interfaces", () => {
  test("Gen 4 2i2 offers its DSP channels as sources", () => {
    const ctls = ctlsOf(structuredClone(models.find((m) => m.name === "Scarlett Gen 4 2i2")!.list));
    const L = layout(ctls);
    expect(L.sources.dsp).toBe(2);
    expect(L.dspIns).toBe(2);
    expect(ctls.byName(N.lineInGain(1))).toBeDefined();
  });
});
