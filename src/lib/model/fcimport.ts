/**
 * Channel names ("nicknames") from a Focusrite Control setup file (.ff).
 * The file is base64-encoded XML:
 *   <device><outputs><analogue nickname=".."/>…<loopback/></outputs>
 *   <inputs><analogue/>×8 <spdif-rca/>×2 <adat/>… <playback/>×20 <analogue/>…</inputs> …
 * Pairs are stored per channel; Focusrite Control writes the name on the
 * first channel of a stereo pair and may leave the second empty.
 */
const ATTR = /([\w-]+)="([^"]*)"/g;
const TAG = /<(analogue|spdif-rca|spdif-optical|spdif|adat|playback|loopback)\b([^>]*)>/g;

const decode = (s: string) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

function section(xml: string, name: string): string {
  const a = xml.indexOf(`<${name}>`);
  const b = xml.indexOf(`</${name}>`, a);
  return a < 0 || b < 0 ? "" : xml.slice(a, b);
}

function parse(xml: string, prefix: "in" | "out", limits: Record<string, number>) {
  const out: { key: string; name: string; stereo: boolean }[] = [];
  const count: Record<string, number> = {};
  for (const m of xml.matchAll(TAG)) {
    const tag = m[1];
    const cat = tag.startsWith("spdif") ? "spdif" : tag === "playback" ? "pcm" : tag;
    const n = (count[cat] = (count[cat] ?? 0) + 1);
    if (n > (limits[cat] ?? 99)) continue;
    const attrs = Object.fromEntries([...m[2].matchAll(ATTR)].map((a) => [a[1], decode(a[2])]));
    out.push({ key: `${prefix}:${cat}:${n}`, name: (attrs.nickname ?? "").trim(), stereo: attrs.stereo === "true" });
  }
  return out;
}

export function namesFromFocusriteSetup(xml: string): Record<string, string> {
  const names: Record<string, string> = {};
  const ins = parse(section(xml, "inputs"), "in", { analogue: 9, spdif: 2, adat: 8, pcm: 20 });
  for (const e of ins) if (e.name) names[e.key] = e.name;
  // outputs: a stereo pair carries its name on the first channel only
  const outs = parse(section(xml, "outputs"), "out", { analogue: 10, spdif: 2, adat: 8, loopback: 8 });
  outs.forEach((e, i) => {
    if (e.name) names[e.key] = e.name;
    const prev = outs[i - 1];
    const sameCat = prev && prev.key.split(":")[1] === e.key.split(":")[1];
    const isSecond = sameCat && +e.key.split(":")[2] % 2 === 0;
    if (isSecond && !e.name && prev.name && prev.stereo) names[e.key] = prev.name;
  });
  return names;
}

// ───────────────────────── mixer (mute/solo/gain/pan) ─────────────────────────
//
// <mixer>
//   <mixes>
//     <mix talkback="false"> <input gain="0" pan="0" mute="true" solo="false"/> <input/> … </mix>
//     <mix talkback="false"/>            ← second bus of a stereo mix stays empty
//   </mixes>
//   <inputs> <input right="1" stereo="true" source="Analogue 7"/> … </inputs>
// </mixer>
// The n-th <input> of a mix belongs to hardware "Mixer Input n". A stereo
// strip keeps its values on the left slot; `right` is the 0-based index of
// its right slot (not necessarily the next one). Gains are dB, -127 = -inf.
// Mute is not stored in the hardware (FC writes -inf), only in this file.

export interface FcMixEntry {
  /** hardware mixer input slot (1-based) */
  slot: number;
  gain: number;
  pan: number;
  mute: boolean;
  solo: boolean;
}

export interface FcMixer {
  /** slot (1-based) → source like "Analogue 7" / "Playback 1" ("" = none) */
  sources: Record<number, string>;
  /** left slot → right slot (1-based) of stereo strips */
  rights: Record<number, number>;
  mixes: { buses: number[]; entries: FcMixEntry[] }[];
}

const attrs = (s: string) => Object.fromEntries([...s.matchAll(ATTR)].map((a) => [a[1], decode(a[2])]));

export function mixerFromFocusriteSetup(xml: string): FcMixer {
  const mixer = section(xml, "mixer");
  const sources: Record<number, string> = {};
  const rights: Record<number, number> = {};
  [...section(mixer, "inputs").matchAll(/<input\b([^>]*?)\/?>/g)].forEach((m, i) => {
    const a = attrs(m[1]);
    sources[i + 1] = a.source ?? "";
    if (a.right !== undefined && a.stereo === "true") rights[i + 1] = +a.right + 1;
  });
  const raw = [...section(mixer, "mixes").matchAll(/<mix\b[^>]*?(?:\/>|>([\s\S]*?)<\/mix>)/g)].map((m) =>
    [...(m[1] ?? "").matchAll(/<input\b([^>]*?)\/>/g)].map((x, i) => ({ slot: i + 1, a: attrs(x[1]) })),
  );
  const mixes: FcMixer["mixes"] = [];
  raw.forEach((inputs, k) => {
    if (!inputs.length) return;
    const stereo = k % 2 === 0 && raw[k + 1] !== undefined && raw[k + 1].length === 0;
    const entries = inputs
      .filter((x) => x.a.gain !== undefined)
      .map(({ slot, a }) => {
        let pan = +(a.pan ?? 0) || 0;
        if (Math.abs(pan) > 1) pan /= 100;
        return { slot, gain: +a.gain, pan, mute: a.mute === "true", solo: a.solo === "true" };
      });
    mixes.push({ buses: stereo ? [k + 1, k + 2] : [k + 1], entries });
  });
  return { sources, rights, mixes };
}
