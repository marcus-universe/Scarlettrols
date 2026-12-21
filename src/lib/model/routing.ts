/**
 * Focusrite-Control model on top of the raw ALSA controls of the
 * Scarlett2 mixer driver (Scarlett 2nd–4th Gen, Clarett, Vocaster) and the
 * FCP driver (Scarlett 4th Gen 16i16/18i16/18i20). Pure functions only
 * (unit-tested against the demo state of every model).
 *
 * FCP names its controls differently ("Analogue 1 Playback Enum",
 * "Mixer 1 Capture Enum"); `canonicalName` maps them onto the Scarlett2
 * names used below, so the model only knows one naming scheme.
 * Counts (outputs, buses, mixer inputs …) always come from the controls.
 *
 * Hardware facts (scarlett2 driver, e.g. 18i20 Gen 3):
 *  - every routing sink is an enum control whose items are the sources
 *    "Off", "Analogue 1-9", "S/PDIF 1-2", "ADAT 1-8", "Mix A-L", "PCM 1-20"
 *  - sinks: "Analogue Output NN", "S/PDIF Output N", "ADAT Output N",
 *    "PCM NN Capture" (what the computer records) and "Mixer Input NN"
 *  - the mixer has 25 inputs and 12 mono buses (Mix A-L); every bus has
 *    one gain per input ("Mix X Input NN Playback Volume", -80…+12 dB)
 *  - a Focusrite-Control "Custom Mix" is a pair of buses; "Loopback" is a
 *    pair of PCM capture channels fed from such a mix
 */
import type { AppState, Control, StripMemory, Write } from "../types";
import type { FcMixer } from "./fcimport";

export interface Ctls {
  byName(name: string): Control | undefined;
  all(): readonly Control[];
}

// ───────────────────────── dB helpers ─────────────────────────

export function valueToDb(c: Control, v: number): number {
  if (c.dbMin == null || c.dbMax == null) return v;
  if (v <= c.min) return -Infinity;
  // DB_LINEAR (FCP mixer): value is proportional to amplitude, max = dbMax
  if (c.dbLinear) return c.dbMax + 20 * Math.log10(v / c.max);
  return c.dbMin + ((v - c.min) * (c.dbMax - c.dbMin)) / (c.max - c.min);
}

export function dbToValue(c: Control, db: number): number {
  if (c.dbMin == null || c.dbMax == null) return Math.round(db);
  if (!Number.isFinite(db) || db <= c.dbMin) return c.min;
  const v = c.dbLinear
    ? c.max * 10 ** ((db - c.dbMax) / 20)
    : c.min + ((db - c.dbMin) * (c.max - c.min)) / (c.dbMax - c.dbMin);
  return Math.max(c.min, Math.min(c.max, Math.round(v)));
}

export const dbToLin = (db: number) => (Number.isFinite(db) ? 10 ** (db / 20) : 0);
export const linToDb = (lin: number) => (lin > 1e-9 ? 20 * Math.log10(lin) : -Infinity);

export function formatDb(db: number, digits = 1): string {
  if (!Number.isFinite(db) || db <= -80) return "-∞";
  const s = db.toFixed(digits);
  return db > 0 ? `+${s}` : s;
}

/** Meter raw value (0…4095) → dBFS */
export const meterDb = (v: number) => (v > 0 ? 20 * Math.log10(v / 4095) : -Infinity);

// ───────────────────────── sources ─────────────────────────

export type SrcCat = "off" | "analogue" | "spdif" | "adat" | "dsp" | "mix" | "pcm";
export interface Src {
  cat: SrcCat;
  n: number; // 1-based; Mix A = 1
}

export const MIX_LETTERS = "ABCDEFGHIJKL";
const CAT_ORDER: SrcCat[] = ["analogue", "dsp", "spdif", "adat", "mix", "pcm", "off"];

export function parseSrc(item: string): Src {
  if (item.startsWith("Analogue ")) return { cat: "analogue", n: +item.slice(9) };
  if (item.startsWith("S/PDIF ")) return { cat: "spdif", n: +item.slice(7) };
  if (item.startsWith("ADAT ")) return { cat: "adat", n: +item.slice(5) };
  if (item.startsWith("DSP ")) return { cat: "dsp", n: +item.slice(4) };
  if (item.startsWith("PCM ")) return { cat: "pcm", n: +item.slice(4) };
  if (item.startsWith("Mix ")) return { cat: "mix", n: MIX_LETTERS.indexOf(item.slice(4)) + 1 };
  return { cat: "off", n: 0 };
}

export function srcItem(s: Src): string {
  switch (s.cat) {
    case "analogue":
      return `Analogue ${s.n}`;
    case "spdif":
      return `S/PDIF ${s.n}`;
    case "adat":
      return `ADAT ${s.n}`;
    case "dsp":
      return `DSP ${s.n}`;
    case "pcm":
      return `PCM ${s.n}`;
    case "mix":
      return `Mix ${MIX_LETTERS[s.n - 1]}`;
    default:
      return "Off";
  }
}

const CAT_LABEL: Record<SrcCat, string> = {
  analogue: "Analogue",
  spdif: "S/PDIF",
  adat: "ADAT",
  dsp: "DSP",
  mix: "Mix",
  pcm: "Playback",
  off: "Off",
};

/** Focusrite-Control style name ("Playback 3", "Analogue 1", "Talkback Mic") */
export function srcLabel(s: Src): string {
  if (s.cat === "off") return "Off";
  if (s.cat === "mix") return `Mix ${MIX_LETTERS[s.n - 1]}`;
  if (s.cat === "analogue" && s.n === 9) return "Talkback Mic";
  return `${CAT_LABEL[s.cat]} ${s.n}`;
}

/** "Playback 1-2" for a consecutive odd/even pair, else "A / B" */
export function pairLabel(a: Src, b: Src): string {
  if (a.cat === "off" && b.cat === "off") return "Off";
  if (a.cat === b.cat && a.cat !== "mix" && a.n % 2 === 1 && b.n === a.n + 1) {
    return `${CAT_LABEL[a.cat]} ${a.n}-${b.n}`;
  }
  return `${srcLabel(a)} / ${srcLabel(b)}`;
}

/** key of an input channel in AppState.names */
export const inKey = (s: Src) => `in:${s.cat}:${s.n}`;

/** Display name for one or two channels: custom names win, pairs share one name. */
export function nameOf(names: Record<string, string>, keys: string[], fallback: string): string {
  const n = keys.map((k) => names[k]?.trim()).filter(Boolean) as string[];
  if (!n.length) return fallback;
  if (n.length === 1 || n.every((x) => x === n[0])) return n[0];
  return n.join(" / ");
}

export const sameSrc = (a: Src, b: Src) => a.cat === b.cat && a.n === b.n;
const cmpSrc = (a: Src, b: Src) => CAT_ORDER.indexOf(a.cat) - CAT_ORDER.indexOf(b.cat) || a.n - b.n;

// ───────────────────────── control names ─────────────────────────

const p2 = (n: number) => String(n).padStart(2, "0");

/**
 * Scarlett2 name for an FCP control name, or null if the name already is one.
 * FCP: "Analogue 1 Playback Enum", "S/PDIF 1 Playback Enum", "ADAT 1 Playback Enum",
 * "Mixer 1 Capture Enum", "PCM 1 Capture Enum", "Analogue 1 Playback Volume".
 */
export function canonicalName(name: string): string | null {
  let m: RegExpExecArray | null;
  if ((m = /^Analogue (\d+) Playback Enum$/.exec(name))) return `Analogue Output ${p2(+m[1])} Playback Enum`;
  if ((m = /^S\/PDIF (\d+) Playback Enum$/.exec(name))) return `S/PDIF Output ${+m[1]} Playback Enum`;
  if ((m = /^ADAT (\d+) Playback Enum$/.exec(name))) return `ADAT Output ${+m[1]} Playback Enum`;
  if ((m = /^Mixer (\d+) Capture Enum$/.exec(name))) return `Mixer Input ${p2(+m[1])} Capture Enum`;
  if ((m = /^PCM (\d) Capture Enum$/.exec(name))) return `PCM ${p2(+m[1])} Capture Enum`;
  if ((m = /^Analogue (\d+) Playback Volume$/.exec(name))) return `Line ${p2(+m[1])} Playback Volume`;
  return null;
}

/** name → index into `list`, including the canonical aliases of FCP names */
export function indexByName(list: readonly Control[]): Map<string, number> {
  const map = new Map<string, number>();
  list.forEach((c, i) => map.set(c.name, i));
  list.forEach((c, i) => {
    const alias = canonicalName(c.name);
    if (alias && !map.has(alias)) map.set(alias, i);
  });
  return map;
}

/** Ctls over a plain list (tests, tools) */
export function ctlsOf(list: Control[]): Ctls {
  const idx = indexByName(list);
  return {
    byName: (n) => {
      const i = idx.get(n);
      return i === undefined ? undefined : list[i];
    },
    all: () => list,
  };
}

const canon = (name: string) => canonicalName(name) ?? name;

export const N = {
  analogueOut: (n: number) => `Analogue Output ${p2(n)} Playback Enum`,
  spdifOut: (n: number) => `S/PDIF Output ${n} Playback Enum`,
  adatOut: (n: number) => `ADAT Output ${n} Playback Enum`,
  pcmIn: (n: number) => `PCM ${p2(n)} Capture Enum`,
  mixerIn: (n: number) => `Mixer Input ${p2(n)} Capture Enum`,
  mixGain: (bus: number, input: number) => `Mix ${MIX_LETTERS[bus - 1]} Input ${p2(input)} Playback Volume`,
  lineMute: (n: number) => `Line ${p2(n)} Mute Playback Switch`,
  lineVolCtl: (n: number) => `Line Out ${p2(n)} Volume Control Playback Enum`,
  talkbackMix: (bus: number) => `Talkback Mix ${MIX_LETTERS[bus - 1]} Playback Switch`,
  masterHw: "Master HW Playback Volume",
  mute: "Mute Playback Switch",
  dim: "Dim Playback Switch",
  talkback: "Talkback Playback Enum",
  speakerSwitching: "Speaker Switching Playback Enum",
  clock: "Clock Source Clock Source",
  sync: "Sync Status",
  digitalIo: "Digital I/O Mode Capture Enum",
  phantomPersist: "Phantom Power Persistence Capture Switch",
  meter: "Level Meter",
  firmware: "Firmware Version",
  lineInLevel: (n: number) => `Line In ${n} Level Capture Enum`,
  lineInAir: (n: number) => `Line In ${n} Air Capture Switch`,
  lineInPad: (n: number) => `Line In ${n} Pad Capture Switch`,
  /** 4th Gen / Vocaster: "Off" | "Presence" | "Presence + Drive" */
  lineInAirEnum: (n: number) => `Line In ${n} Air Capture Enum`,
  lineInGain: (n: number) => `Line In ${n} Gain Capture Volume`,
  lineInAutogain: (n: number) => `Line In ${n} Autogain Capture Switch`,
  lineInAutogainStatus: (n: number) => `Line In ${n} Autogain Status Capture Enum`,
  lineInSafe: (n: number) => `Line In ${n} Safe Capture Switch`,
  lineInMute: (n: number) => `Line In ${n} Mute Capture Switch`,
  /** per-input phantom power (4th Gen, Vocaster, Solo) */
  lineInPhantom: (n: number) => `Line In ${n} Phantom Power Capture Switch`,
  dspIn: (n: number) => `DSP Input ${n} Capture Enum`,
  /** small interfaces: Switch (Solo) or Enum Off/Mono/Stereo (2i2) */
  directMonitorSwitch: "Direct Monitor Playback Switch",
  directMonitorEnum: "Direct Monitor Playback Enum",
};

/** "Line 01 (Monitor 1 L) Playback Volume" or "Line 05 Playback Volume" */
export function lineVolume(ctls: Ctls, n: number): Control | undefined {
  const prefix = `Line ${p2(n)} `;
  return ctls.all().find((c) => {
    const name = canon(c.name);
    return name.startsWith(prefix) && name.endsWith(" Playback Volume");
  });
}

/** number of controls whose (canonical) name matches */
export function countMatching(ctls: Ctls, re: RegExp): number {
  return ctls.all().filter((c) => re.test(canon(c.name))).length;
}

export function enumSrc(ctls: Ctls, name: string): Src {
  const c = ctls.byName(name);
  if (!c || c.kind !== "enum") return { cat: "off", n: 0 };
  return parseSrc(c.items[c.values[0]] ?? "Off");
}

export function enumWrite(ctls: Ctls, name: string, item: string): Write | null {
  const c = ctls.byName(name);
  if (!c) return null;
  const idx = c.items.indexOf(item);
  if (idx < 0) return null;
  return { numid: c.numid, values: [idx] };
}

export function valueWrite(ctls: Ctls, name: string, value: number): Write | null {
  const c = ctls.byName(name);
  return c ? { numid: c.numid, values: [value] } : null;
}

/** Drop writes that would not change anything. */
export function diffWrites(ctls: Ctls, writes: (Write | null)[]): Write[] {
  const byNumid = new Map(ctls.all().map((c) => [c.numid, c]));
  const merged = new Map<number, number[]>();
  for (const w of writes) if (w) merged.set(w.numid, w.values);
  const out: Write[] = [];
  for (const [numid, values] of merged) {
    const c = byNumid.get(numid);
    if (!c || values.some((v, i) => c.values[i] !== v)) out.push({ numid, values });
  }
  return out;
}

// ───────────────────────── device layout ─────────────────────────

export interface Layout {
  analogueOuts: number;
  spdifOuts: number;
  adatOuts: number;
  pcmIns: number;
  mixerIns: number;
  dspIns: number;
  buses: number;
  hasTalkback: boolean;
  /** routable sources by category (from the routing enum items) */
  sources: { analogue: number; spdif: number; adat: number; dsp: number; pcm: number };
  /** analogue source that is the talkback mic (18i20), else null */
  talkbackInput: number | null;
  /** analogue inputs with preamp/level controls */
  analogueInputs: number[];
  /** mixer inputs usable for strips (talkback reserves the last one) */
  stripSlots: number;
  meter: {
    analogueOut: (n: number) => number;
    spdifOut: (n: number) => number;
    adatOut: (n: number) => number;
    mixerIn: (n: number) => number;
    dspIn: (n: number) => number;
    pcmIn: (n: number) => number;
  };
}

/** highest channel number per category among the items of a routing enum */
function sourceCounts(items: readonly string[]): Layout["sources"] {
  const out = { analogue: 0, spdif: 0, adat: 0, dsp: 0, pcm: 0 };
  for (const it of items) {
    const s = parseSrc(it);
    if (s.cat in out) out[s.cat as keyof typeof out] = Math.max(out[s.cat as keyof typeof out], s.n);
  }
  return out;
}

/**
 * Meter index lookup. FCP labels every meter ("Sink Analogue 1",
 * "Sink Mixer 1" …); without labels the driver orders meters like the
 * routing sinks: HW outputs (analogue, S/PDIF, ADAT), mixer inputs, DSP
 * inputs, PCM inputs (as alsa-scarlett-gui does).
 */
function meterMap(ctls: Ctls, counts: { analogueOuts: number; spdifOuts: number; adatOuts: number; mixerIns: number; dspIns: number }): Layout["meter"] {
  const labels = ctls.byName(N.meter)?.labels;
  if (labels?.length) {
    const idx = new Map(labels.map((l, i) => [l.toLowerCase(), i]));
    const find = (...names: string[]) => names.map((n) => idx.get(n.toLowerCase())).find((i) => i !== undefined) ?? -1;
    return {
      analogueOut: (n) => find(`Sink Analogue ${n}`, `Analogue Output ${n}`),
      spdifOut: (n) => find(`Sink S/PDIF ${n}`, `S/PDIF Output ${n}`),
      adatOut: (n) => find(`Sink ADAT ${n}`, `ADAT Output ${n}`),
      mixerIn: (n) => find(`Sink Mixer ${n}`, `Sink Mix ${n}`, `Mixer Input ${n}`),
      dspIn: (n) => find(`Sink DSP ${n}`, `DSP Input ${n}`),
      pcmIn: (n) => find(`Sink PCM ${n}`, `PCM Input ${n}`),
    };
  }
  const { analogueOuts, spdifOuts, adatOuts, mixerIns, dspIns } = counts;
  const hw = analogueOuts + spdifOuts + adatOuts;
  return {
    analogueOut: (n) => n - 1,
    spdifOut: (n) => analogueOuts + n - 1,
    adatOut: (n) => analogueOuts + spdifOuts + n - 1,
    mixerIn: (n) => hw + n - 1,
    dspIn: (n) => hw + mixerIns + n - 1,
    pcmIn: (n) => hw + mixerIns + dspIns + n - 1,
  };
}

export function layout(ctls: Ctls): Layout {
  const analogueOuts = countMatching(ctls, /^Analogue Output \d+ Playback Enum$/);
  const spdifOuts = countMatching(ctls, /^S\/PDIF Output \d+ Playback Enum$/);
  const adatOuts = countMatching(ctls, /^ADAT Output \d+ Playback Enum$/);
  const pcmIns = countMatching(ctls, /^PCM \d+ Capture Enum$/);
  const mixerIns = countMatching(ctls, /^Mixer Input \d+ Capture Enum$/);
  const dspIns = countMatching(ctls, /^DSP Input \d+ Capture Enum$/);
  const buses = countMatching(ctls, /^Mix [A-L] Input 01 Playback Volume$/);
  // Gen 3 18i20: "Talkback Playback Enum"; Gen 4 18i20: "Talkback Enable Playback Switch"
  const hasTalkback = !!(ctls.byName(N.talkback) ?? ctls.byName("Talkback Enable Playback Switch"));
  const firstSink = ctls.byName(N.analogueOut(1)) ?? ctls.byName(N.mixerIn(1)) ?? ctls.byName(N.pcmIn(1));
  const sources = sourceCounts(firstSink?.items ?? []);
  const talkbackInput = hasTalkback && sources.analogue > 1 ? sources.analogue : null;
  const analogueInputs: number[] = [];
  for (let n = 1; n <= 32; n++) {
    if (
      ctls.byName(N.lineInLevel(n)) ||
      ctls.byName(N.lineInAir(n)) ||
      ctls.byName(N.lineInAirEnum(n)) ||
      ctls.byName(N.lineInPad(n)) ||
      ctls.byName(N.lineInGain(n))
    )
      analogueInputs.push(n);
  }
  return {
    analogueOuts,
    spdifOuts,
    adatOuts,
    pcmIns,
    mixerIns,
    dspIns,
    buses,
    hasTalkback,
    sources,
    talkbackInput,
    analogueInputs,
    stripSlots: hasTalkback ? mixerIns - 1 : mixerIns,
    meter: meterMap(ctls, { analogueOuts, spdifOuts, adatOuts, mixerIns, dspIns }),
  };
}

// ───────────────────────── outputs ─────────────────────────

export type OutputIcon = "speakers" | "line" | "headphones" | "spdif" | "adat" | "loopback";
export type OutputKind = "monitor" | "analogue" | "digital" | "loopback";

export interface OutputDef {
  id: string;
  label: string;
  /** label of each channel when shown in mono */
  channelLabels: string[];
  icon: OutputIcon;
  kind: OutputKind;
  sinks: string[];
  /** analogue line numbers (volume/mute), empty for digital */
  lines: number[];
  meters: number[];
  /** AppState.names keys of its channels */
  nameKeys: string[];
}

/**
 * Capture pair used for the first loopback when none is set up: PCM 9-10 on
 * the 18i20 Gen 3 (as Focusrite Control does), else the last pair. Null if
 * the interface has no mixer or too few capture channels.
 */
export function defaultLoopback(ctls: Ctls): [number, number] | null {
  const L = layout(ctls);
  if (!L.buses || L.pcmIns < 4) return null;
  if (L.pcmIns === 20 && L.mixerIns === 25) return [9, 10];
  const last = L.pcmIns % 2 ? L.pcmIns - 1 : L.pcmIns;
  return [last - 1, last];
}

/** configured loopbacks (only those whose capture channels exist) */
export function loopbacks(app: AppState, ctls: Ctls): { id: string; pcm: [number, number] }[] {
  const exists = (lb: { pcm: [number, number] }) => lb.pcm.every((p) => ctls.byName(N.pcmIn(p)));
  if (app.loopbacks.length) return app.loopbacks.filter(exists);
  const def = defaultLoopback(ctls);
  return def ? [{ id: "loopback1", pcm: def }] : [];
}

/**
 * Scarlett 4th Gen 16i16/18i16/18i20 (FCP): an analogue output that belongs
 * to the active monitor group (Main, or Alt while switched to Alt) takes its
 * source from the group's source control instead of its own routing enum.
 */
export function monitorGroupSink(ctls: Ctls, n: number): string | null {
  const alt = !!ctls.byName("Speaker Switching Alt Playback Switch")?.values[0];
  const group = alt ? "Alt" : "Main";
  const member = ctls.byName(`${group} Group Output ${n} Playback Switch`);
  const source = `${group} Group Output ${n} Source Playback Enum`;
  return member?.values[0] && ctls.byName(source) ? source : null;
}

/** routing control that feeds analogue output n */
export const analogueSink = (ctls: Ctls, n: number) => monitorGroupSink(ctls, n) ?? N.analogueOut(n);

export function outputDefs(ctls: Ctls, app: AppState): OutputDef[] {
  const L = layout(ctls);
  const defs: OutputDef[] = [];
  for (let n = 1; n < L.analogueOuts; n += 2) {
    const name = lineVolume(ctls, n)?.name ?? "";
    const icon: OutputIcon = n === 1 ? "speakers" : name.includes("Headphones") ? "headphones" : "line";
    defs.push({
      id: `out${n}`,
      label: n === 1 ? "Monitor Outputs 1-2" : `Line Outputs ${n}-${n + 1}`,
      channelLabels: n === 1 ? ["Monitor Output 1", "Monitor Output 2"] : [`Line Output ${n}`, `Line Output ${n + 1}`],
      icon,
      kind: n === 1 ? "monitor" : "analogue",
      sinks: [analogueSink(ctls, n), analogueSink(ctls, n + 1)],
      lines: [n, n + 1],
      meters: [L.meter.analogueOut(n), L.meter.analogueOut(n + 1)],
      nameKeys: [`out:analogue:${n}`, `out:analogue:${n + 1}`],
    });
  }
  for (let n = 1; n < L.spdifOuts; n += 2) {
    defs.push({
      id: `spdif${n}`,
      label: `S/PDIF Outputs ${n}-${n + 1}`,
      channelLabels: [`S/PDIF Output ${n}`, `S/PDIF Output ${n + 1}`],
      icon: "spdif",
      kind: "digital",
      sinks: [N.spdifOut(n), N.spdifOut(n + 1)],
      lines: [],
      meters: [L.meter.spdifOut(n), L.meter.spdifOut(n + 1)],
      nameKeys: [`out:spdif:${n}`, `out:spdif:${n + 1}`],
    });
  }
  for (let n = 1; n < L.adatOuts; n += 2) {
    defs.push({
      id: `adat${n}`,
      label: `ADAT Outputs ${n}-${n + 1}`,
      channelLabels: [`ADAT Output ${n}`, `ADAT Output ${n + 1}`],
      icon: "adat",
      kind: "digital",
      sinks: [N.adatOut(n), N.adatOut(n + 1)],
      lines: [],
      meters: [L.meter.adatOut(n), L.meter.adatOut(n + 1)],
      nameKeys: [`out:adat:${n}`, `out:adat:${n + 1}`],
    });
  }
  loopbacks(app, ctls).forEach((lb, i) => {
    const a = 2 * i + 1;
    defs.push({
      id: lb.id,
      label: `Loopback ${a}-${a + 1}`,
      channelLabels: [`Loopback ${a}`, `Loopback ${a + 1}`],
      icon: "loopback",
      kind: "loopback",
      sinks: [N.pcmIn(lb.pcm[0]), N.pcmIn(lb.pcm[1])],
      lines: [],
      meters: [L.meter.pcmIn(lb.pcm[0]), L.meter.pcmIn(lb.pcm[1])],
      nameKeys: [`out:loopback:${a}`, `out:loopback:${a + 1}`],
    });
  });
  return defs;
}

/** One selectable target in the output list: a stereo pair or one mono channel. */
export interface OutputGroup {
  key: string;
  def: OutputDef;
  label: string;
  sinks: string[];
  lines: number[];
  meters: number[];
  nameKeys: string[];
}

export function outputGroups(def: OutputDef, stereo: boolean): OutputGroup[] {
  if (stereo)
    return [{ key: def.id, def, label: def.label, sinks: def.sinks, lines: def.lines, meters: def.meters, nameKeys: def.nameKeys }];
  return def.sinks.map((sink, i) => ({
    key: `${def.id}:${i}`,
    def,
    label: def.channelLabels[i],
    sinks: [sink],
    lines: def.lines.length ? [def.lines[i]] : [],
    meters: [def.meters[i]],
    nameKeys: [def.nameKeys[i]],
  }));
}

export type GroupSource =
  | { type: "off" }
  | { type: "mix"; buses: number[] }
  | { type: "direct"; srcs: Src[] };

export function groupSource(ctls: Ctls, g: OutputGroup): GroupSource {
  const srcs = g.sinks.map((s) => enumSrc(ctls, s));
  if (srcs.every((s) => s.cat === "off")) return { type: "off" };
  if (srcs.every((s) => s.cat === "mix") && new Set(srcs.map((s) => s.n)).size === srcs.length) {
    return { type: "mix", buses: srcs.map((s) => s.n) };
  }
  return { type: "direct", srcs };
}

/** What the user picked in an output's source menu. */
export type Choice = { type: "off" } | { type: "mix" } | { type: "direct"; srcs: Src[] };

export function groupSourceLabel(src: GroupSource): string {
  if (src.type === "off") return "Off";
  if (src.type === "mix") return "Custom Mix";
  return src.srcs.length === 2 ? pairLabel(src.srcs[0], src.srcs[1]) : srcLabel(src.srcs[0]);
}

/** Every sink that can carry a mix bus (HW outputs + PCM capture). */
export function busSinks(ctls: Ctls): string[] {
  const L = layout(ctls);
  const out: string[] = [];
  for (let n = 1; n <= L.analogueOuts; n++) out.push(N.analogueOut(n));
  for (let n = 1; n <= L.spdifOuts; n++) out.push(N.spdifOut(n));
  for (let n = 1; n <= L.adatOuts; n++) out.push(N.adatOut(n));
  for (let n = 1; n <= L.analogueOuts; n++) {
    const g = monitorGroupSink(ctls, n);
    if (g) out.push(g);
  }
  for (let n = 1; n <= L.dspIns; n++) out.push(N.dspIn(n));
  for (let n = 1; n <= L.pcmIns; n++) out.push(N.pcmIn(n));
  return out;
}

export function usedBuses(ctls: Ctls, except: string[] = []): Set<number> {
  const used = new Set<number>();
  for (const sink of busSinks(ctls)) {
    if (except.includes(sink)) continue;
    const s = enumSrc(ctls, sink);
    if (s.cat === "mix") used.add(s.n);
  }
  return used;
}

/** Free buses for a new custom mix (a stereo pair A/B, C/D … or one bus). */
export function allocBuses(ctls: Ctls, count: 1 | 2, except: string[] = []): number[] | null {
  const used = usedBuses(ctls, except);
  const total = layout(ctls).buses;
  if (count === 2) {
    for (let b = 1; b < total; b += 2) if (!used.has(b) && !used.has(b + 1)) return [b, b + 1];
    return null;
  }
  // mono: prefer a bus whose partner is already taken, so pairs stay free
  for (let b = 1; b <= total; b++) {
    const partner = b % 2 ? b + 1 : b - 1;
    if (!used.has(b) && used.has(partner)) return [b];
  }
  for (let b = total; b >= 1; b--) if (!used.has(b)) return [b];
  return null;
}

export function freeMixCount(ctls: Ctls): number {
  const used = usedBuses(ctls);
  const total = layout(ctls).buses;
  let n = 0;
  for (let b = 1; b < total; b += 2) if (!used.has(b) && !used.has(b + 1)) n++;
  return n;
}

/** Writes that route a group directly from sources (or Off). */
export function routeDirect(ctls: Ctls, g: OutputGroup, srcs: Src[]): Write[] {
  return diffWrites(
    ctls,
    g.sinks.map((sink, i) => enumWrite(ctls, sink, srcItem(srcs[i] ?? srcs[0] ?? { cat: "off", n: 0 }))),
  );
}

/**
 * Writes that give a group its own Custom Mix. A freshly allocated mix
 * starts empty, except that a strip carrying the group's previous direct
 * source is put at 0 dB so the output keeps sounding the same.
 */
export function routeCustomMix(ctls: Ctls, g: OutputGroup): Write[] | null {
  const current = groupSource(ctls, g);
  if (current.type === "mix") return [];
  const buses = allocBuses(ctls, g.sinks.length as 1 | 2, g.sinks);
  if (!buses) return null;
  const writes: (Write | null)[] = [];
  const L = layout(ctls);
  for (const bus of buses) for (let i = 1; i <= L.mixerIns; i++) writes.push(valueWrite(ctls, N.mixGain(bus, i), 0));
  if (current.type === "direct") {
    const strip = stripsOf(ctls).find(
      (s) => s.srcs.length === current.srcs.length && s.srcs.every((x, i) => sameSrc(x, current.srcs[i])),
    );
    if (strip) writes.push(...stripWrites(ctls, buses, strip, 0, 0, false));
  }
  g.sinks.forEach((sink, i) => writes.push(enumWrite(ctls, sink, srcItem({ cat: "mix", n: buses[i] }))));
  return diffWrites(ctls, writes);
}

// ───────────────────────── mixer strips ─────────────────────────

export interface Strip {
  key: string;
  slots: number[];
  srcs: Src[];
  stereo: boolean;
  label: string;
  /** label without custom name ("Playback 1-2") */
  defaultLabel: string;
  /** AppState.names keys of its channels */
  nameKeys: string[];
  section: "hw" | "daw";
  meters: number[];
}

export function stripsOf(ctls: Ctls, names: Record<string, string> = {}): Strip[] {
  const L = layout(ctls);
  const out: Strip[] = [];
  for (let i = 1; i <= L.stripSlots; i++) {
    const s = enumSrc(ctls, N.mixerIn(i));
    if (s.cat === "off") continue;
    const t = i < L.stripSlots ? enumSrc(ctls, N.mixerIn(i + 1)) : { cat: "off" as SrcCat, n: 0 };
    const pair = s.cat !== "mix" && s.cat === t.cat && s.n % 2 === 1 && t.n === s.n + 1;
    const slots = pair ? [i, i + 1] : [i];
    const srcs = pair ? [s, t] : [s];
    const key = `s${i}`;
    const defaultLabel = pair ? pairLabel(s, t) : srcLabel(s);
    const nameKeys = srcs.map(inKey);
    out.push({
      key,
      slots,
      srcs,
      stereo: pair,
      label: nameOf(names, nameKeys, defaultLabel),
      defaultLabel,
      nameKeys,
      section: s.cat === "pcm" ? "daw" : "hw",
      meters: slots.map((x) => L.meter.mixerIn(x)),
    });
    if (pair) i++;
  }
  return out.sort((a, b) => cmpSrc(a.srcs[0], b.srcs[0]));
}

/** Free mixer input slots (talkback slot excluded). */
export function freeSlots(ctls: Ctls): number[] {
  const L = layout(ctls);
  const free: number[] = [];
  for (let i = 1; i <= L.stripSlots; i++) if (enumSrc(ctls, N.mixerIn(i)).cat === "off") free.push(i);
  return free;
}

/** Writes that add a strip for the given sources (1 or 2 consecutive slots). */
export function addStrip(ctls: Ctls, srcs: Src[]): Write[] | null {
  const free = freeSlots(ctls);
  let slots: number[] | undefined;
  if (srcs.length === 2) {
    const i = free.find((s) => free.includes(s + 1));
    if (i !== undefined) slots = [i, i + 1];
  } else if (free.length) {
    // prefer a slot that does not break up a pair of free slots
    slots = [free.find((s) => !free.includes(s + 1) && !free.includes(s - 1)) ?? free[free.length - 1]];
  }
  if (!slots) return null;
  const L = layout(ctls);
  const writes: (Write | null)[] = [];
  // a new strip starts silent in every mix
  for (const slot of slots) for (let b = 1; b <= L.buses; b++) writes.push(valueWrite(ctls, N.mixGain(b, slot), 0));
  slots.forEach((slot, i) => writes.push(enumWrite(ctls, N.mixerIn(slot), srcItem(srcs[i]))));
  return diffWrites(ctls, writes);
}

/** Writes that remove a strip from the mixer (all mixes). */
export function removeStrip(ctls: Ctls, strip: Strip): Write[] {
  const L = layout(ctls);
  const writes: (Write | null)[] = [];
  for (const slot of strip.slots) {
    for (let b = 1; b <= L.buses; b++) writes.push(valueWrite(ctls, N.mixGain(b, slot), 0));
    writes.push(enumWrite(ctls, N.mixerIn(slot), "Off"));
  }
  return diffWrites(ctls, writes);
}

/** Is a source already in the mixer? */
export function stripHas(strips: Strip[], s: Src): boolean {
  return strips.some((st) => st.srcs.some((x) => sameSrc(x, s)));
}

// ───────────────────────── gain / pan ─────────────────────────
//
// mono strip → stereo mix: -3 dB constant-power pan law
// stereo strip → stereo mix: balance (L→L bus, R→R bus, no cross feed)
// any strip → mono mix: gain, stereo strips summed at -3 dB each

const SQRT1_2 = Math.SQRT1_2;

/** linear gains [slot][bus] for gain (dB) and pan (-1…1) */
export function panMatrix(channels: number, buses: number, gainDb: number, pan: number): number[][] {
  const g = dbToLin(gainDb);
  if (buses === 1) return Array.from({ length: channels }, () => [channels === 2 ? g * SQRT1_2 : g]);
  if (channels === 1) {
    const th = ((pan + 1) * Math.PI) / 4;
    return [[g * Math.cos(th), g * Math.sin(th)]];
  }
  const l = pan > 0 ? 1 - pan : 1;
  const r = pan < 0 ? 1 + pan : 1;
  return [
    [g * l, 0],
    [0, g * r],
  ];
}

/** inverse of panMatrix */
export function readPan(m: number[][], channels: number, buses: number): { gain: number; pan: number } {
  if (buses === 1) {
    const a = Math.max(...m.map((r) => r[0]));
    return { gain: linToDb(channels === 2 ? a / SQRT1_2 : a), pan: 0 };
  }
  if (channels === 1) {
    const [l, r] = m[0];
    const g = Math.hypot(l, r);
    if (g <= 1e-9) return { gain: -Infinity, pan: 0 };
    return { gain: linToDb(g), pan: Math.atan2(r, l) / (Math.PI / 4) - 1 };
  }
  const l = m[0][0];
  const r = m[1][1];
  const g = Math.max(l, r);
  if (g <= 1e-9) return { gain: -Infinity, pan: 0 };
  return { gain: linToDb(g), pan: l >= r ? r / l - 1 : 1 - l / r };
}

export function stripWrites(
  ctls: Ctls,
  buses: number[],
  strip: Strip,
  gainDb: number,
  pan: number,
  silenced: boolean,
): (Write | null)[] {
  const m = panMatrix(strip.slots.length, buses.length, silenced ? -Infinity : gainDb, pan);
  const out: (Write | null)[] = [];
  strip.slots.forEach((slot, i) =>
    buses.forEach((bus, j) => {
      const c = ctls.byName(N.mixGain(bus, slot));
      if (c) out.push({ numid: c.numid, values: [dbToValue(c, linToDb(m[i][j]))] });
    }),
  );
  return out;
}

export function hwStripMix(ctls: Ctls, buses: number[], strip: Strip): { gain: number; pan: number } {
  const m = strip.slots.map((slot) =>
    buses.map((bus) => {
      const c = ctls.byName(N.mixGain(bus, slot));
      return c ? dbToLin(valueToDb(c, c.values[0])) : 0;
    }),
  );
  return readPan(m, strip.slots.length, buses.length);
}

export interface StripMix {
  gain: number;
  pan: number;
  mute: boolean;
  solo: boolean;
  /** silenced by mute or by another strip's solo */
  silenced: boolean;
}

export const mixKey = (buses: number[]) => buses.map((b) => MIX_LETTERS[b - 1]).join("");
const memKey = (buses: number[], strip: Strip) => `${mixKey(buses)}|${strip.key}`;

export function readMix(ctls: Ctls, app: AppState, buses: number[], strips: Strip[]): Map<string, StripMix> {
  const anySolo = strips.some((s) => app.strips[memKey(buses, s)]?.solo);
  const out = new Map<string, StripMix>();
  for (const s of strips) {
    const mem = app.strips[memKey(buses, s)];
    const mute = !!mem?.mute;
    const solo = !!mem?.solo;
    const silenced = mute || (anySolo && !solo);
    const hw = hwStripMix(ctls, buses, s);
    // the remembered gain only wins while the hardware really is silent;
    // otherwise someone changed it elsewhere (e.g. alsamixer) → trust HW
    const useMem = silenced && mem && !Number.isFinite(hw.gain);
    out.set(s.key, {
      gain: useMem ? mem.gain : hw.gain,
      pan: useMem ? mem.pan : hw.pan,
      mute,
      solo,
      silenced,
    });
  }
  return out;
}

/**
 * Mute/solo memory from a Focusrite Control setup file. Only for strips
 * whose source matches the file and which really are silent in the hardware
 * (FC writes -inf for a muted strip; the gain it restores lives in the file).
 */
export function fcMixMemory(ctls: Ctls, strips: Strip[], fc: FcMixer): Record<string, StripMemory> {
  const out: Record<string, StripMemory> = {};
  const fcSrc = (slot: number) => parseSrc((fc.sources[slot] ?? "").replace(/^Playback /, "PCM "));
  const leftOf = (slot: number) => Number(Object.keys(fc.rights).find((l) => fc.rights[+l] === slot) ?? 0);
  for (const mix of fc.mixes) {
    for (const s of strips) {
      const slot = s.slots[0];
      let e = mix.entries.find((x) => x.slot === slot);
      let pan = e?.pan ?? 0;
      if (!e) {
        // right half of an FC stereo strip that we show as a separate mono strip
        const l = leftOf(slot);
        e = l ? mix.entries.find((x) => x.slot === l) : undefined;
        pan = 1;
      } else if (s.slots.length === 1 && fc.rights[slot] && mix.buses.length === 2) {
        pan = -1; // left half of an FC stereo strip, shown as mono
      }
      if (!e || !(e.mute || e.solo)) continue;
      if (!sameSrc(fcSrc(slot), s.srcs[0])) continue;
      if (s.slots.some((sl) => !mix.buses.every((b) => ctls.byName(N.mixGain(b, sl))))) continue;
      if (Number.isFinite(hwStripMix(ctls, mix.buses, s).gain)) continue;
      out[memKey(mix.buses, s)] = {
        mute: e.mute || undefined,
        solo: e.solo || undefined,
        gain: Math.max(e.gain, -80),
        pan: s.slots.length === 2 && mix.buses.length === 2 ? e.pan : pan,
      };
    }
  }
  return out;
}

/**
 * Change one strip of one mix (gain, pan, mute, solo) and compute the
 * hardware writes for the whole mix (solo affects all strips).
 */
export function changeMix(
  ctls: Ctls,
  app: AppState,
  buses: number[],
  strips: Strip[],
  stripKey: string,
  patch: Partial<Pick<StripMix, "gain" | "pan" | "mute" | "solo">>,
): { writes: Write[]; strips: Record<string, StripMemory> } {
  const view = readMix(ctls, app, buses, strips);
  const target = view.get(stripKey);
  if (target) Object.assign(target, patch);
  const anySolo = [...view.values()].some((v) => v.solo);
  const mem = { ...app.strips };
  const writes: (Write | null)[] = [];
  for (const s of strips) {
    const v = view.get(s.key)!;
    const silenced = v.mute || (anySolo && !v.solo);
    const k = memKey(buses, s);
    if (v.mute || v.solo || silenced) mem[k] = { mute: v.mute || undefined, solo: v.solo || undefined, gain: v.gain, pan: v.pan };
    else delete mem[k];
    writes.push(...stripWrites(ctls, buses, s, v.gain, v.pan, silenced));
  }
  return { writes: diffWrites(ctls, writes), strips: mem };
}

// ───────────────────────── analogue output volume ─────────────────────────

export function isHwControlled(ctls: Ctls, line: number): boolean {
  const c = ctls.byName(N.lineVolCtl(line));
  return !!c && c.items[c.values[0]] === "HW";
}

export type MonitorControls = "1-2" | "1-4" | "1-6" | "1-8" | "all" | "none" | "custom";
export const MONITOR_CHOICES: Exclude<MonitorControls, "custom">[] = ["1-2", "1-4", "1-6", "1-8", "all", "none"];

export function monitorControls(ctls: Ctls): MonitorControls {
  const n = layout(ctls).analogueOuts;
  const hw = Array.from({ length: n }, (_, i) => isHwControlled(ctls, i + 1));
  const k = hw.indexOf(false) === -1 ? n : hw.indexOf(false);
  if (hw.slice(k).some(Boolean)) return "custom";
  if (k === 0) return "none";
  if (k === n) return "all";
  return ([2, 4, 6, 8].includes(k) ? `1-${k}` : "custom") as MonitorControls;
}

export function setMonitorControls(ctls: Ctls, choice: Exclude<MonitorControls, "custom">): Write[] {
  const n = layout(ctls).analogueOuts;
  const k = choice === "all" ? n : choice === "none" ? 0 : +choice.split("-")[1];
  const writes: (Write | null)[] = [];
  for (let line = 1; line <= n; line++) writes.push(enumWrite(ctls, N.lineVolCtl(line), line <= k ? "HW" : "SW"));
  return diffWrites(ctls, writes);
}

// ───────────────────────── loopback ─────────────────────────

/**
 * Move a loopback to other PCM capture channels. The channels it gives
 * up get back whatever source they had before it took them over.
 */
export function moveLoopback(
  ctls: Ctls,
  app: AppState,
  id: string,
  pcm: [number, number],
): { writes: Write[]; app: AppState } | { error: string } {
  const L = layout(ctls);
  const lbs = loopbacks(app, ctls);
  const lb = lbs.find((l) => l.id === id);
  if (!lb) return { error: "error.unknownLoopback" };
  if (pcm[0] < 1 || pcm[1] > L.pcmIns || pcm[1] !== pcm[0] + 1) return { error: "error.invalidChannels" };
  const taken = lbs.filter((l) => l.id !== id).flatMap((l) => l.pcm);
  if (pcm.some((p) => taken.includes(p))) return { error: "error.loopbackTaken" };

  const displaced = { ...app.displaced };
  const carried = lb.pcm.map((p) => ctls.byName(N.pcmIn(p))?.items[ctls.byName(N.pcmIn(p))!.values[0]] ?? "Off");
  const writes: (Write | null)[] = [];
  // release old channels
  for (const p of lb.pcm) {
    if (pcm.includes(p)) continue;
    const sink = N.pcmIn(p);
    writes.push(enumWrite(ctls, sink, displaced[sink] ?? "Off"));
    delete displaced[sink];
  }
  // take new channels
  pcm.forEach((p, i) => {
    const sink = N.pcmIn(p);
    if (!lb.pcm.includes(p) && !(sink in displaced)) {
      const c = ctls.byName(sink);
      displaced[sink] = c ? c.items[c.values[0]] : "Off";
    }
    writes.push(enumWrite(ctls, sink, carried[i]));
  });
  const newLbs = lbs.map((l) => (l.id === id ? { ...l, pcm } : l));
  return { writes: diffWrites(ctls, writes), app: { ...app, loopbacks: newLbs, displaced } };
}

export function addLoopback(ctls: Ctls, app: AppState, pcm: [number, number]): { writes: Write[]; app: AppState } | { error: string } {
  const L = layout(ctls);
  const lbs = loopbacks(app, ctls);
  if (pcm[0] < 1 || pcm[1] > L.pcmIns || pcm[1] !== pcm[0] + 1) return { error: "error.invalidChannels" };
  if (lbs.some((l) => l.pcm.some((p) => pcm.includes(p)))) return { error: "error.loopbackTaken" };
  const displaced = { ...app.displaced };
  const writes: (Write | null)[] = [];
  for (const p of pcm) {
    const sink = N.pcmIn(p);
    const c = ctls.byName(sink);
    if (!(sink in displaced)) displaced[sink] = c ? c.items[c.values[0]] : "Off";
    writes.push(enumWrite(ctls, sink, "Off"));
  }
  let k = lbs.length + 1;
  while (lbs.some((l) => l.id === `loopback${k}`)) k++;
  return {
    writes: diffWrites(ctls, writes),
    app: { ...app, loopbacks: [...lbs, { id: `loopback${k}`, pcm }], displaced },
  };
}

export function removeLoopback(ctls: Ctls, app: AppState, id: string): { writes: Write[]; app: AppState } {
  const lbs = loopbacks(app, ctls);
  const lb = lbs.find((l) => l.id === id);
  if (!lb) return { writes: [], app };
  const displaced = { ...app.displaced };
  const writes: (Write | null)[] = [];
  for (const p of lb.pcm) {
    const sink = N.pcmIn(p);
    writes.push(enumWrite(ctls, sink, displaced[sink] ?? "Off"));
    delete displaced[sink];
  }
  return { writes: diffWrites(ctls, writes), app: { ...app, loopbacks: lbs.filter((l) => l.id !== id), displaced } };
}

/** Find PCM capture pairs that are fed from mix buses (Focusrite Control's loopback). */
export function detectLoopbacks(ctls: Ctls): [number, number][] {
  const L = layout(ctls);
  const out: [number, number][] = [];
  for (let p = 1; p < L.pcmIns; p += 2) {
    if (enumSrc(ctls, N.pcmIn(p)).cat === "mix" && enumSrc(ctls, N.pcmIn(p + 1)).cat === "mix") out.push([p, p + 1]);
  }
  return out;
}

// ───────────────────────── presets ─────────────────────────

/** Controls never touched by loading a preset (safety). */
const PRESET_SKIP = [/Phantom Power/, /Digital I\/O Mode/, /MSD Mode/, /^Level Meter$/];

export function presetSnapshot(ctls: Ctls): { name: string; index: number; values: number[]; item?: string }[] {
  return ctls
    .all()
    .filter((c) => c.writable && !c.volatile && c.iface === "MIXER" && !PRESET_SKIP.some((r) => r.test(c.name)))
    .map((c) => ({
      name: c.name,
      index: c.index,
      values: [...c.values],
      item: c.kind === "enum" ? c.items[c.values[0]] : undefined,
    }));
}

export function presetWrites(ctls: Ctls, snap: { name: string; values: number[]; item?: string }[]): Write[] {
  const writes: (Write | null)[] = [];
  for (const e of snap) {
    if (PRESET_SKIP.some((r) => r.test(e.name))) continue;
    const c = ctls.byName(e.name);
    if (!c || !c.writable) continue;
    if (c.kind === "enum" && e.item !== undefined) writes.push(enumWrite(ctls, e.name, e.item));
    else writes.push({ numid: c.numid, values: e.values.slice(0, c.count) });
  }
  return diffWrites(ctls, writes);
}

// ───────────────────────── patchbay ─────────────────────────

export type PatchGroupId = "hwIn" | "pcmOut" | "mixOut" | "hwOut" | "pcmIn" | "mixIn";

export interface PatchPort {
  /** sources: enum item ("Analogue 1"); sinks: control name */
  id: string;
  group: PatchGroupId;
  /** driver-level label */
  label: string;
  /** short label for the narrow mixer columns */
  short: string;
  /** AppState.names keys (empty: the port cannot be named) */
  nameKeys: string[];
  /** stable index among all sources (cable colour); sinks: -1 */
  hue: number;
}

export interface PatchLink {
  sink: string;
  source: string;
}

export interface PatchGraph {
  sources: PatchPort[];
  sinks: PatchPort[];
  links: PatchLink[];
}

const PATCH_SRC_GROUP: Partial<Record<SrcCat, PatchGroupId>> = {
  analogue: "hwIn",
  dsp: "hwIn",
  spdif: "hwIn",
  adat: "hwIn",
  pcm: "pcmOut",
  mix: "mixOut",
};

/**
 * Every routable source and sink of the device and the current connections,
 * like the routing window of a patchbay. A sink has at most one source.
 */
export function patchGraph(ctls: Ctls): PatchGraph {
  const L = layout(ctls);
  const sinks: PatchPort[] = [];
  const sink = (id: string, group: PatchGroupId, label: string, short: string, nameKeys: string[]) => {
    if (ctls.byName(id)) sinks.push({ id, group, label, short, nameKeys, hue: -1 });
  };
  for (let n = 1; n <= L.analogueOuts; n++) sink(N.analogueOut(n), "hwOut", `Analogue ${n}`, `${n}`, [`out:analogue:${n}`]);
  for (let n = 1; n <= L.spdifOuts; n++) sink(N.spdifOut(n), "hwOut", `S/PDIF ${n}`, `${n}`, [`out:spdif:${n}`]);
  for (let n = 1; n <= L.adatOuts; n++) sink(N.adatOut(n), "hwOut", `ADAT ${n}`, `${n}`, [`out:adat:${n}`]);
  for (let n = 1; n <= L.pcmIns; n++) sink(N.pcmIn(n), "pcmIn", `PCM ${n}`, `${n}`, []);
  for (let n = 1; n <= L.dspIns; n++) sink(N.dspIn(n), "pcmIn", `DSP ${n}`, `D${n}`, []);
  for (let n = 1; n <= L.mixerIns; n++) sink(N.mixerIn(n), "mixIn", `Mixer ${n}`, `${n}`, []);

  // all sinks offer the same sources; take the item list of the first one
  const items = sinks.length ? (ctls.byName(sinks[0].id)?.items ?? []) : [];
  const sources: PatchPort[] = [];
  for (const item of items) {
    const s = parseSrc(item);
    const group = PATCH_SRC_GROUP[s.cat];
    if (!group) continue;
    sources.push({
      id: item,
      group,
      label: s.cat === "pcm" ? `PCM ${s.n}` : srcLabel(s),
      short: s.cat === "mix" ? MIX_LETTERS[s.n - 1] : s.cat === "dsp" ? `D${s.n}` : `${s.n}`,
      nameKeys: s.cat === "mix" || s.cat === "dsp" ? [] : [inKey(s)],
      hue: sources.length,
    });
  }

  const known = new Set(sources.map((s) => s.id));
  const links: PatchLink[] = [];
  for (const p of sinks) {
    const c = ctls.byName(p.id);
    const item = c?.items[c.values[0]];
    if (item && known.has(item)) links.push({ sink: p.id, source: item });
  }
  return { sources, sinks, links };
}

/** Connect a sink to a source item, or disconnect it with `null`. */
export function patchWrite(ctls: Ctls, sinkId: string, sourceId: string | null): Write[] {
  return diffWrites(ctls, [enumWrite(ctls, sinkId, sourceId ?? "Off")]);
}

// ───────────────────────── fixed stereo mixes (Control 2 view) ─────────────────────────

export interface MixPair {
  /** "A"… – the n-th stereo mix */
  id: string;
  label: string;
  buses: [number, number];
}

/** The mono buses as fixed stereo mixes: Mix A = buses A/B, Mix B = C/D … */
export function mixPairs(ctls: Ctls): MixPair[] {
  const out: MixPair[] = [];
  for (let b = 1; b < layout(ctls).buses; b += 2) {
    const id = MIX_LETTERS[(b - 1) / 2];
    out.push({ id, label: `Mix ${id}`, buses: [b, b + 1] });
  }
  return out;
}

/** bus of a pair that feeds the i-th sink of a group (mono groups keep their side) */
function pairBus(g: OutputGroup, pair: MixPair, i: number): number {
  const side = g.sinks.length === 2 ? i : Math.max(0, g.def.sinks.indexOf(g.sinks[0]));
  return pair.buses[side % 2];
}

/** true if every channel of the group is fed by its side of the stereo mix */
export function routedToMix(ctls: Ctls, g: OutputGroup, pair: MixPair): boolean {
  return g.sinks.every((sink, i) => {
    const s = enumSrc(ctls, sink);
    return s.cat === "mix" && s.n === pairBus(g, pair, i);
  });
}

/** Writes that feed a group from a fixed stereo mix (left bus → first channel). */
export function routeMixPair(ctls: Ctls, g: OutputGroup, pair: MixPair): Write[] {
  return diffWrites(
    ctls,
    g.sinks.map((sink, i) => enumWrite(ctls, sink, srcItem({ cat: "mix", n: pairBus(g, pair, i) }))),
  );
}
