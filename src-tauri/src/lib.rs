mod alsa_ctl;
mod audio;
mod device;
mod statefile;

use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::thread;
use std::time::Duration;

use parking_lot::Mutex;
use serde::Serialize;
use tauri::menu::{Menu, MenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager, State, WindowEvent};

use alsa_ctl::{Control, CtlEvent};
use device::{Device, DeviceInfo, Mode};

type Shared = Arc<Mutex<Device>>;

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct CtlChanged {
    numid: u32,
    values: Vec<i64>,
}

fn err<E: std::fmt::Display>(e: E) -> String {
    e.to_string()
}

#[tauri::command]
fn get_info(dev: State<Shared>) -> DeviceInfo {
    dev.lock().info()
}

#[tauri::command]
fn get_controls(dev: State<Shared>) -> Vec<Control> {
    dev.lock().controls().to_vec()
}

#[derive(serde::Deserialize)]
struct Write {
    numid: u32,
    values: Vec<i64>,
}

/// Write several controls in one go. Returns the resulting values.
/// Stops at the first error and reports which control failed.
#[tauri::command]
fn set_controls(app: AppHandle, dev: State<Shared>, writes: Vec<Write>) -> Result<Vec<CtlChanged>, String> {
    let mut d = dev.lock();
    let mut out = Vec::with_capacity(writes.len());
    for w in writes {
        let values = d.write(w.numid, &w.values).map_err(err)?;
        let ch = CtlChanged { numid: w.numid, values };
        if d.mode == Mode::Demo {
            let _ = app.emit("ctl-changed", ch.clone());
        }
        out.push(ch);
    }
    Ok(out)
}

fn config_dir() -> PathBuf {
    dirs::config_dir().unwrap_or_else(|| PathBuf::from(".")).join("scarlettrols")
}

/// The app used to be called "Scarlett Control": adopt its config once.
/// The old directory is left in place as a backup.
fn migrate_config() {
    let new = config_dir();
    let old = new.with_file_name("scarlett-control");
    if new.exists() || !old.is_dir() {
        return;
    }
    fn copy_dir(from: &Path, to: &Path) -> std::io::Result<()> {
        std::fs::create_dir_all(to)?;
        for entry in std::fs::read_dir(from)? {
            let entry = entry?;
            let target = to.join(entry.file_name());
            if entry.file_type()?.is_dir() {
                copy_dir(&entry.path(), &target)?;
            } else {
                std::fs::copy(entry.path(), target)?;
            }
        }
        Ok(())
    }
    match copy_dir(&old, &new) {
        Ok(()) => log::info!("config migrated from {}", old.display()),
        Err(e) => log::warn!("config migration failed: {e}"),
    }
}

// ───────────────────────── app settings, tray ─────────────────────────

/// Closing the window only hides it while this is set (see settings.json).
struct CloseToTray(AtomicBool);

struct TrayItems {
    show: MenuItem<tauri::Wry>,
    quit: MenuItem<tauri::Wry>,
}

fn settings_file() -> PathBuf {
    config_dir().join("settings.json")
}

fn read_settings() -> Option<serde_json::Value> {
    serde_json::from_str(&std::fs::read_to_string(settings_file()).ok()?).ok()
}

fn close_to_tray_of(settings: &serde_json::Value) -> bool {
    settings.get("closeToTray").and_then(|v| v.as_bool()).unwrap_or(true)
}

#[tauri::command]
fn load_settings() -> Option<serde_json::Value> {
    read_settings()
}

#[tauri::command]
fn save_settings(flag: State<CloseToTray>, settings: serde_json::Value) -> Result<(), String> {
    flag.0.store(close_to_tray_of(&settings), Ordering::Relaxed);
    std::fs::create_dir_all(config_dir()).map_err(err)?;
    std::fs::write(settings_file(), serde_json::to_string_pretty(&settings).map_err(err)?).map_err(err)
}

/// Command-line overrides for the UI (screenshots, testing).
#[derive(Clone, Default, Serialize)]
#[serde(rename_all = "camelCase")]
struct StartOptions {
    view: Option<String>,
    panel: bool,
    /// open the theme picker dialog
    themes: bool,
    theme: Option<String>,
    language: Option<String>,
    view_mode: Option<String>,
    /// demo only: move faders and meters for screen recordings
    animate: bool,
    /// select an output in the classic view ("out3")
    output: Option<String>,
    /// show a stereo mix in the Control 2 view ("B")
    mix: Option<String>,
}

#[tauri::command]
fn start_options(opts: State<StartOptions>) -> StartOptions {
    opts.inner().clone()
}

#[tauri::command]
fn set_tray_labels(items: State<TrayItems>, show: String, quit: String) -> Result<(), String> {
    items.show.set_text(show).map_err(err)?;
    items.quit.set_text(quit).map_err(err)
}

#[tauri::command]
fn quit_app(app: AppHandle) {
    app.exit(0);
}

fn show_main(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.show();
        let _ = w.unminimize();
        let _ = w.set_focus();
    }
}

fn toggle_main(app: &AppHandle) {
    match app.get_webview_window("main") {
        Some(w) if w.is_visible().unwrap_or(false) => {
            let _ = w.hide();
        }
        _ => show_main(app),
    }
}

fn build_tray(app: &tauri::App) -> tauri::Result<()> {
    let show = MenuItem::with_id(app, "show", "Show / Hide", true, None::<&str>)?;
    let quit = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
    let menu = Menu::with_items(app, &[&show, &quit])?;
    let mut tray = TrayIconBuilder::with_id("main")
        .tooltip("Scarlettrols")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id.as_ref() {
            "show" => toggle_main(app),
            "quit" => app.exit(0),
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. } = event {
                toggle_main(tray.app_handle());
            }
        });
    if let Some(icon) = app.default_window_icon() {
        tray = tray.icon(icon.clone());
    }
    tray.build(app)?;
    app.manage(TrayItems { show, quit });
    Ok(())
}

/// Demo model other than the default one ("Scarlett Gen 4 4i4"); keeps its own app state.
static DEMO_MODEL: std::sync::OnceLock<String> = std::sync::OnceLock::new();

fn state_file(mode: Mode) -> PathBuf {
    // demo mode never overwrites the state belonging to the real device
    config_dir().join(match (mode, DEMO_MODEL.get()) {
        (Mode::Demo, Some(m)) => format!("state-demo-{}.json", m.replace(['/', ' '], "-")),
        (Mode::Demo, None) => "state-demo.json".into(),
        _ => "state.json".into(),
    })
}

/// App-side state that the hardware cannot store (mute/solo, stereo
/// view, loopback channel choice, strip names …).
#[tauri::command]
fn load_app_state(dev: State<Shared>) -> serde_json::Value {
    let file = state_file(dev.lock().mode);
    std::fs::read_to_string(file)
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or(serde_json::Value::Null)
}

#[tauri::command]
fn save_app_state(dev: State<Shared>, state: serde_json::Value) -> Result<(), String> {
    let file = state_file(dev.lock().mode);
    std::fs::create_dir_all(config_dir()).map_err(err)?;
    let tmp = file.with_extension("json.tmp");
    std::fs::write(&tmp, serde_json::to_vec_pretty(&state).map_err(err)?).map_err(err)?;
    std::fs::rename(tmp, file).map_err(err)
}

fn preset_dir() -> PathBuf {
    config_dir().join("presets")
}

fn preset_path(name: &str) -> Result<PathBuf, String> {
    let ok = !name.is_empty()
        && name.len() <= 64
        && name.chars().all(|c| c.is_alphanumeric() || " -_.".contains(c))
        && !name.starts_with('.');
    if !ok {
        return Err("Ungültiger Preset-Name".into());
    }
    Ok(preset_dir().join(format!("{name}.json")))
}

#[tauri::command]
fn list_presets() -> Vec<String> {
    let mut v: Vec<String> = std::fs::read_dir(preset_dir())
        .into_iter()
        .flatten()
        .flatten()
        .filter_map(|e| e.file_name().to_str()?.strip_suffix(".json").map(String::from))
        .collect();
    v.sort();
    v
}

#[tauri::command]
fn save_preset(name: String, data: serde_json::Value) -> Result<(), String> {
    let path = preset_path(&name)?;
    std::fs::create_dir_all(preset_dir()).map_err(err)?;
    std::fs::write(path, serde_json::to_vec_pretty(&data).map_err(err)?).map_err(err)
}

#[tauri::command]
fn load_preset(name: String) -> Result<serde_json::Value, String> {
    let s = std::fs::read_to_string(preset_path(&name)?).map_err(err)?;
    serde_json::from_str(&s).map_err(err)
}

#[tauri::command]
fn delete_preset(name: String) -> Result<(), String> {
    std::fs::remove_file(preset_path(&name)?).map_err(err)
}

/// Active PipeWire/PulseAudio card profile of the interface (read-only,
/// via `pactl`). Needed to tell which PipeWire source carries a loopback.
#[tauri::command]
fn pipewire_profile() -> Option<String> {
    let out = std::process::Command::new("pactl")
        .args(["list", "cards"])
        .env("LC_ALL", "C")
        .output()
        .ok()?;
    let text = String::from_utf8_lossy(&out.stdout);
    let mut in_card = false;
    for line in text.lines() {
        if line.starts_with("Card #") {
            in_card = false;
        }
        if line.contains("Name: alsa_card.usb-Focusrite") {
            in_card = true;
        }
        if in_card {
            if let Some(p) = line.trim().strip_prefix("Active Profile: ") {
                return Some(p.to_string());
            }
        }
    }
    None
}

#[tauri::command]
fn audio_settings() -> audio::AudioSettings {
    audio::settings()
}

#[tauri::command]
async fn set_buffer_size(dev: State<'_, Shared>, size: u32) -> Result<(), String> {
    if dev.lock().mode != Mode::Live {
        return Err("Im Demo-/Nur-Lese-Modus wird PipeWire nicht verändert".into());
    }
    audio::set_buffer(size).map_err(err)
}

#[tauri::command]
async fn set_safe_mode(dev: State<'_, Shared>, on: bool) -> Result<(), String> {
    if dev.lock().mode != Mode::Live {
        return Err("Im Demo-/Nur-Lese-Modus wird PipeWire nicht verändert".into());
    }
    tauri::async_runtime::spawn_blocking(move || audio::set_safe_mode(on))
        .await
        .map_err(err)?
        .map_err(err)
}

#[tauri::command]
fn read_fc_setup(path: String) -> Result<String, String> {
    audio::read_fc_file(&path).map_err(err)
}

/// Watches ALSA control events and (re)connects when the device appears.
fn spawn_event_thread(app: AppHandle, dev: Shared) {
    thread::spawn(move || {
        loop {
            let card = {
                let mut d = dev.lock();
                if d.card_index().is_none() {
                    match d.connect() {
                        Ok(true) => {
                            let _ = app.emit("device-changed", d.info());
                        }
                        Ok(false) => {}
                        Err(e) => log::warn!("connect failed: {e}"),
                    }
                }
                d.card_index()
            };
            let Some(card) = card else {
                thread::sleep(Duration::from_secs(2));
                continue;
            };

            let evctl = match alsa_ctl::Ctl::open(card, true).and_then(|c| c.subscribe().map(|_| c)) {
                Ok(c) => c,
                Err(e) => {
                    log::warn!("event ctl: {e}");
                    thread::sleep(Duration::from_secs(2));
                    continue;
                }
            };

            loop {
                match evctl.wait_events(500) {
                    Err(e) => {
                        log::warn!("device lost: {e}");
                        let mut d = dev.lock();
                        d.disconnect();
                        let _ = app.emit("device-changed", d.info());
                        break;
                    }
                    Ok(events) => {
                        let mut reload = false;
                        for ev in events {
                            match ev {
                                CtlEvent::Value(numid) => {
                                    let values = dev.lock().refresh(numid);
                                    if let Ok(values) = values {
                                        let _ = app.emit("ctl-changed", CtlChanged { numid, values });
                                    }
                                }
                                CtlEvent::Info(_) | CtlEvent::Removed(_) => reload = true,
                            }
                        }
                        if reload {
                            let mut d = dev.lock();
                            if let Err(e) = d.connect() {
                                log::warn!("reload failed: {e}");
                            }
                            let _ = app.emit("device-changed", d.info());
                        }
                    }
                }
            }
        }
    });
}

/// Streams level meters (~30 Hz) and the sample rate (1 Hz).
fn spawn_meter_thread(app: AppHandle, dev: Shared) {
    thread::spawn(move || {
        let mut tick: u64 = 0;
        let mut last_rate = None;
        loop {
            thread::sleep(Duration::from_millis(33));
            tick += 1;
            let meters = dev.lock().meters();
            if let Some(m) = meters {
                let _ = app.emit("meters", m);
            }
            if tick % 30 == 0 {
                let rate = {
                    let d = dev.lock();
                    if d.mode == Mode::Demo { Some(48000) } else { d.card_index().and_then(device::sample_rate) }
                };
                if rate != last_rate {
                    last_rate = rate;
                    let _ = app.emit("sample-rate", rate);
                }
            }
        }
    });
}

const DEFAULT_DEMO: &str = "Scarlett Gen 3 18i20";

struct Args {
    mode: Mode,
    demo_file: Option<PathBuf>,
    demo_model: Option<String>,
    /// logical window size for screenshots ("1265x1022")
    window_size: Option<(f64, f64)>,
    start: StartOptions,
}

fn parse_args() -> Args {
    let mut args = Args { mode: Mode::Live, demo_file: None, demo_model: None, window_size: None, start: StartOptions::default() };
    let mut it = std::env::args().skip(1);
    while let Some(a) = it.next() {
        match a.as_str() {
            "--read-only" | "--readonly" => args.mode = Mode::ReadOnly,
            "--demo" => args.mode = Mode::Demo,
            "--demo-file" => {
                args.mode = Mode::Demo;
                args.demo_file = it.next().map(PathBuf::from);
            }
            "--demo-model" => {
                args.mode = Mode::Demo;
                args.demo_model = it.next();
            }
            "--animate" => args.start.animate = true,
            "--window-size" => {
                args.window_size = it.next().and_then(|s| {
                    let (w, h) = s.split_once('x')?;
                    Some((w.parse().ok()?, h.parse().ok()?))
                })
            }
            "--output" => args.start.output = it.next(),
            "--mix" => args.start.mix = it.next(),
            "--view" => args.start.view = it.next(),
            "--settings" => args.start.panel = true,
            "--themes" => {
                args.start.panel = true;
                args.start.themes = true;
            }
            "--theme" => args.start.theme = it.next(),
            "--lang" => args.start.language = it.next(),
            "--view-mode" => args.start.view_mode = it.next(),
            _ => {}
        }
    }
    if let Ok(m) = std::env::var("SCARLETTROLS_MODE").or_else(|_| std::env::var("SCARLETT_CONTROL_MODE")) {
        match m.as_str() {
            "demo" => args.mode = Mode::Demo,
            "read-only" | "readonly" => args.mode = Mode::ReadOnly,
            _ => {}
        }
    }
    args
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    env_logger::Builder::from_env(env_logger::Env::default().default_filter_or("info")).init();
    let args = parse_args();
    log::info!("mode: {:?}", args.mode);

    migrate_config();
    let close_to_tray = read_settings().as_ref().map(close_to_tray_of).unwrap_or(true);

    let mut builder = tauri::Builder::default();
    if args.mode == Mode::Live {
        // a second start only brings the running window back (demo and
        // read-only instances may run next to it)
        builder = builder.plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| show_main(app)));
    }
    builder
        .manage(CloseToTray(AtomicBool::new(close_to_tray)))
        .manage(args.start.clone())
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                if window.state::<CloseToTray>().0.load(Ordering::Relaxed) {
                    api.prevent_close();
                    let _ = window.hide();
                }
            }
        })
        .setup(move |app| {
            build_tray(app)?;
            if let (Some((w, h)), Some(win)) = (args.window_size, app.get_webview_window("main")) {
                let _ = win.set_size(tauri::LogicalSize::new(w, h));
            }
            let mut device = Device::new(args.mode);
            if args.mode == Mode::Demo {
                let file = format!("{}.state", args.demo_model.as_deref().unwrap_or(DEFAULT_DEMO));
                if let Some(m) = args.demo_model.as_ref().filter(|m| *m != DEFAULT_DEMO) {
                    let _ = DEMO_MODEL.set(m.clone());
                }
                let bundled = app
                    .path()
                    .resolve(format!("demo/{file}"), tauri::path::BaseDirectory::Resource)
                    .ok()
                    .filter(|p| p.exists())
                    .unwrap_or_else(|| PathBuf::from(format!("../demo/{file}")));
                device.load_demo(&args.demo_file.clone().unwrap_or(bundled))?;
                if args.demo_file.is_some() {
                    device.set_demo_model(args.demo_model.as_deref().unwrap_or(DEFAULT_DEMO));
                }
            }
            let shared: Shared = Arc::new(Mutex::new(device));
            app.manage(shared.clone());
            if args.mode != Mode::Demo {
                spawn_event_thread(app.handle().clone(), shared.clone());
            }
            spawn_meter_thread(app.handle().clone(), shared);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_info,
            get_controls,
            set_controls,
            load_app_state,
            save_app_state,
            list_presets,
            save_preset,
            load_preset,
            delete_preset,
            pipewire_profile,
            audio_settings,
            set_buffer_size,
            set_safe_mode,
            read_fc_setup,
            load_settings,
            save_settings,
            start_options,
            set_tray_labels,
            quit_app,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
