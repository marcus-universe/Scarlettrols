//! Thin, safe wrapper around the ALSA control (ctl) API from `alsa-sys`.
//!
//! The `alsa` crate does not expose integer ranges, enum item names or
//! access flags, which this app needs, so we talk to alsa-lib directly.

use std::ffi::{CStr, CString};
use std::os::raw::{c_int, c_long, c_uint};
use std::ptr;

use alsa_sys as sys;
use anyhow::{Result, anyhow, bail};
use serde::Serialize;

#[derive(Debug, Clone, Copy, Serialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum Kind {
    Bool,
    Int,
    Enum,
    Bytes,
    Other,
}

/// Everything the frontend needs to know about one control element.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Control {
    pub numid: u32,
    pub iface: String,
    pub name: String,
    pub index: u32,
    pub kind: Kind,
    pub count: u32,
    pub min: i64,
    pub max: i64,
    pub step: i64,
    /// dB range in dB (not centi-dB), if the element carries a dB TLV
    pub db_min: Option<f64>,
    pub db_max: Option<f64>,
    /// dB TLV of type DB_LINEAR: value is proportional to amplitude (max = db_max)
    #[serde(skip_serializing_if = "std::ops::Not::not")]
    pub db_linear: bool,
    pub items: Vec<String>,
    /// channel labels (FCP driver: "Sink Analogue 1", "Source Mix A" … per meter)
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub labels: Vec<String>,
    pub readable: bool,
    pub writable: bool,
    pub volatile: bool,
    pub values: Vec<i64>,
}

fn check(ret: c_int, what: &str) -> Result<c_int> {
    if ret < 0 {
        let msg = unsafe { CStr::from_ptr(sys::snd_strerror(ret)) }.to_string_lossy();
        bail!("{what}: {msg} ({ret})");
    }
    Ok(ret)
}

/// Owned `snd_ctl_t` handle.
pub struct Ctl {
    handle: *mut sys::snd_ctl_t,
}

// alsa-lib ctl handles may be moved between threads; we never use one
// handle from two threads at the same time (guarded by a Mutex).
unsafe impl Send for Ctl {}

impl Drop for Ctl {
    fn drop(&mut self) {
        unsafe { sys::snd_ctl_close(self.handle) };
    }
}

struct ElemId(*mut sys::snd_ctl_elem_id_t);
impl ElemId {
    fn new() -> Result<Self> {
        let mut p = ptr::null_mut();
        check(unsafe { sys::snd_ctl_elem_id_malloc(&mut p) }, "elem_id_malloc")?;
        Ok(Self(p))
    }
    fn with_numid(numid: u32) -> Result<Self> {
        let id = Self::new()?;
        unsafe { sys::snd_ctl_elem_id_set_numid(id.0, numid as c_uint) };
        Ok(id)
    }
}
impl Drop for ElemId {
    fn drop(&mut self) {
        unsafe { sys::snd_ctl_elem_id_free(self.0) };
    }
}

struct ElemInfo(*mut sys::snd_ctl_elem_info_t);
impl ElemInfo {
    fn new() -> Result<Self> {
        let mut p = ptr::null_mut();
        check(unsafe { sys::snd_ctl_elem_info_malloc(&mut p) }, "elem_info_malloc")?;
        Ok(Self(p))
    }
}
impl Drop for ElemInfo {
    fn drop(&mut self) {
        unsafe { sys::snd_ctl_elem_info_free(self.0) };
    }
}

struct ElemValue(*mut sys::snd_ctl_elem_value_t);
impl ElemValue {
    fn new() -> Result<Self> {
        let mut p = ptr::null_mut();
        check(unsafe { sys::snd_ctl_elem_value_malloc(&mut p) }, "elem_value_malloc")?;
        Ok(Self(p))
    }
}
impl Drop for ElemValue {
    fn drop(&mut self) {
        unsafe { sys::snd_ctl_elem_value_free(self.0) };
    }
}

/// A change notification for one element.
#[allow(dead_code)]
#[derive(Debug, Clone, Copy)]
pub enum CtlEvent {
    Value(u32),
    Info(u32),
    Removed(u32),
}

impl Ctl {
    pub fn open(card_index: u32, nonblock: bool) -> Result<Self> {
        let name = CString::new(format!("hw:{card_index}"))?;
        let mut handle = ptr::null_mut();
        let mode = if nonblock { sys::SND_CTL_NONBLOCK as c_int } else { 0 };
        check(
            unsafe { sys::snd_ctl_open(&mut handle, name.as_ptr(), mode) },
            "snd_ctl_open",
        )?;
        Ok(Self { handle })
    }

    /// All element numids of this card.
    pub fn numids(&self) -> Result<Vec<u32>> {
        unsafe {
            let mut list = ptr::null_mut();
            check(sys::snd_ctl_elem_list_malloc(&mut list), "elem_list_malloc")?;
            let res = (|| {
                check(sys::snd_ctl_elem_list(self.handle, list), "elem_list")?;
                let count = sys::snd_ctl_elem_list_get_count(list);
                check(sys::snd_ctl_elem_list_alloc_space(list, count), "alloc_space")?;
                check(sys::snd_ctl_elem_list(self.handle, list), "elem_list")?;
                let used = sys::snd_ctl_elem_list_get_used(list);
                let ids = (0..used)
                    .map(|i| sys::snd_ctl_elem_list_get_numid(list, i))
                    .collect();
                sys::snd_ctl_elem_list_free_space(list);
                Ok(ids)
            })();
            sys::snd_ctl_elem_list_free(list);
            res
        }
    }

    /// Full description plus current values of one element.
    pub fn describe(&self, numid: u32) -> Result<Control> {
        unsafe {
            let id = ElemId::with_numid(numid)?;
            let info = ElemInfo::new()?;
            sys::snd_ctl_elem_info_set_id(info.0, id.0);
            check(sys::snd_ctl_elem_info(self.handle, info.0), "elem_info")?;
            sys::snd_ctl_elem_info_get_id(info.0, id.0);

            let name = CStr::from_ptr(sys::snd_ctl_elem_id_get_name(id.0))
                .to_string_lossy()
                .into_owned();
            let iface_raw = sys::snd_ctl_elem_id_get_interface(id.0);
            let iface = CStr::from_ptr(sys::snd_ctl_elem_iface_name(iface_raw))
                .to_string_lossy()
                .into_owned();
            let index = sys::snd_ctl_elem_id_get_index(id.0);

            let kind = match sys::snd_ctl_elem_info_get_type(info.0) {
                sys::SND_CTL_ELEM_TYPE_BOOLEAN => Kind::Bool,
                sys::SND_CTL_ELEM_TYPE_INTEGER | sys::SND_CTL_ELEM_TYPE_INTEGER64 => Kind::Int,
                sys::SND_CTL_ELEM_TYPE_ENUMERATED => Kind::Enum,
                sys::SND_CTL_ELEM_TYPE_BYTES => Kind::Bytes,
                _ => Kind::Other,
            };
            let count = sys::snd_ctl_elem_info_get_count(info.0);
            let readable = sys::snd_ctl_elem_info_is_readable(info.0) != 0;
            let writable = sys::snd_ctl_elem_info_is_writable(info.0) != 0;
            let volatile = sys::snd_ctl_elem_info_is_volatile(info.0) != 0;

            let (mut min, mut max, mut step) = (0i64, 1i64, 1i64);
            let mut items = Vec::new();
            let (mut db_min, mut db_max) = (None, None);
            match kind {
                Kind::Int => {
                    min = sys::snd_ctl_elem_info_get_min(info.0) as i64;
                    max = sys::snd_ctl_elem_info_get_max(info.0) as i64;
                    step = (sys::snd_ctl_elem_info_get_step(info.0) as i64).max(1);
                    let (mut lo, mut hi): (c_long, c_long) = (0, 0);
                    if sys::snd_ctl_get_dB_range(self.handle, id.0, &mut lo, &mut hi) >= 0 {
                        db_min = Some(lo as f64 / 100.0);
                        db_max = Some(hi as f64 / 100.0);
                    }
                }
                _ => {}
            }
            let tlv = if kind == Kind::Int && sys::snd_ctl_elem_info_is_tlv_readable(info.0) != 0 {
                self.read_tlv(&id)
            } else {
                Vec::new()
            };
            let labels = channel_labels(&tlv, count as usize);
            let db_linear = tlv.first() == Some(&TLVT_DB_LINEAR);
            match kind {
                Kind::Enum => {
                    let n = sys::snd_ctl_elem_info_get_items(info.0);
                    max = n as i64 - 1;
                    for i in 0..n {
                        sys::snd_ctl_elem_info_set_item(info.0, i);
                        check(sys::snd_ctl_elem_info(self.handle, info.0), "elem_info item")?;
                        items.push(
                            CStr::from_ptr(sys::snd_ctl_elem_info_get_item_name(info.0))
                                .to_string_lossy()
                                .into_owned(),
                        );
                    }
                }
                _ => {}
            }

            let mut ctl = Control {
                numid,
                iface,
                name,
                index,
                kind,
                count,
                min,
                max,
                step,
                db_min,
                db_max,
                db_linear,
                items,
                labels,
                readable,
                writable,
                volatile,
                values: Vec::new(),
            };
            if readable && matches!(kind, Kind::Bool | Kind::Int | Kind::Enum) {
                ctl.values = self.read(numid, kind, count)?;
            }
            Ok(ctl)
        }
    }

    /// Raw TLV words of an element (empty if it cannot be read).
    fn read_tlv(&self, id: &ElemId) -> Vec<c_uint> {
        let mut tlv = vec![0 as c_uint; 4096];
        let size = (tlv.len() * std::mem::size_of::<c_uint>()) as c_uint;
        if unsafe { sys::snd_ctl_elem_tlv_read(self.handle, id.0, tlv.as_mut_ptr(), size) } < 0 {
            return Vec::new();
        }
        let len = (tlv[1] as usize).div_ceil(4).min(tlv.len() - 2);
        tlv.truncate(len + 2);
        tlv
    }

    pub fn read(&self, numid: u32, kind: Kind, count: u32) -> Result<Vec<i64>> {
        unsafe {
            let id = ElemId::with_numid(numid)?;
            let val = ElemValue::new()?;
            sys::snd_ctl_elem_value_set_id(val.0, id.0);
            check(sys::snd_ctl_elem_read(self.handle, val.0), "elem_read")?;
            Ok((0..count)
                .map(|i| match kind {
                    Kind::Bool => sys::snd_ctl_elem_value_get_boolean(val.0, i) as i64,
                    Kind::Int => sys::snd_ctl_elem_value_get_integer(val.0, i) as i64,
                    Kind::Enum => sys::snd_ctl_elem_value_get_enumerated(val.0, i) as i64,
                    _ => 0,
                })
                .collect())
        }
    }

    pub fn write(&self, numid: u32, kind: Kind, values: &[i64]) -> Result<()> {
        unsafe {
            let id = ElemId::with_numid(numid)?;
            let val = ElemValue::new()?;
            sys::snd_ctl_elem_value_set_id(val.0, id.0);
            // read first so that untouched channels keep their value
            check(sys::snd_ctl_elem_read(self.handle, val.0), "elem_read")?;
            for (i, &v) in values.iter().enumerate() {
                let i = i as c_uint;
                match kind {
                    Kind::Bool => sys::snd_ctl_elem_value_set_boolean(val.0, i, (v != 0) as c_long),
                    Kind::Int => sys::snd_ctl_elem_value_set_integer(val.0, i, v as c_long),
                    Kind::Enum => sys::snd_ctl_elem_value_set_enumerated(val.0, i, v as c_uint),
                    _ => return Err(anyhow!("element type not writable")),
                }
            }
            check(sys::snd_ctl_elem_write(self.handle, val.0), "elem_write")?;
            Ok(())
        }
    }

    pub fn subscribe(&self) -> Result<()> {
        check(unsafe { sys::snd_ctl_subscribe_events(self.handle, 1) }, "subscribe")?;
        Ok(())
    }

    /// Wait up to `timeout_ms` for events and drain them.
    pub fn wait_events(&self, timeout_ms: i32) -> Result<Vec<CtlEvent>> {
        unsafe {
            let n = check(sys::snd_ctl_poll_descriptors_count(self.handle), "poll count")?;
            let mut fds = vec![libc::pollfd { fd: 0, events: 0, revents: 0 }; n as usize];
            sys::snd_ctl_poll_descriptors(self.handle, fds.as_mut_ptr().cast(), n as c_uint);
            let r = libc::poll(fds.as_mut_ptr(), n as libc::nfds_t, timeout_ms);
            if r <= 0 {
                return Ok(Vec::new());
            }
            let mut ev = ptr::null_mut();
            check(sys::snd_ctl_event_malloc(&mut ev), "event_malloc")?;
            let mut out = Vec::new();
            loop {
                let r = sys::snd_ctl_read(self.handle, ev);
                if r == -libc::ENODEV {
                    sys::snd_ctl_event_free(ev);
                    bail!("device disconnected");
                }
                if r <= 0 {
                    break;
                }
                if sys::snd_ctl_event_get_type(ev) != sys::SND_CTL_EVENT_ELEM {
                    continue;
                }
                let mask = sys::snd_ctl_event_elem_get_mask(ev);
                let numid = sys::snd_ctl_event_elem_get_numid(ev);
                if mask as u64 == sys::SND_CTL_EVENT_MASK_REMOVE as u64 {
                    out.push(CtlEvent::Removed(numid));
                    continue;
                }
                if mask & (sys::SND_CTL_EVENT_MASK_VALUE as c_uint) != 0 {
                    out.push(CtlEvent::Value(numid));
                }
                if mask & (sys::SND_CTL_EVENT_MASK_INFO as c_uint) != 0 {
                    out.push(CtlEvent::Info(numid));
                }
            }
            sys::snd_ctl_event_free(ev);
            Ok(out)
        }
    }
}

const TLVT_DB_LINEAR: c_uint = 2;
const TLVT_FCP_CHANNEL_LABELS: c_uint = 0x110;

/// Channel labels from an FCP channel-label TLV (empty if absent).
fn channel_labels(tlv: &[c_uint], count: usize) -> Vec<String> {
    if tlv.len() < 2 || tlv[0] != TLVT_FCP_CHANNEL_LABELS {
        return Vec::new();
    }
    let len = tlv[1] as usize;
    let bytes: Vec<u8> = tlv[2..].iter().flat_map(|w| w.to_ne_bytes()).take(len).collect();
    let labels: Vec<String> = bytes
        .split(|b| *b == 0)
        .take(count)
        .map(|l| String::from_utf8_lossy(l).into_owned())
        .collect();
    if labels.len() == count { labels } else { Vec::new() }
}

/// Focusrite's USB vendor id.
pub const FOCUSRITE_VENDOR: &str = "1235";

/// ALSA card indices and USB ids ("1235:8215") of all Focusrite interfaces.
pub fn find_focusrite_cards() -> Vec<(u32, String)> {
    (0..32)
        .filter_map(|i| {
            let id = std::fs::read_to_string(format!("/proc/asound/card{i}/usbid")).ok()?;
            let id = id.trim().to_ascii_lowercase();
            id.starts_with(&format!("{FOCUSRITE_VENDOR}:")).then_some((i, id))
        })
        .collect()
}
