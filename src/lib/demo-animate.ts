/**
 * Demo mode only (`--demo --animate`): moves the mixer faders and output
 * levels smoothly for screen recordings. Changes only the in-memory copy
 * of the controls in the frontend; nothing is written anywhere.
 */
import { dbToValue, valueToDb } from "./model/routing";
import { device } from "./store.svelte";

const GAIN = /^Mix [A-L] Input \d+ Playback Volume$/;
const LINE = /^Line \d+ .*Playback Volume$/;
/** fader motion repeats after this many seconds (seamless video loops) */
export const LOOP_SECONDS = 8;

export function startDemoAnimation() {
  let base: Map<number, number> | null = null;
  const t0 = performance.now();

  function frame(now: number) {
    if (device.ready && device.mode !== "demo") return; // never on real hardware
    if (device.ready) {
      // remember the starting gain of every audible fader once
      base ??= new Map(
        device.controls
          .filter((c) => (GAIN.test(c.name) || LINE.test(c.name)) && Number.isFinite(valueToDb(c, c.values[0])))
          .map((c) => [c.numid, valueToDb(c, c.values[0])]),
      );
      const t = (now - t0) / 1000;
      for (const c of device.controls) {
        const db0 = base.get(c.numid);
        if (db0 === undefined) continue;
        const phase = (c.numid * 0.73) % (2 * Math.PI);
        const depth = GAIN.test(c.name) ? 7 : 4;
        const db = Math.min(c.dbMax ?? 0, db0 - depth / 2 + (depth / 2) * Math.sin(t * ((2 * Math.PI) / LOOP_SECONDS) + phase));
        const v = dbToValue(c, db);
        if (v !== c.values[0]) c.values = [v];
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
