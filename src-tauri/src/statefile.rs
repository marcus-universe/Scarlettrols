//! Parser for `alsactl store` state files.
//!
//! Used by demo mode: the app runs entirely against an in-memory copy of a
//! saved device state and never touches real hardware.

use std::collections::BTreeMap;

use anyhow::{Result, bail};

use crate::alsa_ctl::{Control, Kind};

#[derive(Debug, Clone)]
enum Node {
    Value(String),
    Block(Vec<(String, Node)>),
}

fn tokenize(src: &str) -> Vec<String> {
    let mut out = Vec::new();
    let mut chars = src.chars().peekable();
    while let Some(&c) = chars.peek() {
        if c.is_whitespace() {
            chars.next();
        } else if c == '#' {
            for c in chars.by_ref() {
                if c == '\n' {
                    break;
                }
            }
        } else if c == '{' || c == '}' {
            out.push(c.to_string());
            chars.next();
        } else if c == '\'' || c == '"' {
            let quote = c;
            chars.next();
            let mut s = String::from("\u{1}"); // marker: quoted
            for c in chars.by_ref() {
                if c == quote {
                    break;
                }
                s.push(c);
            }
            out.push(s);
        } else {
            let mut s = String::new();
            while let Some(&c) = chars.peek() {
                if c.is_whitespace() || c == '{' || c == '}' {
                    break;
                }
                s.push(c);
                chars.next();
            }
            out.push(s);
        }
    }
    out
}

fn unquote(s: &str) -> String {
    s.strip_prefix('\u{1}').unwrap_or(s).to_string()
}

fn parse_block(tokens: &[String], pos: &mut usize) -> Result<Vec<(String, Node)>> {
    let mut entries = Vec::new();
    while *pos < tokens.len() {
        let key = &tokens[*pos];
        if key == "}" {
            *pos += 1;
            return Ok(entries);
        }
        *pos += 1;
        let Some(next) = tokens.get(*pos) else { bail!("unexpected end after {key}") };
        if next == "{" {
            *pos += 1;
            let block = parse_block(tokens, pos)?;
            entries.push((unquote(key), Node::Block(block)));
        } else {
            *pos += 1;
            entries.push((unquote(key), Node::Value(unquote(next))));
        }
    }
    Ok(entries)
}

fn get<'a>(block: &'a [(String, Node)], key: &str) -> Option<&'a Node> {
    block.iter().find(|(k, _)| k == key).map(|(_, v)| v)
}

fn get_str<'a>(block: &'a [(String, Node)], key: &str) -> Option<&'a str> {
    match get(block, key) {
        Some(Node::Value(v)) => Some(v.as_str()),
        _ => None,
    }
}

/// Parse the biggest `state.<card> { ... }` section of an alsactl state file
/// (saved states may contain more than one card).
pub fn parse_state(src: &str) -> Result<Vec<Control>> {
    let tokens = tokenize(src);
    let mut pos = 0;
    let top = parse_block(&tokens, &mut pos)?;
    let Some(card) = top
        .iter()
        .filter(|(k, _)| k.starts_with("state."))
        .filter_map(|(_, n)| if let Node::Block(b) = n { Some(b) } else { None })
        .max_by_key(|b| b.len())
    else {
        bail!("no state.<card> section found");
    };

    let mut controls = Vec::new();
    for (key, node) in card {
        let Some(numid) = key.strip_prefix("control.").and_then(|n| n.parse::<u32>().ok()) else {
            continue;
        };
        let Node::Block(b) = node else { continue };
        let Some(Node::Block(comment)) = get(b, "comment") else { continue };

        let kind = match get_str(comment, "type").unwrap_or("") {
            "BOOLEAN" => Kind::Bool,
            "INTEGER" | "INTEGER64" => Kind::Int,
            "ENUMERATED" => Kind::Enum,
            "BYTES" => Kind::Bytes,
            _ => Kind::Other,
        };
        let count: u32 = get_str(comment, "count").and_then(|c| c.parse().ok()).unwrap_or(1);
        let access = get_str(comment, "access").unwrap_or("read");

        let mut items: BTreeMap<u32, String> = BTreeMap::new();
        for (k, v) in comment {
            if let (Some(i), Node::Value(name)) = (k.strip_prefix("item."), v) {
                if let Ok(i) = i.parse() {
                    items.insert(i, name.clone());
                }
            }
        }
        let items: Vec<String> = items.into_values().collect();

        let (mut min, mut max, mut step) = (0i64, 1i64, 1i64);
        if let Some(range) = get_str(comment, "range") {
            // '0 - 127 (step 1)'
            let nums: Vec<i64> = range
                .split(|c: char| !(c.is_ascii_digit() || c == '-'))
                .filter_map(|s| s.parse().ok())
                .collect();
            if nums.len() >= 2 {
                min = nums[0];
                max = nums[1];
            }
            if nums.len() >= 3 {
                step = nums[2].max(1);
            }
        }
        if kind == Kind::Enum {
            min = 0;
            max = items.len() as i64 - 1;
        }
        let db = |k: &str| get_str(comment, k).and_then(|v| v.parse::<f64>().ok()).map(|v| v / 100.0);

        let parse_value = |v: &str| -> i64 {
            match kind {
                Kind::Bool => (v == "true") as i64,
                Kind::Enum => items.iter().position(|i| i == v).unwrap_or(0) as i64,
                _ => v.parse().unwrap_or(0),
            }
        };
        let mut values = vec![0i64; count as usize];
        if let Some(v) = get_str(b, "value") {
            values[0] = parse_value(v);
        } else if let Some(Node::Block(vals)) = get(b, "value") {
            for (k, v) in vals {
                if let (Ok(i), Node::Value(v)) = (k.parse::<usize>(), v) {
                    if i < values.len() {
                        values[i] = parse_value(v);
                    }
                }
            }
        }
        for (k, v) in b {
            if let (Some(i), Node::Value(v)) = (k.strip_prefix("value."), v) {
                if let Ok(i) = i.parse::<usize>() {
                    if i < values.len() {
                        values[i] = parse_value(v);
                    }
                }
            }
        }

        controls.push(Control {
            numid,
            iface: get_str(b, "iface").unwrap_or("MIXER").to_string(),
            name: get_str(b, "name").unwrap_or("").to_string(),
            index: get_str(b, "index").and_then(|i| i.parse().ok()).unwrap_or(0),
            kind,
            count,
            min,
            max,
            step,
            db_min: db("dbmin"),
            db_max: db("dbmax"),
            db_linear: get_str(comment, "tlv").is_some_and(|t| t.starts_with("00000002")),
            items,
            labels: Vec::new(),
            readable: access.contains("read"),
            writable: access.contains("write"),
            volatile: access.contains("volatile"),
            values,
        });
    }
    controls.sort_by_key(|c| c.numid);
    Ok(controls)
}

#[cfg(test)]
mod tests {
    use super::*;

    const DEMO: &str = include_str!("../../demo/Scarlett Gen 3 18i20.state");

    #[test]
    fn parses_demo_state() {
        let c = parse_state(DEMO).unwrap();
        assert!(c.len() > 400, "only {} controls", c.len());
        let pcm9 = c.iter().find(|c| c.name == "PCM 09 Capture Enum").unwrap();
        assert_eq!(pcm9.kind, Kind::Enum);
        assert_eq!(pcm9.items.len(), 52);
        let mix = c.iter().find(|c| c.name == "Mix A Input 01 Playback Volume").unwrap();
        assert_eq!((mix.min, mix.max), (0, 184));
        assert_eq!(mix.db_min, Some(-80.0));
        assert_eq!(mix.db_max, Some(12.0));
        let clock = c.iter().find(|c| c.name == "Clock Source Clock Source").unwrap();
        assert_eq!(clock.items[0], "Internal");
        let meter = c.iter().find(|c| c.name == "Level Meter").unwrap();
        assert_eq!(meter.count, 65);
    }
}

#[cfg(test)]
mod fixture {
    /// Writes the demo state as JSON for the TypeScript model tests:
    /// cargo test -- --ignored export_fixture
    #[test]
    #[ignore]
    fn export_fixture() {
        let c = super::parse_state(include_str!("../../demo/Scarlett Gen 3 18i20.state")).unwrap();
        std::fs::create_dir_all("../tests/fixtures/models").unwrap();
        std::fs::write("../tests/fixtures/controls.json", serde_json::to_string(&c).unwrap()).unwrap();
        // one fixture per bundled demo model
        for entry in std::fs::read_dir("../demo").unwrap().flatten() {
            let path = entry.path();
            if path.extension().is_none_or(|e| e != "state") {
                continue;
            }
            let c = super::parse_state(&std::fs::read_to_string(&path).unwrap()).unwrap();
            let stem = path.file_stem().unwrap().to_string_lossy().into_owned();
            std::fs::write(format!("../tests/fixtures/models/{stem}.json"), serde_json::to_string(&c).unwrap()).unwrap();
        }
    }
}
