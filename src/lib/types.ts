export type Kind = "bool" | "int" | "enum" | "bytes" | "other";

/** One ALSA control element as delivered by the Rust backend. */
export interface Control {
  numid: number;
  iface: string;
  name: string;
  index: number;
  kind: Kind;
  count: number;
  min: number;
  max: number;
  step: number;
  dbMin: number | null;
  dbMax: number | null;
  /** DB_LINEAR TLV: value proportional to amplitude (FCP mixer) */
  dbLinear?: boolean;
  items: string[];
  /** per-channel labels (FCP level meter: "Sink Analogue 1" …) */
  labels?: string[];
  readable: boolean;
  writable: boolean;
  volatile: boolean;
  values: number[];
}

export type Mode = "live" | "read-only" | "demo";

export interface DeviceInfo {
  mode: Mode;
  connected: boolean;
  cardIndex: number | null;
  cardName: string;
  serial: string | null;
  usbId: string;
  /** "Scarlett 18i20 (3rd Gen)" */
  model: string;
  appVersion: string;
  sampleRate: number | null;
}

export interface AudioSettings {
  rate: number | null;
  minQuantum: number | null;
  buffers: number[];
  safeMode: boolean;
  period: number;
  headroom: number;
  persistent: boolean;
}

export interface Write {
  numid: number;
  values: number[];
}

/** Settings the hardware cannot store; persisted by the backend as JSON. */
export interface AppState {
  version: 1;
  /** output id → shown as stereo pair (default true) */
  stereo: Record<string, boolean>;
  /** loopback outputs; each is a pair of PCM capture channels (1-based) */
  loopbacks: { id: string; pcm: [number, number] }[];
  /** routing sink control name → source it had before we took it over */
  displaced: Record<string, string>;
  /** output id → sources saved while soft-muted (outputs without HW mute) */
  softMute: Record<string, string[]>;
  /** `${mixKey}|${stripKey}` → mute/solo and the gain/pan to restore */
  strips: Record<string, StripMemory>;
  /** legacy, unused */
  stripNames: Record<string, string>;
  /**
   * Channel names like Focusrite Control's nicknames.
   * Keys: `in:analogue:1`, `in:pcm:3` (playback), `out:analogue:3`, `out:loopback:1` …
   */
  names: Record<string, string>;
  /** last imported Focusrite Control setup file */
  fcFile?: string;
  /** mute/solo of the Focusrite Control file adopted once (see store init) */
  fcMixImported?: boolean;
}

export interface StripMemory {
  mute?: boolean;
  solo?: boolean;
  gain: number;
  pan: number;
}

export const emptyAppState = (): AppState => ({
  version: 1,
  stereo: {},
  loopbacks: [],
  displaced: {},
  softMute: {},
  strips: {},
  stripNames: {},
  names: {},
});

/** command-line overrides, mainly for screenshots and testing */
export interface StartOptions {
  view: string | null;
  panel: boolean;
  themes: boolean;
  theme: string | null;
  language: string | null;
  viewMode: string | null;
  /** demo: animate faders for screen recordings */
  animate: boolean;
  /** classic view: output to select ("out3") */
  output: string | null;
  /** Control 2 view: stereo mix to show ("B") */
  mix: string | null;
}
