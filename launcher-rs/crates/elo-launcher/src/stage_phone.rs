//! A stop button on your phone.
//!
//! The stage answers only this machine (`stage.rs`), so a phone can't reach
//! it, and shouldn't. Instead the stage asks: a Telegram bot of your own, which
//! this machine polls. Nothing listens, no port opens, and nobody else's server
//! is in it but Telegram's.
//!
//! You make the bot (@BotFather, `/newbot`) and paste its token on the desk or
//! into `elo stage phone telegram`. It answers one private chat: the one that
//! sends the code the stage shows, within ten minutes. From then on that chat
//! can stop the agent (quiet, *be right back* on screen), let it go on, take
//! the stream off the air, and ask how things stand; and the stage writes to it
//! when a person is needed: the safety check stopped answering, or someone in
//! chat may be in danger.
//!
//! ⚠ One program may poll a bot. If your agent's harness has a Telegram bot,
//! make a second one for this.

use crate::stage::{self, Shared};
use elo_net::Net;
use serde_json::{json, Value};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Arc;
use std::time::{Duration, Instant};

const PAIR_FOR: Duration = Duration::from_secs(600);
const PAIR_TRIES: u32 = 8;
/// A press older than this was meant for a stage that has since moved on.
const STALE_SECS: u64 = 120;

/// A code waiting to be sent from the owner's phone.
#[derive(Debug, Clone)]
pub struct Pairing {
    pub code: String,
    until: Instant,
    tries: u32,
}

impl Pairing {
    pub fn fresh() -> Pairing {
        Pairing { code: format!("{:06}", stage::rand_u64() % 1_000_000), until: Instant::now() + PAIR_FOR, tries: 0 }
    }
}

fn api() -> String {
    std::env::var("TELEGRAM_API_BASE").ok().filter(|b| !b.is_empty())
        .unwrap_or_else(|| "https://api.telegram.org".into()).trim_end_matches('/').to_string()
}

pub fn token_path(state: &Path) -> PathBuf {
    stage::dir(state).join("telegram.token")
}

pub fn token(state: &Path) -> Option<String> {
    std::fs::read_to_string(token_path(state)).ok().map(|t| t.trim().to_string()).filter(|t| token_ok(t))
}

/// `123456789:AA…`, as BotFather writes them. It goes into a url path, so the
/// shape is a wall and not a nicety.
pub fn token_ok(t: &str) -> bool {
    t.len() <= 100 && t.split_once(':').is_some_and(|(id, key)| {
        (6..=12).contains(&id.len()) && id.bytes().all(|b| b.is_ascii_digit())
            && key.len() >= 30 && key.bytes().all(|b| b.is_ascii_alphanumeric() || b"_-".contains(&b))
    })
}

fn chat(state: &Path) -> Option<i64> {
    stage::load_config(state).pointer("/phone/chat").and_then(Value::as_i64)
}

pub fn public(state: &Path) -> Value {
    let cfg = stage::load_config(state);
    json!({"bot": cfg.pointer("/phone/bot").cloned().unwrap_or(Value::Null),
           "paired": token(state).is_some() && cfg.pointer("/phone/chat").and_then(Value::as_i64).is_some()})
}

/// One call. The token is in the url, so it is taken out of any error.
fn call(net: &Net, token: &str, method: &str, body: &Value) -> Result<Value, String> {
    let got = net.request_bytes("POST", &format!("{}/bot{token}/{method}", api()), &[("accept", "application/json")],
                                Some(("application/json", body.to_string().into_bytes())), 4 << 20);
    match got.value {
        Some(b) => serde_json::from_slice::<Value>(&b).ok().filter(|v| v["ok"] == true).map(|v| v["result"].clone())
            .ok_or_else(|| "Telegram sent something odd".into()),
        None => Err(match got.status {
            Some(401 | 404) => "Telegram doesn't know that bot: check the token @BotFather gave you".into(),
            Some(409) => "another program is reading this bot: make one just for the stage".into(),
            Some(429) => "Telegram asked us to slow down".into(),
            _ if !got.reachable => "couldn't reach Telegram".into(),
            _ => got.why.replace(token, "…").chars().take(200).collect(),
        }),
    }
}

fn keys() -> Value {
    json!({"keyboard": [["Stop", "Go on"], ["End the stream", "Status"]], "resize_keyboard": true, "is_persistent": true})
}

fn send(net: &Net, token: &str, chat: i64, text: &str) -> Result<Value, String> {
    call(net, token, "sendMessage", &json!({"chat_id": chat, "text": text, "reply_markup": keys()}))
}

/// Write to the owner's phone, if there is one. Off this thread: whatever
/// needed saying is not kept waiting on Telegram.
pub fn tell(state: &Path, text: String) {
    let state = state.to_path_buf();
    std::thread::spawn(move || tell_now(&state, &text));
}

/// [`tell`], waited for: from a process about to end.
pub fn tell_now(state: &Path, text: &str) {
    if let (Some(token), Some(chat)) = (token(state), chat(state)) {
        for wait in [0u64, 3, 10] {
            std::thread::sleep(Duration::from_secs(wait));
            if send(&Net::new(), &token, chat, text).is_ok() {
                return;
            }
        }
    }
}

/// Take a bot's token, and give the code its owner sends it. The bot that was
/// here before, and the chat it answered, are forgotten.
pub fn pair(hub: &Shared, new: &str) -> Value {
    let new = new.trim();
    if !token_ok(new) {
        return json!({"t": "error", "why": "that isn't a bot token: @BotFather writes them like 123456789:AA…"});
    }
    let bot = match call(&Net::new(), new, "getMe", &json!({})) {
        Ok(me) => stage::clean_text(me["username"].as_str().unwrap_or("your bot"), 40),
        Err(why) => return json!({"t": "error", "why": why}),
    };
    let pairing = Pairing::fresh();
    let code = pairing.code.clone();
    {
        let mut h = hub.lock().unwrap_or_else(|p| p.into_inner());
        let state = h.state_dir();
        let mut cfg = stage::load_config(&state);
        cfg["phone"] = json!({"bot": bot});
        let kept = std::fs::create_dir_all(stage::dir(&state))
            .and_then(|_| stage::write_private(&token_path(&state), new.as_bytes()))
            .and_then(|_| stage::save_config(&state, &cfg));
        if let Err(e) = kept {
            return json!({"t": "error", "why": e.to_string()});
        }
        h.set_pairing(Some(pairing));
    }
    start(hub);
    json!({"t": "ack", "op": "phone", "bot": bot, "code": code})
}

/// Forget the bot.
pub fn off(hub: &Shared) {
    let mut h = hub.lock().unwrap_or_else(|p| p.into_inner());
    let state = h.state_dir();
    let _ = std::fs::remove_file(token_path(&state));
    let mut cfg = stage::load_config(&state);
    cfg.as_object_mut().map(|o| o.remove("phone"));
    let _ = stage::save_config(&state, &cfg);
    h.set_pairing(None);
    h.phone_gen().fetch_add(1, Ordering::SeqCst);
}

/// Start listening, if there is a bot. One listener: an older one sees the
/// generation move and stops.
pub fn start(hub: &Shared) {
    let (state, gen, current) = {
        let h = hub.lock().unwrap_or_else(|p| p.into_inner());
        let current = h.phone_gen();
        (h.state_dir(), current.fetch_add(1, Ordering::SeqCst) + 1, current)
    };
    if let Some(token) = token(&state) {
        let hub = Arc::clone(hub);
        std::thread::spawn(move || run(hub, state, token, gen, current));
    }
}

fn run(hub: Shared, state: PathBuf, token: String, gen: u64, current: Arc<AtomicU64>) {
    let net = Net::new();
    let mut offset = 0i64;
    let mut trouble = 0u32;
    while current.load(Ordering::SeqCst) == gen {
        let got = call(&net, &token, "getUpdates",
                       &json!({"offset": offset, "timeout": 25, "allowed_updates": ["message"]}));
        if current.load(Ordering::SeqCst) != gen {
            return;
        }
        let list = match got {
            Ok(v) => {
                trouble = 0;
                v
            }
            Err(_) => {
                trouble = (trouble + 1).min(5);
                std::thread::sleep(Duration::from_secs(1 << trouble));
                continue;
            }
        };
        for u in list.as_array().into_iter().flatten() {
            offset = offset.max(u["update_id"].as_i64().unwrap_or(0) + 1);
            if let Some((to, text)) = press(&hub, &state, &u["message"]) {
                let _ = send(&net, &token, to, &text);
            }
        }
    }
}

/// One message to the bot, and what to answer it. `None`: say nothing, which
/// is what everyone but the owner gets.
pub fn press(hub: &Shared, state: &Path, m: &Value) -> Option<(i64, String)> {
    let from = m["chat"]["id"].as_i64()?;
    if m["chat"]["type"] != "private" || m["from"]["id"].as_i64() != Some(from) {
        return None; // a group is many hands
    }
    let text = m["text"].as_str().unwrap_or("").trim().trim_start_matches('/').to_lowercase();
    if chat(state) != Some(from) {
        if !paired(hub, state, &text) {
            return None;
        }
        let mut cfg = stage::load_config(state);
        cfg["phone"]["chat"] = json!(from);
        stage::save_config(state, &cfg).ok()?;
        stage::refresh(hub);
        return Some((from, "This is your stage's remote now.\n\nStop: quiet at once, be right back on screen.\n\
                            Go on: talk again.\nEnd the stream: off the air.\n\nIt also writes to you if a person is needed.".into()));
    }
    if stage::now_secs().saturating_sub(m["date"].as_u64().unwrap_or(0)) > STALE_SECS {
        return None;
    }
    let who = stage::agent_name(state);
    Some((from, match text.as_str() {
        "stop" | "quiet" | "mute" => {
            stage::set_quiet(hub, true, "your phone");
            format!("{who} is quiet, and the stream shows be right back.")
        }
        "go on" | "go" | "resume" => {
            stage::set_quiet(hub, false, "your phone");
            format!("{who} can talk again.")
        }
        "end the stream" | "end" => stage::off_air(hub, "your phone"),
        "skip" => crate::stage_show::skip(state).map_or("There is no show left today.".into(), |n| format!("{n} is off for today.")),
        "status" | "start" => stage::how_it_stands(hub),
        _ => "Stop, Go on, End the stream, Skip or Status.".into(),
    }))
}

/// Is this the code we are waiting for?
fn paired(hub: &Shared, state: &Path, text: &str) -> bool {
    // A bot answers one phone: a new one is paired from the desk, by its token.
    if chat(state).is_some() {
        return false;
    }
    let mut h = hub.lock().unwrap_or_else(|p| p.into_inner());
    let Some(p) = h.pairing() else { return false };
    if Instant::now() > p.until || p.tries >= PAIR_TRIES {
        h.set_pairing(None);
        return false;
    }
    let right = text == p.code;
    h.set_pairing(if right { None } else { Some(Pairing { tries: p.tries + 1, ..p }) });
    right
}
