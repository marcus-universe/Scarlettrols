import { describe, expect, test } from "bun:test";
import fixture from "./fixtures/controls.json";
import {
  N,
  addStrip,
  allocBuses,
  changeMix,
  dbToValue,
  detectLoopbacks,
  enumSrc,
  fcMixMemory,
  freeMixCount,
  groupSource,
  groupSourceLabel,
  layout,
  monitorControls,
  moveLoopback,
  outputDefs,
  outputGroups,
  panMatrix,
  patchGraph,
  patchWrite,
  readMix,
  readPan,
  routeCustomMix,
  stripsOf,
  valueToDb,
  type Ctls,
} from "../src/lib/model/routing";
import { pipewireChannel } from "../src/lib/model/pipewire";
import { mixerFromFocusriteSetup } from "../src/lib/model/fcimport";
import { dbToPos, posToDb } from "../src/lib/taper";
import { emptyAppState, type Control, type Write } from "../src/lib/types";

/** Fresh, mutable copy of the saved 18i20 state (20.12.2026). */
function makeCtls() {
  const list = structuredClone(fixture) as Control[];
  const byName = new Map(list.map((c) => [c.name, c]));
  const byNumid = new Map(list.map((c) => [c.numid, c]));
  const ctls: Ctls = { byName: (n) => byName.get(n), all: () => list };
  const apply = (ws: Write[]) => ws.forEach((w) => (byNumid.get(w.numid)!.values = [...w.values]));
  return { ctls, apply };
}

describe("dB conversion", () => {
  const { ctls } = makeCtls();
  const mix = ctls.byName("Mix A Input 01 Playback Volume")!;
  const line = ctls.byName("Line 03 (Monitor 2 L) Playback Volume")!;

  test("mix gain: 160 = 0 dB, 0.5 dB steps", () => {
    expect(valueToDb(mix, 160)).toBe(0);
    expect(valueToDb(mix, 165)).toBe(2.5);
    expect(valueToDb(mix, 0)).toBe(-Infinity);
    expect(dbToValue(mix, 0)).toBe(160);
    expect(dbToValue(mix, -Infinity)).toBe(0);
    expect(dbToValue(mix, 99)).toBe(184);
  });

  test("line volume: 0…127 = -127…0 dB", () => {
    expect(valueToDb(line, 124)).toBe(-3);
    expect(dbToValue(line, -3)).toBe(124);
  });
});

describe("fader taper", () => {
  test("round trip and 0 dB position", () => {
    expect(dbToPos(0, 12)).toBeCloseTo(0.631, 2);
    for (const db of [12, 6, 0, -12, -40]) expect(posToDb(dbToPos(db, 12), 12, -80)).toBeCloseTo(db, 6);
    expect(posToDb(0, 12, -80)).toBe(-Infinity);
  });
});

describe("pan law", () => {
  test("mono → stereo is -3 dB constant power", () => {
    const m = panMatrix(1, 2, 0, 0);
    expect(20 * Math.log10(m[0][0])).toBeCloseTo(-3.01, 2);
    expect(readPan(m, 1, 2).gain).toBeCloseTo(0, 6);
    for (const pan of [-1, -0.5, 0, 0.3, 1]) expect(readPan(panMatrix(1, 2, -6, pan), 1, 2).pan).toBeCloseTo(pan, 6);
  });

  test("stereo → stereo is balance without cross feed", () => {
    const m = panMatrix(2, 2, 0, -0.5);
    expect(m[0][1]).toBe(0);
    expect(m[1][0]).toBe(0);
    expect(m[0][0]).toBe(1);
    expect(m[1][1]).toBeCloseTo(0.5);
    expect(readPan(m, 2, 2).pan).toBeCloseTo(-0.5, 6);
  });
});

describe("reconstruction of the real device state", () => {
  const { ctls } = makeCtls();
  const app = emptyAppState();

  test("layout of the 18i20 Gen 3", () => {
    const L = layout(ctls);
    expect(L).toMatchObject({ analogueOuts: 10, spdifOuts: 2, adatOuts: 8, pcmIns: 20, mixerIns: 25, buses: 12, hasTalkback: true, stripSlots: 24 });
    expect(L.meter.pcmIn(20)).toBe(64);
  });

  test("Focusrite Control's loopback on PCM 9/10 (Mix G/H) is detected", () => {
    expect(detectLoopbacks(ctls)).toEqual([[9, 10]]);
  });

  test("outputs and their sources", () => {
    const defs = outputDefs(ctls, app);
    expect(defs.map((d) => d.label)).toEqual([
      "Monitor Outputs 1-2",
      "Line Outputs 3-4",
      "Line Outputs 5-6",
      "Line Outputs 7-8",
      "Line Outputs 9-10",
      "S/PDIF Outputs 1-2",
      "ADAT Outputs 1-2",
      "ADAT Outputs 3-4",
      "ADAT Outputs 5-6",
      "ADAT Outputs 7-8",
      "Loopback 1-2",
    ]);
    const src = (i: number) => groupSource(ctls, outputGroups(defs[i], true)[0]);
    expect(src(1)).toEqual({ type: "mix", buses: [11, 12] }); // K/L
    expect(src(3)).toEqual({ type: "mix", buses: [3, 4] }); // C/D (headphones 1)
    expect(src(10)).toEqual({ type: "mix", buses: [7, 8] }); // G/H loopback
    expect(groupSourceLabel(src(0))).toBe("Off");
    expect(defs[3].icon).toBe("headphones");
  });

  test("strips are paired into stereo where Focusrite Control did", () => {
    const s = stripsOf(ctls);
    const labels = s.map((x) => x.label);
    expect(labels).toContain("Analogue 7-8");
    expect(labels).toContain("Analogue 3-4");
    expect(labels).toContain("Playback 1-2");
    expect(labels).toContain("Analogue 5");
    expect(labels).not.toContain("Talkback Mic"); // slot 25 is reserved
    const mix = readMix(ctls, app, [7, 8], s);
    const a34 = mix.get(s.find((x) => x.label === "Analogue 3-4")!.key)!;
    expect(a34.gain).toBeCloseTo(2.5, 6);
    expect(a34.pan).toBeCloseTo(0, 6);
  });

  test("monitor controls and free mixes", () => {
    expect(["1-2", "1-4", "1-6", "1-8", "all", "none", "custom"]).toContain(monitorControls(ctls));
    expect(freeMixCount(ctls)).toBe(1); // only A/B is free
  });
});

describe("editing", () => {
  test("a new custom mix takes the free pair and starts empty", () => {
    const { ctls, apply } = makeCtls();
    const g = outputGroups(outputDefs(ctls, emptyAppState())[0], true)[0];
    expect(allocBuses(ctls, 2, g.sinks)).toEqual([1, 2]);
    const w = routeCustomMix(ctls, g)!;
    apply(w);
    expect(groupSource(ctls, g)).toEqual({ type: "mix", buses: [1, 2] });
    expect(freeMixCount(ctls)).toBe(0);
    expect(routeCustomMix(ctls, outputGroups(outputDefs(ctls, emptyAppState())[5], true)[0])).toBeNull();
  });

  test("mute and solo keep the gain and restore it", () => {
    const { ctls, apply } = makeCtls();
    let app = emptyAppState();
    const buses = [7, 8];
    const strips = stripsOf(ctls);
    const key = strips.find((x) => x.label === "Analogue 3-4")!.key;
    let r = changeMix(ctls, app, buses, strips, key, { mute: true });
    apply(r.writes);
    app = { ...app, strips: r.strips };
    expect(readMix(ctls, app, buses, strips).get(key)).toMatchObject({ mute: true, silenced: true });
    expect(readMix(ctls, app, buses, strips).get(key)!.gain).toBeCloseTo(2.5, 6);
    expect(ctls.byName(N.mixGain(7, 8))!.values[0]).toBe(0);
    r = changeMix(ctls, app, buses, strips, key, { mute: false });
    apply(r.writes);
    expect(ctls.byName(N.mixGain(7, 8))!.values[0]).toBe(165);
    expect(r.strips).toEqual({});
  });

  test("solo silences the other strips of that mix only", () => {
    const { ctls, apply } = makeCtls();
    const app = emptyAppState();
    const strips = stripsOf(ctls);
    const key = strips.find((x) => x.label === "Analogue 3-4")!.key;
    const before = ctls.byName(N.mixGain(11, 1))!.values[0];
    const r = changeMix(ctls, app, [7, 8], strips, key, { solo: true });
    apply(r.writes);
    expect(ctls.byName(N.mixGain(7, 8))!.values[0]).toBe(165);
    expect(ctls.byName(N.mixGain(11, 1))!.values[0]).toBe(before); // other mix untouched
    expect(Object.keys(r.strips).every((k) => k.startsWith("GH|"))).toBe(true);
  });

  test("adding a stereo strip uses two consecutive free slots", () => {
    const { ctls, apply } = makeCtls();
    const w = addStrip(ctls, [
      { cat: "pcm", n: 11 },
      { cat: "pcm", n: 12 },
    ])!;
    apply(w);
    expect(stripsOf(ctls).map((s) => s.label)).toContain("Playback 11-12");
  });

  test("moving the loopback restores the channels it leaves", () => {
    const { ctls, apply } = makeCtls();
    const app = { ...emptyAppState(), loopbacks: [{ id: "loopback1", pcm: [9, 10] as [number, number] }] };
    const r = moveLoopback(ctls, app, "loopback1", [13, 14]);
    if ("error" in r) throw new Error(r.error);
    apply(r.writes);
    expect(enumSrc(ctls, N.pcmIn(13))).toEqual({ cat: "mix", n: 7 });
    expect(enumSrc(ctls, N.pcmIn(9))).toEqual({ cat: "off", n: 0 });
    expect(r.app.displaced[N.pcmIn(13)]).toBe("ADAT 1");
    // and back: ADAT 1 returns to PCM 13
    const back = moveLoopback(ctls, r.app, "loopback1", [9, 10]);
    if ("error" in back) throw new Error(back.error);
    apply(back.writes);
    expect(enumSrc(ctls, N.pcmIn(13))).toEqual({ cat: "adat", n: 1 });
    expect(enumSrc(ctls, N.pcmIn(9))).toEqual({ cat: "mix", n: 7 });
    expect(back.app.displaced).toEqual({ [N.pcmIn(9)]: "Off", [N.pcmIn(10)]: "Off" });
  });
});

describe("pipewire mapping (HiFi UCM profile)", () => {
  test("PCM 9/10 are not exposed in HiFi, 13+ are ADAT", () => {
    expect(pipewireChannel("HiFi (Direct1, …)", 9).reachable).toBe(false);
    expect(pipewireChannel("HiFi (Direct1, …)", 13).label).toContain("ADAT");
    expect(pipewireChannel("pro-audio", 9).label).toContain("AUX8");
  });
});

describe("Focusrite Control mixer import", () => {
  const xml = `<device><mixer><mixes>
    <mix talkback="false"><input gain="-4" pan="0" mute="true" solo="false"/><input/><input gain="0" pan="0" mute="false" solo="false"/></mix>
    <mix talkback="false"/>
  </mixes><inputs>
    <input right="1" stereo="true" source="Analogue 7"/><input stereo="true" source="Analogue 8"/>
    <input stereo="false" source="Analogue 1"/>
  </inputs></mixer></device>`;

  test("parses stereo mixes, gains and mute flags", () => {
    const fc = mixerFromFocusriteSetup(xml);
    expect(fc.mixes).toHaveLength(1);
    expect(fc.mixes[0].buses).toEqual([1, 2]);
    expect(fc.mixes[0].entries).toEqual([
      { slot: 1, gain: -4, pan: 0, mute: true, solo: false },
      { slot: 3, gain: 0, pan: 0, mute: false, solo: false },
    ]);
    expect(fc.rights).toEqual({ 1: 2 });
    expect(fc.sources[3]).toBe("Analogue 1");
  });

  test("only silent strips with matching source become muted", () => {
    const { ctls } = makeCtls();
    const strips = stripsOf(ctls);
    const fc = mixerFromFocusriteSetup(xml);
    const mem = fcMixMemory(ctls, strips, fc);
    for (const [k, m] of Object.entries(mem)) {
      const s = strips.find((x) => x.key === k.split("|")[1])!;
      expect(m.mute).toBe(true);
      expect(Number.isFinite(readMix(ctls, emptyAppState(), [1, 2], strips).get(s.key)!.gain)).toBe(false);
    }
  });
});

describe("patchbay", () => {
  test("lists all ports of the 18i20 and one link per connected sink", () => {
    const { ctls } = makeCtls();
    const g = patchGraph(ctls);
    const count = (list: { group: string }[], group: string) => list.filter((p) => p.group === group).length;
    expect(count(g.sources, "hwIn")).toBe(19);
    expect(count(g.sources, "pcmOut")).toBe(20);
    expect(count(g.sources, "mixOut")).toBe(12);
    expect(count(g.sinks, "hwOut")).toBe(20);
    expect(count(g.sinks, "pcmIn")).toBe(20);
    expect(count(g.sinks, "mixIn")).toBe(25);
    expect(new Set(g.links.map((l) => l.sink)).size).toBe(g.links.length);
    for (const l of g.links) expect(enumSrc(ctls, l.sink)).not.toEqual({ cat: "off", n: 0 });
  });

  test("connect and disconnect a sink", () => {
    const { ctls, apply } = makeCtls();
    const sink = N.adatOut(8);
    const before = enumSrc(ctls, sink);
    apply(patchWrite(ctls, sink, "PCM 20"));
    expect(enumSrc(ctls, sink)).toEqual({ cat: "pcm", n: 20 });
    expect(patchGraph(ctls).links).toContainEqual({ sink, source: "PCM 20" });
    expect(patchWrite(ctls, sink, "PCM 20")).toEqual([]);
    apply(patchWrite(ctls, sink, null));
    expect(enumSrc(ctls, sink)).toEqual({ cat: "off", n: 0 });
    expect(patchGraph(ctls).links.some((l) => l.sink === sink)).toBe(false);
    expect(before).toBeDefined();
  });
});

describe("i18n", () => {
  test("every locale has exactly the keys and placeholders of de", async () => {
    const { de } = await import("../src/lib/i18n/locales/de");
    const keys = Object.keys(de).sort();
    const holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const code of ["en", "fr", "it", "es", "ru", "pl", "ja", "ko", "zh"]) {
      const mod = await import(`../src/lib/i18n/locales/${code}.ts`);
      const dict = mod[code] as Record<string, string>;
      expect(Object.keys(dict).sort()).toEqual(keys);
      for (const k of keys) expect([code, k, holes(dict[k])]).toEqual([code, k, holes((de as Record<string, string>)[k])]);
    }
  });
});
