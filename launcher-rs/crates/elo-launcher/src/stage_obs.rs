//! OBS, driven from this machine: its scenes, its stream, its recording.
//!
//! OBS has a control socket of its own (obs-websocket v5, built in since OBS
//! 28: Tools → WebSocket Server Settings). The show runner (`stage_show.rs`)
//! uses it to cut between scenes and to start and end what OBS sends. The
//! password is OBS's own, kept here 0600 and sent to loopback alone, as the
//! hash OBS asks for.

use crate::stage;
use serde_json::{json, Value};
use std::net::{SocketAddr, TcpStream};
use std::path::{Path, PathBuf};
use std::time::{Duration, Instant};
use tungstenite::{Message, WebSocket};

pub const DEFAULT_PORT: u16 = 4455;
const WAIT: Duration = Duration::from_secs(4);

pub fn password_path(state: &Path) -> PathBuf {
    stage::dir(state).join("obs.password")
}

pub fn password(state: &Path) -> String {
    std::fs::read_to_string(password_path(state)).unwrap_or_default().trim().to_string()
}

pub fn save_password(state: &Path, p: &str) -> Result<(), String> {
    let p = p.trim();
    if p.len() > 200 || p.chars().any(char::is_control) {
        return Err("that isn't a password OBS would make".into());
    }
    std::fs::create_dir_all(stage::dir(state)).map_err(|e| e.to_string())?;
    stage::write_private(&password_path(state), p.as_bytes()).map_err(|e| e.to_string())
}

/// base64(sha256(base64(sha256(password + salt)) + challenge)).
pub fn auth(password: &str, salt: &str, challenge: &str) -> String {
    use sha2::{Digest, Sha256};
    let once = |s: String| crate::stage_voice::base64_encode(&Sha256::digest(s.as_bytes()));
    once(once(format!("{password}{salt}")) + challenge)
}

pub struct Obs {
    ws: WebSocket<TcpStream>,
    n: u64,
}

impl Obs {
    /// Connect and identify. One is opened for each errand: they are far apart,
    /// and OBS may be closed and opened between them.
    pub fn connect(state: &Path) -> Result<Obs, String> {
        let port = stage::load_config(state).pointer("/show_obs_port").and_then(Value::as_u64)
            .and_then(|p| u16::try_from(p).ok()).unwrap_or(DEFAULT_PORT);
        let tcp = TcpStream::connect_timeout(&SocketAddr::from(([127, 0, 0, 1], port)), Duration::from_secs(2))
            .map_err(|_| "OBS isn't open, or its WebSocket server is off (Tools → WebSocket Server Settings)".to_string())?;
        tcp.set_read_timeout(Some(WAIT)).ok();
        tcp.set_write_timeout(Some(WAIT)).ok();
        let (ws, _) = tungstenite::client(format!("ws://127.0.0.1:{port}/"), tcp)
            .map_err(|_| format!("something other than OBS is on port {port}"))?;
        let mut o = Obs { ws, n: 0 };
        let hello = o.read()?;
        let mut me = json!({"rpcVersion": 1, "eventSubscriptions": 0});
        if let (Some(salt), Some(challenge)) = (hello["d"]["authentication"]["salt"].as_str(),
                                                hello["d"]["authentication"]["challenge"].as_str()) {
            let p = password(state);
            if p.is_empty() {
                return Err("OBS wants its WebSocket password: Tools → WebSocket Server Settings → Show Connect Info".into());
            }
            me["authentication"] = json!(auth(&p, salt, challenge));
        }
        o.send(json!({"op": 1, "d": me}))?;
        match o.read() {
            Ok(v) if v["op"] == 2 => Ok(o),
            _ => Err("OBS didn't take the password: copy it again from Tools → WebSocket Server Settings".into()),
        }
    }

    fn send(&mut self, v: Value) -> Result<(), String> {
        self.ws.send(Message::text(v.to_string())).map_err(|_| "OBS closed the connection".into())
    }

    fn read(&mut self) -> Result<Value, String> {
        let until = Instant::now() + WAIT;
        while Instant::now() < until {
            match self.ws.read() {
                Ok(Message::Text(t)) => return serde_json::from_str(t.as_str()).map_err(|_| "OBS sent something odd".into()),
                Ok(Message::Close(_)) | Err(_) => break,
                Ok(_) => {}
            }
        }
        Err("OBS stopped answering".into())
    }

    pub fn ask(&mut self, what: &str, data: Value) -> Result<Value, String> {
        self.n += 1;
        let id = format!("elo-{}", self.n);
        self.send(json!({"op": 6, "d": {"requestType": what, "requestId": id, "requestData": data}}))?;
        loop {
            let v = self.read()?;
            if v["op"] == 7 && v["d"]["requestId"] == json!(id) {
                return if v["d"]["requestStatus"]["result"] == true {
                    Ok(v["d"]["responseData"].clone())
                } else {
                    let why = v["d"]["requestStatus"]["comment"].as_str().unwrap_or("it didn't say why");
                    Err(format!("OBS refused {what}: {}", stage::clean_text(why, 160)))
                };
            }
        }
    }

    pub fn scenes(&mut self) -> Result<Vec<String>, String> {
        Ok(self.ask("GetSceneList", json!({}))?["scenes"].as_array().into_iter().flatten()
            .filter_map(|s| s["sceneName"].as_str().map(String::from)).collect())
    }

    pub fn cut(&mut self, scene: &str) -> Result<(), String> {
        self.ask("SetCurrentProgramScene", json!({"sceneName": scene})).map(|_| ())
    }

    /// Is this output going?
    pub fn on(&mut self, out: Out) -> Result<bool, String> {
        Ok(self.ask(out.status(), json!({}))?["outputActive"] == true)
    }

    /// Turn an output on or off, and wait until it is. Already so is done.
    pub fn turn(&mut self, out: Out, on: bool, wait: Duration) -> Result<(), String> {
        if self.on(out)? == on {
            return Ok(());
        }
        self.ask(out.verb(on), json!({}))?;
        let until = Instant::now() + wait;
        while Instant::now() < until {
            if self.on(out)? == on {
                return Ok(());
            }
            std::thread::sleep(Duration::from_millis(250));
        }
        Err(match (out, on) {
            (Out::Stream, true) => "OBS didn't go live: check its stream settings",
            (Out::Stream, false) => "OBS didn't stop streaming",
            (Out::Record, true) => "OBS didn't start recording: check its recording folder",
            (Out::Record, false) => "OBS didn't stop recording",
        }.into())
    }
}

impl Drop for Obs {
    fn drop(&mut self) {
        let _ = self.ws.close(None);
        let _ = self.ws.flush();
    }
}

/// What OBS can send: the stream, or for a rehearsal a recording.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Out {
    Stream,
    Record,
}

impl Out {
    fn status(self) -> &'static str {
        if self == Out::Stream { "GetStreamStatus" } else { "GetRecordStatus" }
    }
    fn verb(self, on: bool) -> &'static str {
        match (self, on) {
            (Out::Stream, true) => "StartStream",
            (Out::Stream, false) => "StopStream",
            (Out::Record, true) => "StartRecord",
            (Out::Record, false) => "StopRecord",
        }
    }
}
