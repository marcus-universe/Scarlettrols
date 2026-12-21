/**
 * Level meters bypass Svelte reactivity: one requestAnimationFrame loop
 * writes CSS custom properties on registered elements (≈65 bars @ 30 Hz).
 */
import { meterDb } from "./model/routing";

export const METER_FLOOR = -60;

/** dBFS → 0…1 bar height */
export const meterPos = (db: number) =>
  Number.isFinite(db) ? Math.min(1, Math.max(0, (db - METER_FLOOR) / -METER_FLOOR)) : 0;

interface Entry {
  el: HTMLElement;
  index: number;
  level: number;
  peak: number;
  peakAge: number;
}

class Meters {
  #raw: number[] = [];
  #entries = new Set<Entry>();
  #frame = 0;
  #reduced = matchMedia("(prefers-reduced-motion: reduce)");

  update(raw: number[]) {
    this.#raw = raw;
    if (!this.#frame && this.#entries.size) this.#frame = requestAnimationFrame(() => this.#draw());
  }

  db(index: number) {
    return meterDb(this.#raw[index] ?? 0);
  }

  #draw() {
    this.#frame = 0;
    for (const e of this.#entries) {
      const target = meterPos(this.db(e.index));
      // fast attack, smooth release (instant with reduced motion)
      e.level = this.#reduced.matches || target > e.level ? target : e.level + (target - e.level) * 0.35;
      if (e.level >= e.peak) {
        e.peak = e.level;
        e.peakAge = 0;
      } else if (++e.peakAge > 45) {
        e.peak = Math.max(e.level, e.peak - 0.02);
      }
      e.el.style.setProperty("--level", e.level.toFixed(4));
      e.el.style.setProperty("--peak", e.peak.toFixed(4));
      e.el.toggleAttribute("data-clip", this.#raw[e.index] >= 4095);
    }
  }

  /** Svelte attachment: {@attach meter(index)} */
  attach(index: number) {
    return (el: HTMLElement) => {
      const e: Entry = { el, index, level: 0, peak: 0, peakAge: 0 };
      this.#entries.add(e);
      return () => {
        this.#entries.delete(e);
      };
    };
  }
}

export const meters = new Meters();
