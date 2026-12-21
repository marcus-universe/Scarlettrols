/**
 * Fader taper: position 0…1 ↔ dB with a cubic amplitude law, so 0 dB sits
 * at ~63 % of the travel on a +12 dB fader (like a console fader) and the
 * bottom is -∞.
 */
export const FADER_STEPS = 1000;

export function dbToPos(db: number, maxDb: number): number {
  if (!Number.isFinite(db)) return 0;
  const amp = 10 ** ((Math.min(db, maxDb) - maxDb) / 20);
  return Math.cbrt(amp);
}

export function posToDb(pos: number, maxDb: number, minDb: number): number {
  if (pos <= 0) return -Infinity;
  const db = maxDb + 60 * Math.log10(pos);
  return db < minDb ? -Infinity : db;
}

/** Fader tick positions (0…1) for the given dB marks */
export const ticks = (marks: number[], maxDb: number) => marks.map((db) => ({ db, pos: dbToPos(db, maxDb) }));
