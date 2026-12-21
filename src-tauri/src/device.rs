//! Device access with three safety modes: live, read-only and demo.

use std::collections::HashMap;
use std::path::Path;

use anyhow::{Result, anyhow, bail};
use serde::Serialize;

use crate::alsa_ctl::{Control, Ctl, Kind, find_focusrite_cards};
use crate::statefile::parse_state;

/// Model names by USB product id (Focusrite vendor 1235).
const MODELS: &[(&str, &str)] = &[
    ("8203", "Scarlett 6i6 (2nd Gen)"),
    ("8204", "Scarlett 18i8 (2nd Gen)"),
    ("8201", "Scarlett 18i20 (2nd Gen)"),
    ("8211", "Scarlett Solo (3rd Gen)"),
    ("8210", "Scarlett 2i2 (3rd Gen)"),
    ("8212", "Scarlett 4i4 (3rd Gen)"),
    ("8213", "Scarlett 8i6 (3rd Gen)"),
    ("8214", "Scarlett 18i8 (3rd Gen)"),
    ("8215", "Scarlett 18i20 (3rd Gen)"),
    ("8218", "Scarlett Solo (4th Gen)"),
    ("8219", "Scarlett 2i2 (4th Gen)"),
    ("821a", "Scarlett 4i4 (4th Gen)"),
    ("821b", "Scarlett 16i16 (4th Gen)"),
    ("821c", "Scarlett 18i16 (4th Gen)"),
    ("821d", "Scarlett 18i20 (4th Gen)"),
    ("8216", "Vocaster One"),
    ("8217", "Vocaster Two"),
    ("8206", "Clarett 2Pre USB"),
    ("8207", "Clarett 4Pre USB"),
    ("8208", "Clarett 8Pre USB"),
    ("820a", "Clarett+ 2Pre"),
    ("820b", "Clarett+ 4Pre"),
    ("820c", "Clarett+ 8Pre"),
];

/// Human-readable model name for a USB id, falling back to the USB product string.
pub fn model_name(usb_id: &str, card: Option<u32>) -> String {
    let product = usb_id.split(':').nth(1).unwrap_or("");
    if let Some((_, name)) = MODELS.iter().find(|(id, _)| *id == product) {
        return (*name).into();
    }
    card.and_then(|i| std::fs::read_to_string(format!("/sys/class/sound/card{i}/device/../product")).ok())
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| "Focusrite interface".into())
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "kebab-case")]
pub enum Mode {
    /// reads and writes the real interface
    Live,
    /// reads the real interface, refuses every write
    ReadOnly,
    /// in-memory copy of a saved state file; hardware is never touched
    Demo,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DeviceInfo {
    pub mode: Mode,
    pub connected: bool,
    pub card_index: Option<u32>,
    pub card_name: String,
    pub serial: Option<String>,
    pub usb_id: String,
    /// "Scarlett 18i20 (3rd Gen)"
    pub model: String,
    pub app_version: String,
    pub sample_rate: Option<u32>,
}

pub struct Device {
    pub mode: Mode,
    ctl: Option<Ctl>,
    card_index: Option<u32>,
    usb_id: String,
    demo_model: Option<String>,
    controls: Vec<Control>,
    by_numid: HashMap<u32, usize>,
    meter_numid: Option<u32>,
    demo_start: std::time::Instant,
}

impl Device {
    pub fn new(mode: Mode) -> Self {
        Self {
            mode,
            ctl: None,
            card_index: None,
            usb_id: String::new(),
            demo_model: None,
            controls: Vec::new(),
            by_numid: HashMap::new(),
            meter_numid: None,
            demo_start: std::time::Instant::now(),
        }
    }

    pub fn load_demo(&mut self, path: &Path) -> Result<()> {
        let src = std::fs::read_to_string(path)
            .map_err(|e| anyhow!("cannot read demo state {}: {e}", path.display()))?;
        self.set_controls(parse_state(&src)?);
        // demo files are named like "Scarlett Gen 3 18i20.state"
        self.demo_model = path.file_stem().map(|s| demo_model_name(&s.to_string_lossy()));
        Ok(())
    }

    /// Model shown for a demo state file ("Scarlett Gen 3 18i20" style name).
    pub fn set_demo_model(&mut self, stem: &str) {
        self.demo_model = Some(demo_model_name(stem));
    }

    /// Try to (re)connect to the hardware. Returns true when connected.
    pub fn connect(&mut self) -> Result<bool> {
        if self.mode == Mode::Demo {
            return Ok(true);
        }
        let Some((card, usb_id)) = find_focusrite_cards().into_iter().next() else {
            self.disconnect();
            return Ok(false);
        };
        self.usb_id = usb_id;
        let ctl = Ctl::open(card, false)?;
        let mut controls = Vec::new();
        for numid in ctl.numids()? {
            match ctl.describe(numid) {
                Ok(c) => controls.push(c),
                Err(e) => log::warn!("skip numid {numid}: {e}"),
            }
        }
        self.ctl = Some(ctl);
        self.card_index = Some(card);
        self.set_controls(controls);
        log::info!("connected to card {card} ({} controls)", self.controls.len());
        Ok(true)
    }

    pub fn disconnect(&mut self) {
        self.ctl = None;
        self.card_index = None;
        self.controls.clear();
        self.by_numid.clear();
        self.meter_numid = None;
    }

    pub fn is_connected(&self) -> bool {
        self.mode == Mode::Demo || self.ctl.is_some()
    }

    pub fn card_index(&self) -> Option<u32> {
        self.card_index
    }

    fn set_controls(&mut self, controls: Vec<Control>) {
        self.by_numid = controls.iter().enumerate().map(|(i, c)| (c.numid, i)).collect();
        self.meter_numid = controls.iter().find(|c| c.name == "Level Meter").map(|c| c.numid);
        self.controls = controls;
    }

    pub fn controls(&self) -> &[Control] {
        &self.controls
    }

    fn get(&self, numid: u32) -> Result<&Control> {
        self.by_numid
            .get(&numid)
            .map(|&i| &self.controls[i])
            .ok_or_else(|| anyhow!("unknown control numid {numid}"))
    }

    /// Re-read one control from hardware (after a change event).
    pub fn refresh(&mut self, numid: u32) -> Result<Vec<i64>> {
        let c = self.get(numid)?.clone();
        if let Some(ctl) = &self.ctl {
            let values = ctl.read(numid, c.kind, c.count)?;
            let i = self.by_numid[&numid];
            self.controls[i].values = values.clone();
            return Ok(values);
        }
        Ok(c.values)
    }

    /// Write values to a control. Read-only mode refuses; demo mode only
    /// updates the in-memory copy.
    pub fn write(&mut self, numid: u32, values: &[i64]) -> Result<Vec<i64>> {
        let c = self.get(numid)?.clone();
        if !c.writable {
            bail!("'{}' is read-only", c.name);
        }
        if values.len() > c.count as usize {
            bail!("'{}' has only {} values", c.name, c.count);
        }
        let clamped: Vec<i64> = values.iter().map(|v| (*v).clamp(c.min, c.max)).collect();
        match self.mode {
            Mode::ReadOnly => {
                log::warn!("read-only: refused write {} = {:?}", c.name, clamped);
                bail!("Nur-Lese-Modus: '{}' wurde nicht geändert", c.name);
            }
            Mode::Demo => {
                let i = self.by_numid[&numid];
                for (j, v) in clamped.iter().enumerate() {
                    self.controls[i].values[j] = *v;
                }
                Ok(self.controls[i].values.clone())
            }
            Mode::Live => {
                let ctl = self.ctl.as_ref().ok_or_else(|| anyhow!("device not connected"))?;
                log::info!("write {} = {:?}", c.name, clamped);
                ctl.write(numid, c.kind, &clamped)?;
                self.refresh(numid)
            }
        }
    }

    /// Current raw level meter values (0..4095).
    pub fn meters(&mut self) -> Option<Vec<i64>> {
        let numid = self.meter_numid?;
        let c = self.get(numid).ok()?.clone();
        match &self.ctl {
            Some(ctl) => ctl.read(numid, Kind::Int, c.count).ok(),
            None if self.mode == Mode::Demo => Some(demo_meters(c.count as usize, self.demo_start.elapsed().as_secs_f64())),
            None => None,
        }
    }

    pub fn info(&self) -> DeviceInfo {
        let card = self.card_index;
        DeviceInfo {
            mode: self.mode,
            connected: self.is_connected(),
            card_index: card,
            card_name: card
                .and_then(|i| std::fs::read_to_string(format!("/proc/asound/card{i}/id")).ok())
                .map(|s| s.trim().to_string())
                .unwrap_or_else(|| "Demo".into()),
            serial: card.and_then(|i| {
                std::fs::read_to_string(format!("/sys/class/sound/card{i}/device/../serial"))
                    .ok()
                    .map(|s| s.trim().to_string())
            }),
            usb_id: self.usb_id.clone(),
            model: match &self.demo_model {
                Some(m) if self.mode == Mode::Demo => m.clone(),
                _ => model_name(&self.usb_id, card),
            },
            app_version: env!("CARGO_PKG_VERSION").into(),
            sample_rate: card.map_or(Some(48000), sample_rate),
        }
    }
}

/// "Scarlett Gen 3 18i20" → "Scarlett 18i20 (3rd Gen)", "Clarett Plus 8Pre" → "Clarett+ 8Pre"
pub fn demo_model_name(stem: &str) -> String {
    let w: Vec<&str> = stem.split_whitespace().collect();
    if let ["Scarlett", "Gen", g, model] = w.as_slice() {
        let nth = match *g {
            "1" => "1st",
            "2" => "2nd",
            "3" => "3rd",
            _ => "4th",
        };
        return format!("Scarlett {model} ({nth} Gen)");
    }
    stem.replace("Clarett Plus", "Clarett+")
}

/// Current sample rate of a running stream, if any.
pub fn sample_rate(card: u32) -> Option<u32> {
    let s = std::fs::read_to_string(format!("/proc/asound/card{card}/stream0")).ok()?;
    s.lines()
        .find_map(|l| l.trim().strip_prefix("Momentary freq = "))
        .and_then(|l| l.split_whitespace().next())
        .and_then(|n| n.parse().ok())
}

/// Demo meters repeat after this many seconds (seamless screen-recording loops).
pub const DEMO_LOOP_SECONDS: f64 = 8.0;

/// Smooth pseudo-random meter animation for demo mode; `t` in seconds.
fn demo_meters(n: usize, t: f64) -> Vec<i64> {
    let w = std::f64::consts::TAU / DEMO_LOOP_SECONDS;
    (0..n)
        .map(|i| {
            // whole cycles per loop, so the pattern repeats exactly
            let f = w * (1 + i % 3) as f64;
            let phase = i as f64 * 1.7;
            let env = 0.5 + 0.5 * (t * f + phase).sin();
            let wobble = 0.5 + 0.5 * (t * w * (9 + i % 5) as f64 + phase * 3.1).sin();
            let active = i % 5 != 3;
            if !active {
                return 0;
            }
            let db = -60.0 + 58.0 * env * (0.75 + 0.25 * wobble);
            (4095.0 * 10f64.powf(db / 20.0)) as i64
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Reads (never writes) the real interface and compares with the demo
    /// state layout. Run with: cargo test -- --ignored live_read
    #[test]
    #[ignore]
    fn live_read() {
        let mut d = Device::new(Mode::ReadOnly);
        assert!(d.connect().unwrap(), "no Focusrite interface found");
        let c = d.controls().to_vec();
        assert!(c.len() > 400);
        let pcm9 = c.iter().find(|c| c.name == "PCM 09 Capture Enum").unwrap();
        println!("PCM 09 = {}", pcm9.items[pcm9.values[0] as usize]);
        let mix = c.iter().find(|c| c.name == "Mix G Input 08 Playback Volume").unwrap();
        println!("Mix G In 08 = {} ({:?}..{:?} dB)", mix.values[0], mix.db_min, mix.db_max);
        assert_eq!(d.meters().unwrap().len(), 65);
        // a write in read-only mode must be refused
        assert!(d.write(pcm9.numid, &[0]).is_err());
        println!("{:?}", d.info());
    }
}

#[cfg(test)]
mod live_write {
    use super::*;

    fn find(d: &Device, name: &str) -> Control {
        d.controls().iter().find(|c| c.name == name).unwrap().clone()
    }

    /// Writes ONLY to unused controls and restores them immediately:
    /// - gain of mixer input 24 on Mix A (bus A is unused, input 24 is Off)
    /// - PCM 19/20 capture source (ADAT 7/8 → Mix G/H → back)
    /// Run with: cargo test -- --ignored live_write_roundtrip --test-threads=1
    #[test]
    #[ignore]
    fn live_write_roundtrip() {
        let mut d = Device::new(Mode::Live);
        assert!(d.connect().unwrap());

        let gain = find(&d, "Mix A Input 24 Playback Volume");
        let before = gain.values.clone();
        let after = d.write(gain.numid, &[100]).unwrap();
        assert_eq!(after, vec![100]);
        let restored = d.write(gain.numid, &before).unwrap();
        assert_eq!(restored, before);

        for (pcm, mix) in [("PCM 19 Capture Enum", "Mix G"), ("PCM 20 Capture Enum", "Mix H")] {
            let c = find(&d, pcm);
            let old = c.values.clone();
            let idx = c.items.iter().position(|i| i == mix).unwrap() as i64;
            assert_eq!(d.write(c.numid, &[idx]).unwrap(), vec![idx]);
            assert_eq!(d.write(c.numid, &old).unwrap(), old);
            println!("{pcm}: {} → {mix} → {}", c.items[old[0] as usize], c.items[old[0] as usize]);
        }
    }
}
