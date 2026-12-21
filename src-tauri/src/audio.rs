//! PipeWire streaming settings (Focusrite Control "Streaming Settings").
//!
//! - Buffer Size → smallest graph quantum (`clock.min-quantum`). Uses the
//!   user's `audio-rate buffer N` script when present (it also persists the
//!   value for the next login), otherwise `pw-metadata` directly.
//! - Safe Mode → a WirePlumber drop-in with a bigger ALSA period and
//!   headroom for the Scarlett nodes; needs a WirePlumber restart.

use std::path::PathBuf;
use std::process::Command;

use anyhow::{Result, anyhow, bail};
use serde::Serialize;

pub const BUFFERS: [u32; 6] = [64, 128, 256, 512, 1024, 2048];
const SAFE_FILE: &str = "51-scarlettrols-safe-mode.conf";
/// name used before the app was renamed; still recognised and cleaned up
const SAFE_FILE_OLD: &str = "51-scarlettcontrol-safe-mode.conf";
const SAFE_PERIOD: u32 = 512;
const SAFE_HEADROOM: u32 = 1024;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AudioSettings {
    pub rate: Option<u32>,
    pub min_quantum: Option<u32>,
    pub buffers: Vec<u32>,
    pub safe_mode: bool,
    /// ALSA period / headroom of the Scarlett nodes (from the WirePlumber rules)
    pub period: u32,
    pub headroom: u32,
    /// `audio-rate` helper found (persists the buffer across logins)
    pub persistent: bool,
}

fn home() -> PathBuf {
    dirs::home_dir().unwrap_or_else(|| PathBuf::from("/"))
}

fn wp_dir() -> PathBuf {
    dirs::config_dir().unwrap_or_else(|| home().join(".config")).join("wireplumber/wireplumber.conf.d")
}

fn audio_rate() -> Option<PathBuf> {
    let p = home().join(".local/bin/audio-rate");
    p.exists().then_some(p)
}

fn meta_get(key: &str) -> Option<u32> {
    let out = Command::new("pw-metadata").args(["-n", "settings", "0", key]).output().ok()?;
    let s = String::from_utf8_lossy(&out.stdout);
    let v = s.split(&format!("key:'{key}' value:'")).nth(1)?.split('\'').next()?;
    v.parse().ok()
}

/// period-size / headroom set for the Scarlett in any WirePlumber drop-in
/// (later files win, like WirePlumber's own ordering).
fn wp_value(key: &str, default: u32) -> u32 {
    let mut files: Vec<PathBuf> = std::fs::read_dir(wp_dir())
        .into_iter()
        .flatten()
        .flatten()
        .map(|e| e.path())
        .filter(|p| p.extension().is_some_and(|e| e == "conf"))
        .collect();
    files.sort();
    let mut v = default;
    for f in files {
        let Ok(s) = std::fs::read_to_string(&f) else { continue };
        if !(s.contains("Focusrite") || s.contains("Scarlett")) {
            continue;
        }
        for line in s.lines() {
            let l = line.trim();
            if let Some(rest) = l.strip_prefix(key) {
                if let Some(n) = rest.trim_start_matches([' ', '=']).split_whitespace().next().and_then(|n| n.parse().ok()) {
                    v = n;
                }
            }
        }
    }
    v
}

pub fn settings() -> AudioSettings {
    AudioSettings {
        rate: meta_get("clock.force-rate").filter(|r| *r > 0).or_else(|| meta_get("clock.rate")),
        min_quantum: meta_get("clock.min-quantum"),
        buffers: BUFFERS.to_vec(),
        safe_mode: wp_dir().join(SAFE_FILE).exists() || wp_dir().join(SAFE_FILE_OLD).exists(),
        period: wp_value("api.alsa.period-size", 1024),
        headroom: wp_value("api.alsa.headroom", 0),
        persistent: audio_rate().is_some(),
    }
}

pub fn set_buffer(n: u32) -> Result<()> {
    if !BUFFERS.contains(&n) {
        bail!("ungültige Puffergröße {n}");
    }
    let status = match audio_rate() {
        Some(script) => Command::new(script).args(["buffer", &n.to_string()]).status()?,
        None => Command::new("pw-metadata")
            .args(["-n", "settings", "0", "clock.min-quantum", &n.to_string()])
            .status()?,
    };
    if !status.success() {
        bail!("Puffer ließ sich nicht setzen");
    }
    Ok(())
}

fn safe_conf() -> String {
    format!(
        "# Written by Scarlettrols (Safe Mode). Delete this file to turn Safe Mode off.\n\
         # Bigger ALSA period and headroom for the Focusrite interface: fewer dropouts,\n\
         # more latency. Overrides other Scarlett drop-ins.\n\
         monitor.alsa.rules = [\n  {{\n    matches = [\n      {{ node.name = \"~alsa_.*Focusrite.*\" }}\n      {{ node.name = \"~alsa_.*hw_USB.*\" }}\n    ]\n    actions = {{\n      update-props = {{\n        api.alsa.period-size = {SAFE_PERIOD}\n        api.alsa.headroom = {SAFE_HEADROOM}\n      }}\n    }}\n  }}\n]\n"
    )
}

/// Write/remove the drop-in and restart WirePlumber (audio drops ~2 s).
pub fn set_safe_mode(on: bool) -> Result<()> {
    let file = wp_dir().join(SAFE_FILE);
    let old = wp_dir().join(SAFE_FILE_OLD);
    if old.exists() {
        std::fs::remove_file(&old)?;
    }
    if on {
        std::fs::create_dir_all(wp_dir())?;
        std::fs::write(&file, safe_conf())?;
    } else if file.exists() {
        std::fs::remove_file(&file)?;
    }
    let ok = Command::new("systemctl").args(["--user", "restart", "wireplumber.service"]).status()?.success();
    if !ok {
        return Err(anyhow!("WirePlumber-Neustart fehlgeschlagen"));
    }
    // routing helpers that hold links to the Scarlett nodes
    for unit in ["scarlett-loopback.service", "vr-audio-setup.service"] {
        let active = Command::new("systemctl").args(["--user", "is-active", "--quiet", unit]).status().map(|s| s.success()).unwrap_or(false);
        if active {
            std::thread::sleep(std::time::Duration::from_millis(1500));
            let _ = Command::new("systemctl").args(["--user", "restart", unit]).status();
        }
    }
    if let Some(script) = audio_rate() {
        let _ = Command::new(script).arg("restore").status();
    }
    Ok(())
}

/// Decoded XML of a Focusrite Control setup file (.ff = base64 XML).
pub fn read_fc_file(path: &str) -> Result<String> {
    use base64::Engine;
    if !path.to_lowercase().ends_with(".ff") {
        bail!("keine Focusrite-Control-Datei (.ff)");
    }
    let raw = std::fs::read(path)?;
    if raw.len() > 4 * 1024 * 1024 {
        bail!("Datei zu groß");
    }
    let text: Vec<u8> = raw.into_iter().filter(|b| !b.is_ascii_whitespace()).collect();
    let xml = match base64::engine::general_purpose::STANDARD.decode(&text) {
        Ok(x) => x,
        Err(_) => text, // already plain XML
    };
    let xml = String::from_utf8(xml)?;
    if !xml.trim_start().starts_with("<device") {
        bail!("unerwartetes Format");
    }
    Ok(xml)
}

#[cfg(test)]
mod tests {
    /// Live: switches buffer 256 → back and Safe Mode on → off (audio drops twice).
    /// cargo test live_audio_roundtrip -- --ignored --nocapture
    #[test]
    #[ignore]
    fn live_audio_roundtrip() {
        let before = super::settings();
        println!("vorher: {before:?}");
        let orig = before.min_quantum.expect("min-quantum");
        let test = if orig == 256 { 512 } else { 256 };
        super::set_buffer(test).unwrap();
        assert_eq!(super::settings().min_quantum, Some(test));
        super::set_buffer(orig).unwrap();
        assert_eq!(super::settings().min_quantum, Some(orig));

        super::set_safe_mode(!before.safe_mode).unwrap();
        let mid = super::settings();
        println!("Safe Mode umgeschaltet: {mid:?}");
        assert_eq!(mid.safe_mode, !before.safe_mode);
        std::thread::sleep(std::time::Duration::from_secs(3));
        super::set_safe_mode(before.safe_mode).unwrap();
        let after = super::settings();
        println!("nachher: {after:?}");
        assert_eq!(after.safe_mode, before.safe_mode);
        assert_eq!(after.min_quantum, before.min_quantum);
        assert_eq!(after.period, before.period);
        assert_eq!(after.headroom, before.headroom);
    }

    #[test]
    fn safe_conf_mentions_scarlett() {
        let c = super::safe_conf();
        assert!(c.contains("api.alsa.headroom = 1024"));
        assert!(c.contains("Focusrite"));
    }
}
