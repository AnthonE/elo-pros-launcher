//! You as the avatar: the desk's microphone moves its mouth and, if you turn
//! the webcam on, your head and face move its own. The desk measures; this is
//! the shape a measurement may take, and where the face tracker comes from.
//!
//! Neither sound nor picture reaches the hub: the desk's page listens and
//! looks, and sends a few numbers, thirty times a second.

use crate::stage::{self, Shared};
use elo_depot::Fetcher;
use serde_json::{json, Map, Value};
use std::path::{Path, PathBuf};
use std::sync::Mutex;

/// The face's shapes a frame may name (ARKit's, as the tracker writes them),
/// each 0 to 1. The page asks a body for these and uses the ones it has.
pub const SHAPES: [&str; 16] = [
    "jawOpen", "mouthPucker", "mouthFunnel", "mouthSmileLeft", "mouthSmileRight", "mouthFrownLeft",
    "mouthFrownRight", "browInnerUp", "browOuterUpLeft", "browOuterUpRight", "browDownLeft", "browDownRight",
    "eyeBlinkLeft", "eyeBlinkRight", "eyeSquintLeft", "eyeSquintRight",
];
const MOUTHS: [&str; 7] = ["aa", "ih", "ou", "ee", "oh", "mm", ""];

/// One measurement, checked: `talk` (you are speaking), `mouth` ([shape,
/// open], from the microphone), and with the webcam `head` (turn, nod and
/// tilt in radians, then across, up and near in metres), `gaze` (right and
/// up, -1 to 1) and `face`.
pub fn frame(op: &Value) -> Result<Value, String> {
    let num = |v: &Value, lo: f64, hi: f64| v.as_f64().filter(|x| x.is_finite()).map(|x| x.clamp(lo, hi));
    let mut out = json!({"t": "you", "on": true, "talk": op["talk"] == json!(true)});
    if let Some(m) = op.get("mouth").filter(|m| !m.is_null()) {
        let shape = m[0].as_str().filter(|s| MOUTHS.contains(s)).ok_or("mouth is [shape, open]")?;
        out["mouth"] = json!([shape, num(&m[1], 0.0, 1.0).ok_or("mouth is [shape, open]")?]);
    }
    if let Some(h) = op.get("head").filter(|h| !h.is_null()) {
        let a = h.as_array().filter(|a| a.len() == 6).ok_or("head is six numbers")?;
        let xs: Vec<f64> = a.iter().enumerate()
            .filter_map(|(i, v)| if i < 3 { num(v, -1.2, 1.2) } else { num(v, -0.5, 0.5) }).collect();
        if xs.len() != 6 {
            return Err("head is six numbers".into());
        }
        out["head"] = json!(xs);
    }
    if let Some(g) = op.get("gaze").filter(|g| !g.is_null()) {
        let (x, y) = (num(&g[0], -1.0, 1.0), num(&g[1], -1.0, 1.0));
        out["gaze"] = json!([x.ok_or("gaze is two numbers")?, y.ok_or("gaze is two numbers")?]);
    }
    if let Some(f) = op.get("face").filter(|f| !f.is_null()) {
        let o = f.as_object().ok_or("face is shapes by name")?;
        let mut got = Map::new();
        for (k, v) in o {
            if !SHAPES.contains(&k.as_str()) {
                return Err(format!("no face shape {k:?}"));
            }
            got.insert(k.clone(), json!(num(v, 0.0, 1.0).ok_or("a face shape is 0 to 1")?));
        }
        out["face"] = Value::Object(got);
    }
    Ok(out)
}

/// The face tracker: Google's MediaPipe Face Landmarker (Apache 2.0), fetched
/// once when you first turn the webcam on, from npm's mirror and Google's
/// model store, each file checked against the sha256 here. It isn't in the
/// binary because most people never turn it on and it would double the size.
///
/// ⚠ Its code tries to report usage to Google. The desk's page may connect to
/// this hub and nowhere else (`stage::respond`'s CSP), which is what stops it.
pub struct TrackerFile {
    pub name: &'static str,
    pub url: &'static str,
    pub sha256: &'static str,
    pub bytes: i64,
}

pub const TRACKER: [TrackerFile; 4] = [
    TrackerFile {
        name: "vision_bundle.mjs",
        url: "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/vision_bundle.mjs",
        sha256: "841243fae6e875aabc14ee1578edb8ca3eb718aaa2914685dedb9ad198a5e43e",
        bytes: 168_229,
    },
    TrackerFile {
        name: "vision_wasm_internal.js",
        url: "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm/vision_wasm_internal.js",
        sha256: "67b4ad679449712b3711f2979a580f893980e05e6ccec74c89149094387ed8b4",
        bytes: 345_233,
    },
    TrackerFile {
        name: "vision_wasm_internal.wasm",
        url: "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm/vision_wasm_internal.wasm",
        sha256: "19a52123f13011bc106556d5c40f5deda922e01220ebb9acca9b2c7292bd0122",
        bytes: 13_793_926,
    },
    TrackerFile {
        name: "face_landmarker.task",
        url: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
        sha256: "64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff",
        bytes: 3_758_596,
    },
];

pub fn tracker_dir(state: &Path) -> PathBuf {
    stage::dir(state).join("face-tracker")
}

fn good(path: &Path, want: &str) -> bool {
    elo_depot::sha256_file(path).is_ok_and(|got| got == want)
}

/// The tracker, on this machine and whole; what is missing or damaged is
/// fetched again. One at a time: a second ask waits and finds it done.
pub fn ensure_tracker(state: &Path, net: &dyn Fetcher) -> Result<bool, String> {
    static ONE: Mutex<()> = Mutex::new(());
    let _one = ONE.lock().unwrap_or_else(|p| p.into_inner());
    let dir = tracker_dir(state);
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let mut fetched = false;
    for f in &TRACKER {
        let path = dir.join(f.name);
        if good(&path, f.sha256) {
            continue;
        }
        let part = dir.join(format!("{}.part", f.name));
        net.fetch_sized(f.url, &part, f.bytes).map_err(|e| format!("the face tracker didn't download: {e}"))?;
        if !good(&part, f.sha256) {
            let _ = std::fs::remove_file(&part);
            return Err(format!("the face tracker's {} isn't the file it should be, so it wasn't kept", f.name));
        }
        std::fs::rename(&part, &path).map_err(|e| e.to_string())?;
        fetched = true;
    }
    Ok(fetched)
}

/// One of its files, for the desk's page.
pub fn tracker_file(state: &Path, name: &str) -> Option<(&'static str, Vec<u8>)> {
    let f = TRACKER.iter().find(|f| f.name == name)?;
    let ctype = match name.rsplit('.').next() {
        Some("mjs" | "js") => "text/javascript; charset=utf-8",
        Some("wasm") => "application/wasm",
        _ => "application/octet-stream",
    };
    std::fs::read(tracker_dir(state).join(f.name)).ok().map(|b| (ctype, b))
}

/// `POST /you/tracker`: have it ready.
pub fn get_tracker(hub: &Shared) -> Value {
    let state = hub.lock().map(|h| h.state_dir()).unwrap_or_default();
    match ensure_tracker(&state, &elo_net::Net::new()) {
        Ok(fetched) => json!({"t": "ack", "op": "you/tracker", "fetched": fetched}),
        Err(why) => json!({"t": "error", "why": why}),
    }
}

/// Does a glb carry a face that moves (shapes for a jaw, or for eyelids)?
pub fn has_shapes(glb: &Path) -> bool {
    let Ok(b) = std::fs::read(glb) else { return false };
    let Some(n) = b.get(12..16).and_then(|x| x.try_into().ok()).map(u32::from_le_bytes) else { return false };
    let Some(head) = b.get(20..20 + n as usize) else { return false };
    let Ok(j) = serde_json::from_slice::<Value>(head) else { return false };
    j["meshes"].as_array().is_some_and(|ms| ms.iter().any(|m| {
        m["extras"]["targetNames"].as_array().is_some_and(|t| t.iter().any(|n| {
            n.as_str().is_some_and(|n| n == "jawOpen" || n.starts_with("eyeBlink"))
        }))
    }))
}
