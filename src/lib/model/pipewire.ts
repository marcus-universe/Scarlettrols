/**
 * Where a PCM capture channel shows up in PipeWire, depending on the active
 * card profile. Pro Audio and Direct are the same for every interface; the
 * HiFi (UCM) mapping is only known for the 18i20 Gen 3 and follows
 * /usr/share/alsa/ucm2/USB-Audio/Focusrite/Scarlett-18i20-HiFi.conf.
 */
export interface PwChannel {
  /** human readable PipeWire source (+ channel) */
  label: string;
  /** false → this capture channel is not reachable in this profile */
  reachable: boolean;
}

/** `tr` translates the few non-technical labels (keys `pw.*`) */
export type PwTranslate = (key: "pw.unknown" | "pw.channel" | "pw.hifiUnavailable" | "pw.off", params?: Record<string, number>) => string;

export const HIFI_MAPPED_MODEL = "Scarlett 18i20 (3rd Gen)";

export function pipewireChannel(
  profile: string | null,
  pcm: number,
  tr: PwTranslate = (k) => k,
  model: string = HIFI_MAPPED_MODEL,
): PwChannel {
  if (!profile) return { label: tr("pw.unknown"), reachable: true };
  if (profile.startsWith("pro-audio") || profile.startsWith("Pro Audio")) {
    return { label: `Pro Audio · AUX${pcm - 1}`, reachable: true };
  }
  if (profile.startsWith("Direct")) return { label: `Direct · ${tr("pw.channel", { n: pcm })}`, reachable: true };
  if (profile.startsWith("HiFi") && model !== HIFI_MAPPED_MODEL) {
    return { label: `HiFi · ${tr("pw.channel", { n: pcm })}`, reachable: true };
  }
  if (profile.startsWith("HiFi")) {
    if (pcm <= 2) return { label: `Mic ${pcm} (Input ${pcm})`, reachable: true };
    if (pcm <= 8) return { label: `Line ${pcm + 5} (Input ${pcm})`, reachable: true };
    if (pcm <= 10) return { label: tr("pw.hifiUnavailable"), reachable: false };
    if (pcm <= 12) return { label: `SPDIF ${pcm - 9} (S/PDIF Input ${pcm - 10})`, reachable: true };
    return { label: `ADAT Optical Input · ${tr("pw.channel", { n: pcm - 12 })}`, reachable: true };
  }
  if (profile.startsWith("off")) return { label: tr("pw.off"), reachable: false };
  return { label: profile, reachable: true };
}
