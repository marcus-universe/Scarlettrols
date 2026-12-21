//! Device access with three safety modes: live, read-only and demo.

use std::collections::HashMap;
use std::path::Path;

use anyhow::{Result, anyhow, bail};
use serde::Serialize;

use crate::alsa_ctl::{Control, Ctl, Kind, find_card_by_usb_id};
use crate::statefile::parse_state;

pub const USB_ID: &str = "1235:8215"; // Scarlett 18i20 3rd Gen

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
    pub app_version: String,
    pub sample_rate: Option<u32>,
}

pub struct Device {
    pub mode: Mode,
    ctl: Option<Ctl>,
    card_index: Option<u32>,
    controls: Vec<Control>,
    by_numid: HashMap<u32, usize>,
    meter_numid: Option<u32>,
    demo_tick: u64,
}

impl Device {
    pub fn new(mode: Mode) -> Self {
        Self {
            mode,
            ctl: None,
            card_index: None,
            controls: Vec::new(),
            by_numid: HashMap::new(),
            meter_numid: None,
            demo_tick: 0,
        }
    }

    pub fn load_demo(&mut self, path: &Path) -> Result<()> {
        let src = std::fs::read_to_string(path)
            .map_err(|e| anyhow!("cannot read demo state {}: {e}", path.display()))?;
        self.set_controls(parse_state(&src)?);
        Ok(())
    }

    /// Try to (re)connect to the hardware. Returns true when connected.
    pub fn connect(&mut self) -> Result<bool> {
        if self.mode == Mode::Demo {
            return Ok(true);
        }
        let Some(card) = find_card_by_usb_id(USB_ID) else {
            self.disconnect();
            return Ok(false);
        };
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
            None if self.mode == Mode::Demo => {
                self.demo_tick += 1;
                Some(demo_meters(c.count as usize, self.demo_tick))
            }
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
            usb_id: USB_ID.into(),
            app_version: env!("CARGO_PKG_VERSION").into(),
            sample_rate: card.map_or(Some(48000), sample_rate),
        }
    }
}

/// Current sample rate of a running stream, if any.
pub fn sample_rate(card: u32) -> Option<u32> {
    let s = std::fs::read_to_string(format!("/proc/asound/card{card}/stream0")).ok()?;
    s.lines()
        .find_map(|l| l.trim().strip_prefix("Momentary freq = "))
        .and_then(|l| l.split_whitespace().next())
        .and_then(|n| n.parse().ok())
}

/// Smooth pseudo-random meter animation for demo mode.
fn demo_meters(n: usize, tick: u64) -> Vec<i64> {
    let t = tick as f64 / 30.0;
    (0..n)
        .map(|i| {
            let f = 0.7 + (i as f64 * 0.37) % 1.3;
            let phase = i as f64 * 1.7;
            let env = 0.5 + 0.5 * (t * f + phase).sin();
            let wobble = 0.5 + 0.5 * (t * 7.3 * f + phase * 3.1).sin();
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
        assert!(d.connect().unwrap(), "Scarlett 18i20 not found");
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
