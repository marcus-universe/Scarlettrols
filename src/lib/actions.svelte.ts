/** High-level operations used by the components. */
import {
  N,
  addLoopback as addLoopbackW,
  addStrip as addStripW,
  changeMix,
  dbToValue,
  diffWrites,
  enumWrite,
  groupSource,
  isHwControlled,
  lineVolume,
  moveLoopback as moveLoopbackW,
  removeLoopback as removeLoopbackW,
  removeStrip as removeStripW,
  routeCustomMix,
  routeDirect,
  stripsOf,
  valueToDb,
  type Choice,
  type OutputDef,
  type OutputGroup,
  type Src,
  type Strip,
  type StripMix,
  nameOf,
  fcMixMemory,
  routeMixPair,
  type MixPair,
} from "./model/routing";
import { api } from "./api";
import { t, type MessageKey } from "./i18n/index.svelte";
import { mixerFromFocusriteSetup, namesFromFocusriteSetup } from "./model/fcimport";
import { device } from "./store.svelte";

const ctls = device.ctls;

export function setEnum(name: string, item: string) {
  device.write(diffWrites(ctls, [enumWrite(ctls, name, item)]));
}

export function setBool(name: string, on: boolean) {
  const c = ctls.byName(name);
  if (c) device.write(diffWrites(ctls, [{ numid: c.numid, values: Array(c.count).fill(on ? 1 : 0) }]));
}

export function getBool(name: string): boolean {
  return !!ctls.byName(name)?.values[0];
}

export function getEnum(name: string): string | undefined {
  const c = ctls.byName(name);
  return c ? c.items[c.values[0]] : undefined;
}

// ───────── outputs ─────────

export function isSoftMuted(g: OutputGroup) {
  return g.key in device.app.softMute;
}

export function selectSource(g: OutputGroup, choice: Choice) {
  // picking a source ends a soft mute
  const app = $state.snapshot(device.app);
  delete app.softMute[g.key];
  if (choice.type === "mix") {
    const w = routeCustomMix(ctls, g);
    if (!w) {
      device.error = t("error.noMixBus");
      return;
    }
    device.commit(w, app);
  } else {
    device.commit(routeDirect(ctls, g, choice.type === "off" ? [] : choice.srcs), app);
  }
}

/** Control 2 view: feed an output from one of the fixed stereo mixes */
export function routeToMix(g: OutputGroup, pair: MixPair) {
  const app = $state.snapshot(device.app);
  delete app.softMute[g.key];
  device.commit(routeMixPair(ctls, g, pair), app);
}

export interface Volume {
  db: number;
  hw: boolean;
  available: boolean;
}

export function outputVolume(g: OutputGroup): Volume {
  if (!g.lines.length) return { db: 0, hw: false, available: false };
  if (isHwControlled(ctls, g.lines[0])) {
    const m = ctls.byName(N.masterHw);
    return { db: m ? valueToDb(m, m.values[0]) : 0, hw: true, available: true };
  }
  const c = lineVolume(ctls, g.lines[0]);
  return { db: c ? valueToDb(c, c.values[0]) : 0, hw: false, available: !!c };
}

export function setOutputVolume(g: OutputGroup, db: number) {
  const writes = g.lines.map((line) => {
    const c = lineVolume(ctls, line);
    return c && c.writable ? { numid: c.numid, values: [dbToValue(c, db)] } : null;
  });
  device.write(diffWrites(ctls, writes));
}

export function outputMuted(g: OutputGroup): boolean {
  if (!g.lines.length) return isSoftMuted(g);
  if (isHwControlled(ctls, g.lines[0])) return getBool(N.mute);
  return g.lines.every((l) => getBool(N.lineMute(l)));
}

export function toggleOutputMute(g: OutputGroup) {
  const muted = outputMuted(g);
  if (!g.lines.length) {
    const app = $state.snapshot(device.app);
    if (muted) {
      const saved = app.softMute[g.key];
      delete app.softMute[g.key];
      const writes = g.sinks.map((s, i) => enumWrite(ctls, s, saved[i] ?? "Off"));
      device.commit(diffWrites(ctls, writes), app);
    } else {
      app.softMute[g.key] = g.sinks.map((s) => {
        const c = ctls.byName(s);
        return c ? c.items[c.values[0]] : "Off";
      });
      device.commit(diffWrites(ctls, g.sinks.map((s) => enumWrite(ctls, s, "Off"))), app);
    }
    return;
  }
  if (isHwControlled(ctls, g.lines[0])) return setBool(N.mute, !muted);
  const writes = g.lines.map((l) => {
    const c = ctls.byName(N.lineMute(l));
    return c && c.writable ? { numid: c.numid, values: [muted ? 0 : 1] } : null;
  });
  device.write(diffWrites(ctls, writes));
}

export function setStereo(def: OutputDef, stereo: boolean) {
  device.updateApp((a) => ({ ...a, stereo: { ...a.stereo, [def.id]: stereo } }));
}

export function isStereo(def: OutputDef) {
  return device.app.stereo[def.id] ?? true;
}

// ───────── mixer ─────────

export function strips(): Strip[] {
  return stripsOf(ctls, device.app.names ?? {});
}

/** Set (or clear with "") the name of one or more channels. */
export function setNames(keys: string[], name: string) {
  const n = name.trim().slice(0, 32);
  device.updateApp((a) => {
    const names = { ...(a.names ?? {}) };
    for (const k of keys) {
      if (n) names[k] = n;
      else delete names[k];
    }
    return { ...a, names };
  });
}

export function nameFor(keys: string[], fallback = ""): string {
  return nameOf(device.app.names ?? {}, keys, fallback);
}

/** Import channel names from a Focusrite Control setup file (.ff). */
/** names and mute/solo state from a Focusrite Control setup file */
export async function importFocusriteNames(path: string): Promise<{ names: number; mutes: number }> {
  const xml = await api.readFcSetup(path);
  const names = namesFromFocusriteSetup(xml);
  const mem = fcMixMemory(ctls, stripsOf(ctls), mixerFromFocusriteSetup(xml));
  device.updateApp((a) => ({
    ...a,
    names: { ...(a.names ?? {}), ...names },
    strips: { ...a.strips, ...mem },
    fcFile: path,
    fcMixImported: true,
  }));
  return { names: Object.keys(names).length, mutes: Object.keys(mem).length };
}

export function mixBuses(g: OutputGroup): number[] | null {
  const s = groupSource(ctls, g);
  return s.type === "mix" ? s.buses : null;
}

export function changeStrip(buses: number[], all: Strip[], key: string, patch: Partial<Pick<StripMix, "gain" | "pan" | "mute" | "solo">>) {
  const r = changeMix(ctls, $state.snapshot(device.app), buses, all, key, patch);
  device.commit(r.writes, { ...$state.snapshot(device.app), strips: r.strips });
}

export function addStrip(srcs: Src[]) {
  const w = addStripW(ctls, srcs);
  if (!w) {
    device.error = t("error.noMixInputs");
    return;
  }
  device.write(w);
}

export function removeStrip(strip: Strip) {
  device.updateApp((a) => {
    const s = { ...a.strips };
    for (const k of Object.keys(s)) if (k.endsWith(`|${strip.key}`)) delete s[k];
    return { ...a, strips: s };
  });
  device.write(removeStripW(ctls, strip));
}

// ───────── loopback ─────────

function apply(r: { writes: import("./types").Write[]; app: import("./types").AppState } | { error: string }) {
  if ("error" in r) {
    device.error = t(r.error as MessageKey);
    return false;
  }
  device.commit(r.writes, r.app);
  return true;
}

export const moveLoopback = (id: string, pcm: [number, number]) => apply(moveLoopbackW(ctls, $state.snapshot(device.app), id, pcm));
export const addLoopback = (pcm: [number, number]) => apply(addLoopbackW(ctls, $state.snapshot(device.app), pcm));
export const removeLoopback = (id: string) => apply(removeLoopbackW(ctls, $state.snapshot(device.app), id));

// ───────── confirmation dialog ─────────

type ConfirmFn = (opts: { title: string; text: string; confirm: string; danger?: boolean }) => Promise<boolean>;
let confirmImpl: ConfirmFn = async () => false;
export const registerConfirm = (fn: ConfirmFn) => (confirmImpl = fn);
export const confirm: ConfirmFn = (o) => confirmImpl(o);
