import { api, events } from "./api";
import { meters } from "./meters";
import { detectLoopbacks, fcMixMemory, indexByName, stripsOf, type Ctls } from "./model/routing";
import { mixerFromFocusriteSetup } from "./model/fcimport";
import { emptyAppState, type AppState, type Control, type DeviceInfo, type Write } from "./types";

class DeviceStore {
  info = $state<DeviceInfo | null>(null);
  controls = $state<Control[]>([]);
  app = $state<AppState>(emptyAppState());
  sampleRate = $state<number | null>(null);
  /** active PipeWire card profile (to show where loopback channels appear) */
  pwProfile = $state<string | null>(null);
  ready = $state(false);
  /** last error, shown in the status bar */
  error = $state<string | null>(null);
  /** hover help text, shown in the status bar (Focusrite Control item 18) */
  help = $state("");

  #byName = new Map<string, number>();
  #byNumid = new Map<number, number>();
  #pending = new Map<number, number[]>();
  #flushing = false;
  #saveTimer: ReturnType<typeof setTimeout> | undefined;

  ctls: Ctls = {
    byName: (name) => {
      const i = this.#byName.get(name);
      return i === undefined ? undefined : this.controls[i];
    },
    all: () => this.controls,
  };

  /** "Scarlett 18i20 (3rd Gen)", empty while not connected */
  get model() {
    return this.info?.connected ? (this.info.model ?? "") : "";
  }

  /**
   * The controls belong to an interface this app can drive (Scarlett2/FCP
   * naming). Scarlett 1st Gen uses another driver ("Matrix 01 Mix A …").
   */
  get supported() {
    return this.controls.some((c) => /^(Line In \d|Mix [A-L] Input \d|Analogue( Output)? \d+ Playback Enum)/.test(c.name));
  }

  get mode() {
    return this.info?.mode ?? "live";
  }

  async init() {
    await Promise.all([
      events.ctlChanged((w) => this.#apply(w)),
      events.meters((m) => meters.update(m)),
      events.deviceChanged(async (i) => {
        this.info = i;
        await this.reload();
      }),
      events.sampleRate((r) => (this.sampleRate = r)),
    ]);
    this.info = await api.info();
    this.sampleRate = this.info.sampleRate;
    await this.reload();
    const saved = await api.loadAppState();
    const app = { ...emptyAppState(), ...(saved ?? {}) } as AppState;
    app.names ??= {};
    if (!saved?.loopbacks?.length) {
      // adopt loopbacks that Focusrite Control (or someone) already set up
      const found = detectLoopbacks(this.ctls);
      app.loopbacks = found.map((pcm, i) => ({ id: `loopback${i + 1}`, pcm }));
    }
    if (app.fcFile && !app.fcMixImported) {
      // older state: names were imported before mute/solo import existed
      try {
        const fc = mixerFromFocusriteSetup(await api.readFcSetup(app.fcFile));
        app.strips = { ...fcMixMemory(this.ctls, stripsOf(this.ctls), fc), ...app.strips };
        app.fcMixImported = true;
        this.app = app;
        this.setApp(app);
      } catch (e) {
        console.warn("Focusrite-Control-Datei nicht lesbar", e);
      }
    }
    this.app = app;
    this.ready = true;
    await this.refreshPw();
    window.addEventListener("focus", () => this.refreshPw());
  }

  async refreshPw() {
    this.pwProfile = await api.pipewireProfile().catch(() => null);
  }

  async reload() {
    const list = await api.controls();
    this.#index(list);
    this.controls = list;
  }

  #index(list: Control[]) {
    this.#byName = indexByName(list);
    this.#byNumid = new Map(list.map((c, i) => [c.numid, i]));
  }

  #apply(w: Write) {
    const i = this.#byNumid.get(w.numid);
    if (i === undefined) return;
    // ignore echoes of writes that are still queued (fader drags)
    if (this.#pending.has(w.numid)) return;
    const c = this.controls[i];
    if (c.values.length !== w.values.length || c.values.some((v, j) => v !== w.values[j])) {
      c.values = w.values;
    }
  }

  /** Optimistically apply and queue writes; flushed in one backend call. */
  write(writes: Write[]) {
    if (!writes.length) return;
    for (const w of writes) {
      const i = this.#byNumid.get(w.numid);
      if (i === undefined) continue;
      this.controls[i].values = [...w.values];
      this.#pending.set(w.numid, w.values);
    }
    if (!this.#flushing) queueMicrotask(() => this.#flush());
  }

  async #flush() {
    if (this.#flushing || !this.#pending.size) return;
    this.#flushing = true;
    const batch = [...this.#pending].map(([numid, values]) => ({ numid, values }));
    this.#pending.clear();
    try {
      await api.set(batch);
      this.error = null;
    } catch (e) {
      this.error = String(e);
      this.#pending.clear();
      await this.reload(); // revert optimistic changes
    } finally {
      this.#flushing = false;
    }
    if (this.#pending.size) await this.#flush();
  }

  /** Writes that must happen together with an app-state change. */
  commit(writes: Write[], app?: AppState) {
    if (app) this.setApp(app);
    this.write(writes);
  }

  setApp(app: AppState) {
    this.app = app;
    clearTimeout(this.#saveTimer);
    this.#saveTimer = setTimeout(() => {
      api.saveAppState($state.snapshot(this.app) as AppState).catch((e) => (this.error = String(e)));
    }, 300);
  }

  updateApp(fn: (a: AppState) => AppState) {
    this.setApp(fn($state.snapshot(this.app) as AppState));
  }
}

export const device = new DeviceStore();

/** Status-bar help on hover/focus: use as {...help("text")} */
export function help(text: string) {
  return {
    onpointerenter: () => (device.help = text),
    onfocus: () => (device.help = text),
  };
}
