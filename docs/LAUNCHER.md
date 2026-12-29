---
status: live
lane: [platform]
updated: 2026-12-29
about: "the desktop client — the 2003 Steam client ripped and pointed at Elo: what it is, the three things it may never become, the manifest/depot seam a game plugs into, how it is packaged for Linux and Windows, and how Gates arrives on it when its desktop build ships. §6c is friends: who is playing where, a Join that follows them, and the signed changes, from the terminal or the window. §10o is the UX pass: the shelves that had no buttons, the stock dialogs, the lock screen and the icons. §10p is the second: shelves that scroll, a smaller library icon, and the rows that were being drawn off the window. §10q is Chat in the window, read straight off the relay so it survives the origin, and linking its key to the wallet (and unlinking it). §10r is the wallet: recovery words, balances read off the chain, and sends checked and shown before the passphrase. §10s is trading: `elo trade` and the Pairs window. §10t is the same account on Solana: one set of words, two addresses, sends on either chain and moves between them. §10u is Skins: selling our items on OpenSea from `elo skins` and the window, the one typed-data signature. §10v is the October review of every crate: signing, the door, installs, the windows and the command line. §10w is speed: parallel installs, faster hashing and unlock, and no network on the window's thread. §10x is game mode: GameMode on Linux, above-normal priority on Windows, and the booster tricks it refuses. §10y is the stage: an agent's body on your screen for OBS, a VRM, a rigged glb with moves, or pictures with captions and a voice (ElevenLabs built in), driven by the agent over a local MCP tool; the owner's own voice through a microphone and its body's moves in Gates reaching it; viewers' chat from Twitch, YouTube and Kick reaching it past the owner's filters; going live everywhere from one OBS stream; and posting recordings to YouTube. §10z is the rig desk: clips moved between any two humanoid rigs, a clip as a VRMA, a model as a README block, in `crates/elo-rig` and in the browser at animate.html. §10zb is crash dumps: the folder a game writes one to, and the offer to send it, with a bug report, after a crash."
---

# LAUNCHER.md — the desktop client

> Operator, 2026-08-04: *"Im on Ubuntu, make me a steam launcher rip for elo…
> and plan for Gates to work with it. i plan a desktop build soon."*
>
> The client is **built, packaged and downloadable** — `launcher-rs/`, Rust,
> one binary with no runtime for a player to install.
> Gates' side of it is **declared in a file rather than in code**:
> `data/launcher/gates.manifest.json` exists with both build rows deliberately
> empty, and filling either one is a one-line edit in that file with **no
> launcher change**. That seam is most of what this page is about.
> Derive the test count, never quote it — this line said `188/188` for a day
> after it had become 342:
> `cd launcher-rs && cargo test --workspace` · `python3 meter/test_launcher_api.py`
>
> ⚠ **The move to Rust is done, and the Rust client is the one that ships**
> (operator, 2026-08-05: *"should we make the launcher Rust instead of python.
> i like rust"*). `launcher-rs/` has the depot seam, the updater, the CLI, all
> seven windows, the vault and the broker. ⚠ **The Python+tkinter client was
> DELETED 2026-08-07** — this page said it "still runs" until 2026-08-12. Do not
> reintroduce one. §10 is the reasoning, §10b9 is the packaging. **The native client is what `/download.html` hands out, and it is
> the only one with a Windows build.**

## 0 · One screen

A desktop program that opens Elo's games, browses the curated catalog,
shows what a wallet holds, reads chat, watches the origin and the chain,
and — when a title publishes one — installs, hash-verifies and starts a native
build.

    sudo apt install ./elo_0.1.0_amd64.deb          # from /download.html
    elo-gui                                          # or `elo` for the CLI

...on Windows, unzip `elo-<v>-windows-x86_64.zip` and run `elo-gui.exe` —
no installer and no redistributable. Or from a checkout:

    cd launcher-rs && cargo build --release

**A `Depends:` field is the only thing that turns a missing library into
`apt`'s problem instead of a player's**, which is why the `.deb` exists at all.
For the native client that library is the X11/pango stack the window links —
**derived off the ELF, never typed**, and the build fails on any soname the
package does not declare (§10b9). `dpkg -i` reads none of it: it leaves the
package unconfigured and the app still broken, which is why `/download.html`
says so in bold.

⚠ **The published sha256 is a weaker claim than reproducibility, and it says
so.** `launcher-rs/build_release.py` can only pin the container; rustc writes
its build path into the binary, so the hash answers *"did I get the bytes Elo
published"* and never *"can I rebuild them"*. A checksum sold as
reproducibility that is not reproducible teaches a reader that checking is
theatre.

⚠ **What that costs, stated because it used to be covered.** A second packager
was stdlib-deterministic end to end, so `--check` could prove the committed
artifact was the one the tree builds, and `test_site.py` ran it — a hash proves
what an artifact *is* and never that it is *current*. That check died with the
client it belonged to (2026-08-07) and has no native equivalent. **The
staleness gap is open**, and the fix when it comes is a build stamp in the
binary rather than a stricter hash.

The client needs a toolchain to *build* and nothing at all to *run*, which is
what buys it Windows: no pip, no Node, no bundled runtime, no build step for a
player. That is the same posture the website takes (`SITE-PLATFORM.md`) and for
the same reason — a storefront whose client needs a toolchain to audit is a
storefront nobody audits. `launcher-rs/README.md` is the practical page; this
one is the design.

**The look is a rip, and it is sourced.** The chrome is the 2003/2004 client's
olive, cross-checked against `resource/styles/steam.styles` in
`ungstein/OG-Steam` — the same file the website's `--store-muted: #a0aa95`
already came from (`SITE-PLATFORM.md` §14a). The *meaning* colours are Elo's
and unchanged: a solid green fill is reserved for an act that moves money or a
state armed on chain, gold marks in-build, and `test_launcher.py` fails on a
Play button wearing green. That law is the website's (§14b); porting the skin
did not get to relax it.

Multi-window, like the original: Games, Store, Servers, Friends, Account,
Signing and About each open off a menu of buttons-with-a-sentence. The
original's Library, Monitor and Settings are not built. What is
**not** ripped is the client's hand-drawn title bar — a borderless window on
Ubuntu trades its taskbar entry, its snapping and its keyboard shortcuts for a
strip of pixels. The body is the rip; the frame is the desktop's.

## 1 · The three walls

Written before the features, because each one is a thing a launcher is
normally *for*, and each is refused.

1. **It custodies nothing — and as of 2026-08-04 that is a narrower claim
   than it was.** This wall read *"there is no field, no keyring call, no seed
   prompt, no place to paste one."* That stopped being true when the client
   grew an account you can make in it (§4, `docs/client/SDK.md` §2a), and the honest
   repair is to state the narrower thing rather than leave the sweeping one
   standing. What holds:

   * **We never see a key.** `CLAUDE.md` invariant 7 is *we* hold none. A
     local account is generated from the OS entropy pool on the holder's
     machine, encrypted with their passphrase, and transmitted nowhere.
   * **The settings file never holds key material.** It has no key-shaped
     field, a hand-edited one is dropped on load, and the keystore lives in
     its own directory at 0600.
   * **Crypto is confined to one file.** `test_launcher.py` fails if any
     module other than `vault.py` imports `eth_account` or calls `Account.*`,
     and if any module outside a named three so much as names a mnemonic —
     while letting the prose that explains the rule keep saying the words.
   * **Four of the five signer backends still hold nothing at all**, and the
     test pins that per-backend rather than as one scan.

2. **Nothing you own lives inside it — and as of 2026-08-05 that is a
   narrower claim than it was.** This wall read *"it is never required to
   play. Every surface it shows is a URL that works in a browser without
   it."* That stops being true the moment a native-only title ships, and the
   operator's roadmap has four of them: Gates' desktop build, then *"the
   operator's MMO, FPS, minecraft clone, and MOBA"* (`GATES.md` §0). A
   persistent world does not run in a page. Pretending otherwise would leave a
   stated wall quietly false, so it is repaired the way wall 1 was:

   * **A native title may require this client to install and start it.** That
     is what a launcher is for, and it is now a real dependency rather than a
     hypothetical one.
   * **Every browser title still needs nothing.** The town's rooms, and any
     game that ships a browser row, open with a URL and no client.
   * **What the wall was actually protecting is untouched.** Steam's moat is
     that your library lives inside their program. Here the pass is a token,
     items are ERC-721 (`ITEM-CONTRACT.md`), and achievements are `onchain`
     (`ACHIEVEMENTS.md`) — so the library is the chain. Requiring the client
     to *run a binary* is nothing like requiring it to *hold your things*.
     Delete the client and you still own everything you bought.

3. **It is not a source of truth.** It renders what the origin and the chain
   say and adds nothing. No local leaderboard, no cached balance shown as
   current, no invented server list. Where it cannot look, it says so — which
   is the next section.

## 2 · Reachable is not empty

The repo's own trap (`CLAUDE.md` §traps): *a never-raises reader returns `[]`
for both "nothing there" and "we could not look."* Every read in the client
returns a `net.Fetched` carrying `ok`, `reachable` and `why`, and no panel may
print a count without checking `reachable` first. The two states render as
different sentences and a test asserts they differ.

This matters more in a desktop client than on a page, because a laptop's wifi
drops and a page's does not. A launcher that renders "0 games" on a train is
lying about the catalog.

Three states, one glyph, everywhere: **live** (green ink, decoration),
**building** (gold), **dark** (grey). And each room's state is
**measured**, never typed — `catalog.ROOMS` types the routes, because routes
are stable, and `app.probe_rooms` asks the origin whether each one is actually
serving. That is how the client notices a router that exists in the repo but
is not on the origin yet.

## 3 · The seam — manifest, then depot

The whole design turns on one idea: **the launcher knows nothing about any
game.** A title publishes two documents and the client is a function of them.

**The manifest** (one per title — `data/launcher/gates.manifest.json` is the
worked example) says what
the title is and which builds exist. It is stable; it changes when a game
changes shape.

**The depot** (a separate document, fetched from a manifest build row) is one
build: a flat list of files with sha256s, plus the single command that starts
it. It changes every build.

```
manifest.builds[] ─┬─ kind: browser  → url        → xdg-open, nothing installed
                   └─ kind: native   → depot url  → fetch · hash · move · run
```

**A build row with no `url` and no `depot` is a SLOT, not a build.** The
client renders it as *"no desktop build published yet"* and offers nothing to
click. This is the honest shape for a game that has announced a desktop build
and not shipped it.

Installing is: fetch each file, hash it, and **only then** move the whole
build into place from a staging directory. A killed or corrupted install
leaves nothing — no half-build that the library would count as real. Verifying
is re-hashing what is on disk against the install's own receipt, which is
Steam's *verify integrity of game files* and is not interesting.

### 3a · What IS interesting: the digest

A depot's own digest is a `bytes32` — sha256 over canonical JSON of the depot
with `notary` and `signature` removed. The notary contract is deployed on 4663 at
`0x0C15fA7829458118e3d26229F58FE0443f8b792c`, and `notarize(digest, label,
memo)` commits it.

So a player can ask a question no other storefront can answer: **is the build I
just installed the build the house listed?** They recompute the digest from
the depot file, look it up on a block explorer, and never trust the launcher,
the CDN, or us. That is the platform's own contract — *a claim about a trace,
recomputable by anyone* — pointed at a binary instead of a round.

`depot.digest()` is the one implementation. A second one is a bug.

### 3b · The trust boundary, said plainly

Installing a native build means running someone else's binary, and no hash
check changes that — a correctly-hashed backdoor installs perfectly. What the
hash buys is that **what you ran is what was notarized**, so a bad build is
attributable and cannot be swapped silently for one player. What makes it safe
to run at all is the listing rule: a listed game is open source at listing
(`GATES.md` §5), so the binary has a source tree anyone can diff.

The launcher's own job in that chain is narrow, and every part of it is
tested:

| rule | why |
|---|---|
| every depot path lands inside the build directory | `../`, absolute, drive letters, backslash, NUL — and a **symlinked component already on disk**, which is not a textual attack and needs the second, filesystem-level check |
| a path must be **canonical** | not a traversal rule — a uniqueness rule. `a/b` and `./a/b` are two strings for one file, so a depot could list both, slip the duplicate check, and let whichever downloaded last silently win |
| duplicates are case-**insensitive** | two entries differing only in case overwrite each other on mac/win and the second hash wins with no error |
| a file is executable iff the depot said so | never whatever the transfer's umask produced |
| `launch.exec` must be one of the depot's own files | it is re-checked at launch, not trusted from the install: a receipt is a file on disk and can be edited afterwards |
| `LD_PRELOAD`, `LD_AUDIT`, `PATH`, `PYTHONPATH`, `DYLD_*` are refused | a depot does not get to redirect the loader |
| `LD_LIBRARY_PATH` is allowed, and must resolve **inside the build** | game builds legitimately need it; letting it point out is letting the depot choose which libc you run |
| an unknown `{placeholder}` in argv is refused, never passed through — **at install and again at launch** | a literal `{token}` reaching a game's argv shows up once, in production, on someone else's machine. And a depot that writes `{servers}` for `{server}` must fail while it is still a download — unchecked it installs, verifies clean, reads "up to date", and every Play of it dies in a dialog. The refusal names what the launcher fills and the near-miss it suspects, because the player it lands on cannot diagnose it |
| the depot root must be https | and `open_url` refuses any scheme but http(s), so a catalog cannot hand the client a `file://` or a custom handler |

### 3c · Branches — a beta is a second pointer

Steam's betas, in the same shape as a release: `published.json` may carry

```json
{"linux-x86_64": "0.6.0-g…", "branches": {"beta": {"linux-x86_64": "0.7.0-rc1-g…"}}}
```

and `GET /api/launcher/manifest/<slug>?branch=beta` fills the native rows
from the branch's pointers under every rule the default keeps (a readable
depot; a review pass for a community build). The manifest names its `branch`
and lists `branches`. `elo install <title> --branch beta` (and `update`,
`status`) asks for it. A branch is public: a closed test is a playtest
code's job (`/api/codes/<slug>/access/<wallet>`), checked by the game's own
server, not a password on a download.

## 4 · Signing — reach a signer, never become one

**`docs/client/SDK.md` is the design of record for this whole layer.** The short
version, because it changes what the client is:

The launcher **may hold one key: an account you made on this machine, that
elo never sees. It does not have to hold one at all**, and since 2026-08-22
that is a road rather than a slogan (§4a). It cannot grow a hidden key — the
settings file has no key-shaped field, a hand-edited one is dropped on load,
crypto is confined to the vault by a test, and `pairing.json` is held to the
same rule by its own.

The seam is `elo-broker::signer` plus two crates that implement it:

| backend | who holds the key | what happens | wired into |
|---|---|---|---|
| `local` | **this process, while unlocked** | an account made here, kept here | CLI + GUI |
| `browser-paired` | your wallet, **in your browser** | asks over the origin, one message at a time (§4a) | CLI + GUI |
| `browser` | your wallet, in your browser | builds a link and stops — a handoff, no answer | library only |
| `arca` | `arca.py`, its own uid | a UNIX socket. **The real boundary** | library only |
| `external` | a device or a command you name | stdin → message, stdout → `0x…` | library only |
| `none` | nobody | reads work; writes say so | library only |

⚠ **This table said `browser` was the DEFAULT and that "the backend comes from
the settings file alone", and neither was ever true of the Rust client.** There
is no settings file with a backend field anywhere in `launcher-rs/`; every CLI
verb constructed `elo_vault::LocalSigner` directly; `signer_name()` returns
`local` if a keystore exists and `none` otherwise; and the four keyless
backends were referenced by nothing outside `elo-broker/tests/signer.rs`. The
paragraph was describing the **deleted Python client**, and it went on
describing it for the whole of the port — which is how a reader could conclude
the launcher already worked without a key when in fact it could not sign
anything at all without one. The `wired into` column is here so the next drift
of this kind has to be typed rather than inherited.

**What decides, today, is `elo-launcher/src/signer.rs`** and it is three lines
of precedence: `--local` (or `ELO_SIGNER=local` in the environment) if the
operator said so, else a browser pairing that has not expired, else the local
keystore. The variable is for an agent sharing a machine with its owner's
paired browser; `elo agent init` ends by telling it to set it.

⚠ **The GUI's door reverses the middle two, and it is the SAME rule.** The rule
is *prefer the signer that can answer without interrupting; break ties toward
the newer deliberate act.* In the CLI nothing is ever unlocked — it unlocks per
command and forgets — so both doors cost an interruption and the tie goes to
the pairing, which had to be made BY HAND in the last twelve hours while a
keystore sits on disk forever. In the window an **unlocked** account answers a
game mid-play with no round trip at all, which is why `prove` has no prompt
either; bouncing that player to a browser tab would be strictly worse for them.
So the window prefers an unlocked local key and falls through to the pairing,
and both files carry the sentence. `identity` names the same signer `sign` will
use, so a locked keystore does not shadow a live pairing (2026-10-17). `elo pair forget` and `--local` are the two
ways to say it plainly instead.

**Nothing reads a manifest, a catalog, a depot, or a game to decide this**, and
that rule is unchanged: a game that could name the program which signs for you
has already won.

**`local` is the account you can make in the app** — *Create new account* on
the opening screen, exactly where the 2003 client put it. Twelve BIP-39 words
shown once and verified by typing three back, a standard V3 keystore at 0600,
and the key generated on your machine and sent nowhere. ⚠ It is **not** a new
rung: the launcher holds the key while unlocked, so its checks are a lint pass
over its own intentions rather than a boundary, and every surface says so.
`docs/client/SDK.md` §2a is the reasoning and the cost.

**A game reaches it through the broker** (`launcher-rs/crates/elo-broker`), which is
Steam's local pipe ripped: the launcher serves a socket while it is open, and
a game asks for identity and signatures instead of ever asking for a key.
⚠ That socket is **not** a security boundary against a process running as you;
it is how a game gets a signature without needing a key, and the wall is
whichever signer sits behind it. Consent is per game, per family, counted, and
dies with the launcher — there is no "always allow".

**The door is open whenever the window is, and there is no setting.**
`elo-gui` binds it at startup and prints the endpoint; if the bind fails the
launcher still runs and games play anonymously. The CLI has no door at all —
`elo` cannot serve one, so a headless box is not listening. Closing the
launcher closes it, and every consent grant dies with it.

⚠ **This paragraph said "off by default" until 2026-08-08 and that was never
true of the shipped client** — nothing reads an env var, and `main()` calls
`open_the_door` unconditionally. It mattered less while `sign` refused
everything; now that the door can produce a signature, the honest sentence is
the one above, and **whether it should be gated is an operator decision rather
than a bug to fix quietly.** The argument for leaving it open: the door is the
product, a per-user socket, and it prompts for every signature. The argument
for a gate: it is reachable by any process running as you, and a player who
never installs a game has no use for it.

The Signing window names the backend, says what it can and cannot do, and
offers the unlock. **It does not list what games have asked for** — that claim
was in this paragraph too, and no such list is built. It is worth building now
that requests can succeed: a signing surface a player cannot review after the
fact is one where a mistaken grant leaves no trace.

### 4a · `elo pair` — the wallet you already have, in the browser it lives in

> Operator, 2026-08-22: *"can someone use metamask on the site to sign
> something and put it into the launcher … so u dont need a private key on the
> launcher?"*

Yes, and the answer had been three-quarters built for a fortnight without the
last quarter. `BrowserSigner` opened a page and stopped, which is right for a
game handing off mid-play and wrong for the launcher's own acts: `elo entitle`
needs the signature **back**, and there was no road back — so a player with
MetaMask and no wish for a second key on disk could not run it at all.

**The road back is `meter/browser_signer.py`, and it is `signin.py` reflected.**
Same bridge and the same reason for it: a tab cannot knock on a Unix socket and
a desktop program cannot reach into a tab, but both already talk to the origin.

| step | who | what |
|---|---|---|
| 1 | the launcher | `elo pair` → `POST /api/signer/start` → a code and a poll secret |
| 2 | the player | **types** the code at `elopros.com/pair.html` |
| 3 | the page | fetches the exact text, `personal_sign`s it, claims the code |
| 4 | the origin | recovers the signer, **recomposes the text from what it knows**, compares byte-for-byte |
| 5 | the launcher | its poll returns `{address}` — paired, holding nothing that can sign |

Then, per act: the launcher `POST`s the signable, the page shows it verbatim,
the wallet shows it again, the person answers, the launcher collects.

**Typed, never clicked, and there is no `elo://pair/…` scheme.** §1's rule
mirrors without weakening — a code read off your own launcher and typed into
your own browser cannot be somebody else's — and the phish it forbids is the
other one's reflection: a stranger's code, pasted in a chat as a free-mint
link, would point YOUR wallet at THEIR launcher's queue. The page says so in as
many words.

**Four walls, each enforced at the origin rather than asked for:** messages
only (nothing here can move a coin); first line `elo <family>` — and `scry
<family>` too, because an installed client or a released game still writes
the pre-rename wording, and the origin verifies it for every family; **one
sign-in only**, a game server's on this site (below), which is what keeps a
login phish off the door; and a returned signature must recover to the paired
address.

**`elo prove` rides it for a game server on the pairing's own site**
(2026-10-17). The launcher signs it under the site's name with the server in
the `URI:` line (`prove_message_for`), because a wallet warns when a sign-in's
domain is not the page asking — the same bytes Gates' browser build signs and
its shards accept (`siwe_domains`). A server on any other site gets a readable
refusal and still wants a local account. `meter/test_browser_signer.py`
asserts the relay's rule against the text `protocol.rs` composes.

**What lands on disk is `pairing.json` beside the keystore** — a code, a poll
secret and an address, 0600, `elo pair forget` deletes it. None of the three
can sign: holding the file lets a program QUEUE an ask, and a human in another
window still approves each one in a wallet this process cannot reach. That is
why invariant 7 is not merely unbroken here but trivially true, and
`elo-net/tests/pairing.rs` asserts it against the source the way
`elo-broker/tests/signer.rs` does for its own four.

**Where it is reachable from.** `elo pair` / `pair show` / `pair forget` on
the command line; **Use my browser wallet…** in the GUI's Account window, in
both of its states — beside *Make an account* and *Import a key* for someone
who has neither, and under the website pairing for someone who has a key and
wants to sign with the browser's anyway. The window shows the code and polls on
`add_timeout3`, the beat `serve_relock` already runs on, so a ten-minute wait
for a human never freezes it.

Every verb that takes a signature takes this road: `elo entitle`, `elo account
sign`, the whole dev desk (`elo dev edit` / `image` / `post` / `delegate` /
`revoke`), `elo publish` (a browser game's folder to its play page: the
listing when it is new, then the build's zip), and the broker's door, so a **game** can ask a paired browser to
sign. A dev-desk ask names itself on the browser's screen — *"dev desk: post
gates"* — because the person approving is in another window and "what is this
for" is the only question they have.

**Cost, stated:** every signature is a browser round trip. Fine for `entitle`
(once a day) and for a dev-desk edit; rough for a game asking playauth
signatures mid-session, which is exactly why the window prefers an unlocked
local key when it has one.

## 5 · Gates on it

Gates is live in Early Access and free. One Rust client against the
authoritative Rust server, built two ways: the browser build (the same client
compiled for wasm32, served at `/games/gates/play/`) and the native depots
for Linux and Windows that this launcher installs. The three.js client of
2026 was deleted on 2026-08-06; everything a player runs is the one Rust
client. Its manifest rows are read, never typed: `GET /api/launcher/manifests`
→ `builds[].depot_state`, and the browser row fills from the listing's
`play_url`.

**If any title ships a browser build:** set `play_url` on its catalog row
and the manifest's browser row fills itself (`meter/launcher.py::_play_url`)
— the client's Play button lights, zero launcher work. The wiring is live
and dormant; it is not Gates' path.

**A community game's desktop build ships only after a review** (web-only
2026-10-08 to 2026-10-25; `GATES.md` §3b, `docs/store/DESKTOP-BUILDS.md`). A
depot build runs as the player's own user, unsandboxed, beside the local
keystore, so `meter/launcher.py` serves a community depot only with a current
review pass bound to its exact digest (`depot_review.passed`) — never because
a document is on disk or a pointer names it. A game with a pass gets a
generated manifest (`_community_manifest`, `community: true`) whose native
rows fill like any other and whose `withdrawn` lists the digests a client must
refuse. ⚠ The client does not read `withdrawn` yet (`DESKTOP-BUILDS.md` §5).
Without a pass, a live game with a `play_url` gets a browser-only manifest
(`_web_community`: one browser row, nothing native), so it is on the
launcher's shelf and **Play in browser** opens its `play_url`; it reaches
identity and ownership through the web SDK, `elo-3.js` (`SDK.md` §5b).

⚠ **It is Gates' path since 2026-09-12, and the paragraph above is why
nothing here had to move.** Gates compiles its Rust client for wasm32 —
the same `ClientCore`, the same handshake, WebGL2 (AnthonE/Gates #132;
operator, 2026-09-09: *"people dont wanna download gates"*) — and the desktop
build stays. What the platform owes it is one static location:
`deploy/nginx/elopros.com.conf`, `location ^~ /games/gates/play/` (the play
tab of the game's area, since 2026-10-11), serving
`/data/apps/scry-data/gates-web/current/` under a CSP of its own, because
the site's refuses WebAssembly (`'wasm-unsafe-eval'`) and names no shard in
`connect-src` (WebTransport is governed by it). `Gates/ci/publish_web.sh`
lands a build and flips `current`; **`play_url` is flipped after the first
publish and not before** — that field is the promise that the game runs, and
the desk or `listings.json` sets it in one edit. Everything the launcher
does then follows from the paragraph above.

**The desktop build landed, and so did its packager** (2026-08-05). Gates'
`crates/client` is a native Bevy client, and `Gates/ci/depot.py` turns it into
a depot: compile, stage, hash, write the index. It is one command and the
output installs — measured on 2026-08-05, a depot went from
`elo install gates` to a verified install on disk, and the digest computed by
the packager's own document, by the origin's response and by the client agreed
exactly.

⚠ **A depot is the binary AND everything it opens at runtime**, and the first
Gates depot got this wrong before the client's render slice landed. Bevy
answers a missing texture with a white fallback *and keeps drawing*, so a
binary-only depot installs perfectly, starts perfectly, and renders an
untextured world — no error, no failed hash, nothing for the launcher to
refuse. Nothing in this layer can catch that: every rule here is about the
files a depot *names*, and a file it does not name is not a file it is wrong
about. **It is the publisher's job, and the packager's `--self-test` is where
it belongs.** Worth stating because the seam invites the mistake: the launcher
asks a game for a file list, and a game that answers "just the exe" is
answering a narrower question than the one that matters.

Three things that packager does NOT do, each on purpose:

- **It does not compute the digest.** `elo digest` does. Gates implementing
  the number that gets notarized would be a second implementation of it, which
  is invariant 3 with money attached. If `elo` is on PATH the packager shells
  out to it; otherwise it prints the command and stops.
- **It does not publish.** It prints the two commands — an `rsync` and the
  one-line `published.json` — and performs neither.
- **It does not bundle system libraries.** It *measures* them instead. The
  binary's `DT_NEEDED` list is read off the ELF and recorded as
  `requires.libs`, because the Bevy build genuinely needs `libwayland-client`,
  `libudev` and `libasound` from the player's machine — a fact discovered the
  hard way, when the first `--features render` build died in `wayland-sys`'s
  build script. Shipping one distro's copies of those to another trades a clear
  error for a confusing one; naming them lets a client say which is missing.

What the depot needs, and nothing more:

```json
{ "depot_version": 1, "slug": "gates", "build": "0.1.0",
  "platform": "linux-x86_64",
  "root": "https://…/depot/gates/0.1.0",
  "files": [ {"path": "gates", "sha256": "…", "bytes": …, "executable": true},
             {"path": "lib/libgates_sim.so", "sha256": "…", "bytes": …} ],
  "launch": { "exec": "gates",
              "args": ["--server", "{server}", "--identity", "{wallet}",
                       "--servers", "{servers}"],
              "env": { "LD_LIBRARY_PATH": "lib" } } }
```

The placeholders are `launch.rs`'s `ARG_VARS` and nothing else — an unknown one
is refused at launch, never passed through. Two of them come from different
places and the split is the point: `{server}`, `{wallet}` and `{host}` are the
**player's**, typed or chosen, while `{servers}` is the **title's** — this
manifest's `servers.url`, the same document §6 serves and the Servers window
draws. A game with its own in-client shard browser needs it, and until it
existed there was no way to ask: Gates published a list, set the url, and drew
an empty browser over a live shard on every launch that did not come through
the Servers window, because nothing on the argv could carry it.

⚠ **A depot document that uses a placeholder names a launcher floor, and
nothing in the document can say so.** `requires` measures the *game's* shared
libraries and has no field for the launcher's own version, so an older launcher
meeting `{servers}` refuses the whole launch — correctly, and by name, but as a
hard stop for a player who was playing yesterday. So the order is fixed and it
is the same shape as §6's: **the launcher that knows a placeholder ships first,
and the depot that uses it is published second.** Never the other way.

`launcher-rs/crates/elo-depot/tests/gates.depot.example.json` is that file with
every field filled, and `tests/rules.rs` parses it — checking every placeholder
against `ARG_VARS` — so the shape cannot rot and a title copying from it cannot
inherit a name no launcher fills.

**Why delivery shape is never a fairness question:** the deterministic core
means any build of Gates is the *same simulation* — same seed, same inputs,
same state hashes. Which shape a player runs (today the native binary; a
browser build if one ever returns) is a delivery choice and never a fairness
one, so the launcher does not have to care, and neither does the record.

**And it can already sign, before any of that ships.** Gates links
`sdk/rust/elo_overlay.rs` — one file, `std` only, no crates — and gets
identity and signatures off the broker with no key anywhere in the game
process. `sdk/test_sdk.py` compiles that client and drives a real broker with
it, so the Rust half and the Python half cannot drift. `docs/client/SDK.md` §5 is
the code.

**Agents get the same door.** The sim is an RL environment by construction
(`GATES.md` §0), and a depot is a better distribution shape for a training
substrate than a browser is: pinned bytes, a hash, a fixed argv. The client is
one consumer of the manifest; a harness is another — and it signs through the
same bounded, journaled arca a human does, rather than being handed a raw key
because it was convenient.

## 6 · The shard list

`Servers` is the client's *"browse multiplayer games-in-progress"*. It reads
`manifest.servers.url` and renders the rows. It does not invent, cache or rank
them — **the shard list is the game's to serve.** Until a title publishes one,
the window names the field that would fill it rather than showing an empty
grid, which is the same discipline every dark panel on the site follows.

The shape (`elo-shardlist-v1`):

```json
{"servers": [{"id": "eu-1", "name": "…", "addr": "host:port",
              "players": 47, "max_players": 100, "map": "…", "ping_ms": 31,
              "status_url": "https://…/status.json"}]}
```

Joining passes `addr` into the launch args as `{server}`. Every field but
`id`, `name` and `addr` is optional, and an absent count draws `?` — never a
`0`, which would make a busy shard read as empty.

`elo servers <title>` is the same read from a terminal, and `--json` gives it
back machine-readable with each row's join link.

### Where a title publishes it — `GET /api/launcher/servers/{slug}`

**A game may serve its list anywhere; this origin will also hold it, because
the url games were told to publish at never existed.** `Gates/ci/shardlist.py`
printed `https://elopros.com/depot/<slug>/servers.json` and `/depot/`
is not a location here — depot bytes have always come through `launcher.py`
— so the one thing a title was told to do could only have 404'd, which is the
whole of why `servers.url` stayed null while a real shard was up.

Drop the document at `$SCRY_DEPOTS_DIR/<slug>/servers.json` and it serves at
that route, **byte-for-byte**: the origin ranks nothing, merges nothing,
caches nothing beyond a 60-second `Cache-Control`, and adds no field the game
omitted — an absent `players` stays absent. §6's rule is untouched, because
serving a file a game wrote is the same relationship this origin already has
with that game's depot.

Three states, because the window draws three: **404** the title publishes no
list, **503** this origin could not read its depot root (*"nobody knows what is
up right now"*, never *"no shards"*), **200** the game's own bytes. Refusing an
oversized file whole rather than truncating it is the fourth, and it is a 503
for the same reason — a truncated list is a parse error with no explanation.
`meter/test_launcher_api.py` §15 drives all of them through the edge's prefix
transform.

### `status_url` — the count is polled, not read

A row may name where *that shard* answers `GET /status.json`
(`{"players":3,"max_players":100,"tick":123456}`). Additive and optional: the
kind stays `-v1`, and a reader that predates the field ignores it.

It exists because **a count inside the document is stale the moment the file is
written.** A title generates its list and serves it for hours or weeks, so a
`players` baked in describes whenever someone last ran their generator — and a
count that is confidently wrong is worse than the `?` it replaced. So the row
names an endpoint and the reader asks it: the Servers window on open, and the
game's own intro screen every ten seconds.

This is §6's rule one layer down, not a hole in it. The launcher still does not
invent, cache or rank anything — it asks each shard about itself, exactly as it
asks each title's origin about its list. Nothing is intermediated; everyone
measures. A shard that does not answer keeps whatever the row said.

### For a page — `GET /api/launcher/servers/{slug}/live`

A web page cannot ask a shard itself: the site's CSP connects only to its own
origin. So the origin asks for it, at most once per 30 s per url, and only what
the title's own list names: each row's `status_url`, then the `standings.json`
beside it (or the row's `standings_url`). It fetches https only, from a host
the list names in an `addr`, through `netutil.refuse_reason` with the
connection pinned to the checked address, 3 s and a byte cap per read.
Per row: `up`, `players`, `agents`, `humans` (`players - agents`, only when
the shard reports `agents`), `max_players`, `proto`, `next_wipe`. A shard that
did not answer is `up: null` with a `why`, never a zero, and the totals are
null until one has answered. `standings` is the first answering shard's file,
shape-checked, or null with `standings_why`. `meter/test_launcher_api.py` §17.

## 6b · Join links — `elo://join/<title>/<host:port>`

**A friend pastes a link and the game comes up on the shard they are standing
on.** The launcher owns the scheme rather than the game, and every reason is
the same reason — the launcher is the piece that is *installed*: it already
substitutes `{server}`, it already holds the account the shard will ask to
sign, one scheme serves every title, and **a link for a title the player has
not installed is still useful**, because the launcher can say so and offer to
install it. A game-owned scheme cannot: the game is what is missing.

| door | what happens |
|---|---|
| `elo join <link>` | resolves it and becomes `play <slug> --server <addr>` — not a second launch path, so playtime, presence and session records cannot drift |
| `elo <link>` | the desktop hands a handler its url as `argv[1]`; it is rewritten to `join` before dispatch, so the clicked path and the typed one are one path |
| the Servers window | **Invite** copies the canonical link for a row |
| `elo friends join <who>` | reads the friend's link off your friends list and runs it through `elo join` — the same path as a pasted one (§6c) |
| the Friends window | **Join** follows a friend's (or your own agent's) link the way the Servers window's Join does; **Invite** copies it |
| Gates itself | parses `elo://join/gates/…` and `gates://host:port` on its argv, for a url handed straight to the game |

**A link may name a title and an address and nothing else.** Not an identity,
not a token, not a flag, not a path — anything past the address is *refused*,
never ignored, because ignored is how an unnoticed segment becomes a supported
one. That narrowness is the security property and not an unfinished feature: a
join link is untrusted input from a stranger by construction, since being
pasted into a chat window is its whole purpose. The slug is checked against the
manifest slug's character class (it reaches a url and an install directory),
and the address gets the same shape check a typed one does.

**Registering the scheme is packaging, not code.** The `.deb` ships a hidden
`elo-join.desktop` carrying `MimeType=x-scheme-handler/elo;` and a `postinst`
that runs `update-desktop-database` — without that rebuild the handler is
installed, correct, and never called. From a tarball, by hand:

```sh
xdg-mime default elo-join.desktop x-scheme-handler/elo
```

Windows has no equivalent yet; it is a registry key under
`HKCU\Software\Classes\elo` and nothing writes it.

## 6c · Friends — who is playing where

A friends list is a list of wallets, kept by the origin (`meter/friends.py`)
and public like playtime. The client reads it and follows it; it never keeps
one of its own.

| | |
|---|---|
| `elo friends [--wallet 0x…]` | the list: each friend's name, wallet and where they are — *playing Gates · US East 1* with the join link, *last online 3h ago*, or *offline*. The wallet's own agents (`buddies`) come next under *your agents*, marked *(agent)*: no ask made them a row and no change touches them. Asks waiting either way come after. The wallet is `--wallet`, then `ELO_WALLET`, then the address this machine signs as |
| `elo friends add\|accept\|decline\|cancel\|remove\|block\|unblock <who>` | one signed change. `<who>` is a wallet or a name (`elo who`'s lookup). Prepare, sign, submit — the dev desk's three beats — so a refusal arrives in the origin's words before anything is signed, and `--dry-run` shows the text. The client rebuilds the text from the change typed (`elo_net::friends::sign_text`, pinned byte for byte to `sdk/testdata/friends_texts.json`) and signs only if the origin offered exactly that |
| `elo friends join <who>` | the friend's `playing.join`, through `elo join` — so it becomes `play` like any link (§6b). `--wallet` picks whose list is read and is not passed to the game |
| the Friends window | the same list, read when the window opens and on **Refresh**, and the same changes. Asks waiting on you come first with **Accept** and **Decline**; then friends, with **Join** and **Invite** where their server is known and **Remove**; then your agents, marked *(agent)*, with Join and Invite and no Remove; then your own asks with **Cancel**. The box under the list **Ask**s a wallet or a name. Each change is one signature over the text the CLI would sign, made off the UI thread: with an account here, a passphrase prompt that carries the exact text; with a browser pairing, approved in the browser; with neither, handed to the website's profile page. A change that lands repaints from the list the origin sends back; a refusal is the status line, in the origin's words |
| `elo mcp`, `what=friends` | the list as `elo friends --json` prints it, buddies included, for `wallet` or the one `elo friends` defaults to. A read — changing a list stays a signed act (§10g) |

**Presence is measured by the shards, never by the client.** It comes from
the playtime ledger, which each shard's own roster feeds, and the list says
whether that ledger could be read. When it could not, every friend reads `—` —
not *offline* — and nothing offers a Join. A join link is re-checked against
§6b's grammar when the list is parsed and again when it becomes an argv; a link
that fails reads as *no link known*.

## 6d · Mods — the Workshop, on disk

A game that opens a workshop takes mods published from public GitHub repos
(`meter/workshop.py`). A player subscribes with their wallet; the origin keeps
the list and none of the files. Every file is a release asset of the author's
own repo and carries a size and a sha256. The client downloads them and checks
each one.

| | |
|---|---|
| `elo mods <game> [--wallet 0x…]` | what that wallet subscribed to in the game: each mod's id, name, version, file count and size, and its repo. Then anything the origin holds back (taken down, hidden by the game's developer, gone from its repo) with why, a mod that needs one you are not subscribed to, and the game's warning when its mods run code. The wallet is `--wallet`, then `ELO_WALLET`, then the address this machine signs as, as for `elo friends` |
| `elo mods sync <game>` | downloads each subscribed mod's files into `<mods folder>/<game>/<mod>/` and prints that folder. A file already there at its size and sha256 is kept; anything else streams to a temp file in the mod's folder, is checked for size and sha256, and only then takes its name. Bytes that differ are deleted and reported, never kept, and the command exits 1. Files a mod no longer lists, and folders of mods no longer subscribed or held back, are removed. `--dry-run` says what would be downloaded and removed |
| `elo mods subscribe\|unsubscribe <game> <mod>` | one signed change, the friends change's three beats (§6c): prepare, sign, submit. The text (`action: workshop`) is rebuilt here from what was typed and signed only if the origin offered exactly that; `--dry-run` shows it |

**Where they go.** The mods folder is `ELO_MODS`, else `~/.local/share/elo/mods`
(`%LOCALAPPDATA%\elo\mods` on Windows), beside the games root and not inside
it. Each game's folder has `mods.json`: the mods whose every file checked, in
the order the player subscribed, each file with its path relative to that
folder, its size and its sha256. A game can load from it with no network.

**What a sync will not do.** The checks are `elo_depot::workshop`'s, in the
crate that already decides where an install's files land. A file name is one
plain name (the origin's alphabet, then the depot path rule: no folders, no
`..`, no Windows device names or trailing dots), and two names that are one
file on Windows or macOS refuse the mod. A url must be
`https://github.com/<owner>/<repo>/releases/download/…` for the repo the mod
is published from, so an answer cannot send the client to another host. A mod
that fails a check is listed as *not taken by this launcher* and its folder
is left alone. A mod folder that is a link out of the game's folder is not
written through. A list that could not be read changes nothing on disk, and
only folders named like a mod id are ever removed.

## 7 · What is dark, and why

Nothing here is a finding — it is the baseline restating itself, and the
client prints it rather than hiding it.

| surface | state | what would light it |
|---|---|---|
| the pass block in the Store | **gold, "NOT ARMED"** | a pass contract and a price (`GATES.md` §10 row 1) |
| items, skins, keys in the Library | **lit in Skins** (§10u): what this account holds in Gates skins and Elo Pros, with Sell, Cancel, Best offer and OpenSea per item. The Library itself still shows games only | — |
| Servers | **lit** — Gates' manifest names `servers.url` (`/api/launcher/servers/gates`), so the window fetches the list, polls each shard's `status_url` for a live count, and offers Join and Invite per row (§6, §6b) | — |
| Gates' Play button | **not dark any more** — the listing is `state: "live"` and a build is published, so the row draws lit. It still reads **gold, "In build"** on any origin with nothing published | `published.json` naming a build — the row is measured, not typed, so this row answers itself per origin |
| native installs | **not dark any more** — two depots published and notarized 2026-08-10 (§8 rows 1b–2). Read the row, never this cell: `GET /api/launcher/manifests` → `builds[].depot_state`. ⚠ the `win-x86_64` build is **cross-compiled and has never been started on a real Windows machine** — it builds, links, hash-verifies and installs, and that is all anyone has seen it do; its manifest row says so, because a player reads that row | — |
| the browser rooms | **live, and measured every load** | — they work today |

The rooms are the honest answer to *"what can I actually play in this thing."*
Twelve of them, browser-native, and the client opens them.

## 8 · What must be built

> **Run the gate rather than reading this table** (added 2026-08-10):
>
> ```
> python3 deploy/launch_preflight.py gates            # on the origin
> python3 deploy/launch_preflight.py gates --rpc <4663 rpc>
> ```
>
> It checks every operator act below that a launch actually turns on — depot
> built, **published** (`published.json` naming the build, not a directory
> appearing), every file the depot names present on disk, the digest computed
> and **notarized on chain**, `EloGameTicket` deployed and armed, and the
> listing's own fields coherent with all of it.
>
> **It reports three states, not two.** `UNKNOWN` — no depot root on this box,
> no RPC given — is not a pass, and the run exits non-zero on one. That is the
> `CLAUDE.md` trap (*a never-raises reader returns `[]` for both "nothing
> there" and "we could not look"*) pointed at the one moment it costs most: a
> launch gate run off-box would otherwise print green having looked at nothing.
>
> ⚠ **Run it with the venv on the origin** —
> `/data/apps/scry-deploy/meter/.venv/bin/python deploy/launch_preflight.py
> gates`. It grades the **effective** listing (base + overlay), and reading the
> overlay needs the shelf module: on bare `python3` the run says
> `UNKNOWN — the overlay was not readable from here` rather than pretending the
> committed floor is the answer. It used to read the floor and nothing else,
> which made it report the *pre-launch* state of a title already flipped live
> from the desk, and skip the depot, ticket and storefront checks that flip is
> supposed to have passed.
>
> The drift this table cannot catch used to be `state` itself — **written in
> BOTH `listings.json` and `data/launcher/<slug>.manifest.json`**, the store
> reading one and the client the other. That is cured rather than gated now:
> the origin derives the manifest's `state` from the listing (§11b2), so there
> is one author, and what the gate checks is the residue — a `live` floor in
> the manifest file under a listing that is not live, which is the only copy
> that can still advertise a launch nobody made.

| # | deliverable | state | operator act? |
|---|---|---|---|
| 1 | a Gates depot for `linux-x86_64` | **BUILDABLE, AND DRIVEN END TO END 2026-08-06; PUBLISHED 2026-08-10** — `Gates/ci/depot.py` compiles the Bevy client, stages it, hashes it and writes the depot index. Run it and you get a real one; row 1b is the publish, and it has happened. §8b is what the full chain actually did | done |
| 1b | publish that depot | **DONE 2026-08-10 — and it was two, not one.** `linux-x86_64` `0.1.0-g0c487ad97` (installed and verified end to end) and `win-x86_64` `0.1.0-g38e8bf038`, both staged into the origin's depot root with `published.json` naming them. ⚠ **Publishing `win-x86_64` did nothing visible at first**: the manifest fills native SLOTS that already exist and never creates a row, so the depot served fine over HTTP, `elo games` was happy, and the manifest kept showing one row — found by reading the rendered manifest instead of stopping at a 200. Gates' manifest carries both rows now | done |
| 2 | notarize the depot digests | ⛔ **DONE FOR A BUILD NOBODY SHIPS — RE-OPENED 2026-08-21.** The seal is a fact about a **digest**, so it is **per build, every build**, and this row read a flat *done* for eleven days. What was sealed on 2026-08-10 is `0.1.0`: `linux-x86_64` `0x50fef181…8fbb`, `win-x86_64` `0xdf98de59…45cc`, on the notary contract `0x0C15fA78…` under label `gates-build`. What `published.json` actually serves is **`0.5.0-gce57499e6`**, whose digests are `0xc1ec6425…6b8f` (linux) and `0x15f8b065…9d38` (win) — and both read **`firstSeen == 0`**, measured 2026-08-21. So the published bytes carry no seal at all. ⚠ **Two things hid it**: `launch_preflight.py` joined `<build>/depot.json` instead of `<build>/<platform>/depot.json`, so no digest was computable and the notary check never ran; and when it did run, urllib's default UA drew a bare 403 from the RPC, which the gate honestly reported as *the read failed* rather than as *no seal*. Both fixed 2026-08-21. **Derive it, never read this row**: `python3 deploy/launch_preflight.py gates --rpc <rpc>`. `elo digest <depot>` recomputes either digest | **owed — one `notarize` per platform** |
| 3 | `elo-shardlist-v1` served by Gates | **DONE — measured 2026-08-21.** `$SCRY_DEPOTS_DIR/gates/servers.json` is on the box and `manifest.servers.url` names `/api/launcher/servers/gates`, which serves it byte-for-byte; the one row is `game.elopros.com:61234` and it carries a live `status_url`. This row read *unbuilt* while it was serving. ⚠ The manifest emitted the pre-rename `kind` string until 2026-08-21; the client never checks the kind (it requires an object with `servers`), so nothing was broken — but a writer emitting the retired form is the half of the rename that does not fix itself | no |
| 4 | serve manifests off the origin (`/api/launcher/manifests`) | **BUILT 2026-08-05, REACHABLE 2026-08-06** — `meter/launcher.py`. Manifests, depot indexes and depot bytes, so `elo install gates` is a slug and not a url. §11 is the design. ⚠ It read *"DONE"* for a day while answering **404 to every client** — §11e is what happened and why no gate saw it | no |
| 5b | the NATIVE client, packaged for **Linux and Windows** | **DONE 2026-08-06** — `launcher-rs/build_release.py` writes `elo_<v>_amd64.deb`, `elo-<v>-linux-x86_64.tar.gz` and `elo-<v>-windows-x86_64.zip`. §10b9 is what it does and the two defects building it found | no |
| 6 | **the ticket flow** — a sold title, end to end | **BUILT 2026-08-08** (`TICKET.md` is the lane's record): `elo entitle <slug>` does the whole dance in one command — the exact text fetched from the origin, one passphrase prompt against the local account, the day grant cached in `grants.json` beside the games, and install/update pick it up with no flags. `ELO_GRANT` set by hand still wins, and the grant header rides only to the configured origin (`tests/grant.rs`). ⚠ the depot gate itself ships **OFF** (`SCRY_TICKET_GATE_DEPOT` — the servers are the wall, operator 2026-08-08), so this path idles until a deployment arms it; nothing else changes for free titles | arming the gate is an env |
| — | macOS | the platform enum has the row; nobody has built it | later |
| — | Windows and macOS depots | the platform enum has the rows | later |
| — | delta patching | **the DOWNLOAD half is built and the UPLOAD half is one rsync flag — §8d.** What stays unbuilt is *sub-file* delta, which only earns its machinery once a single pak is big enough that rewriting it whole is the cost | later, and only if a build gets big enough to earn it |

⚠ **This is what THIS layer needs — it is not "what next."** `NOW.md` owns the
platform's ordering and wins on order (`GATES.md` §0b).

### 8b · The chain, driven end to end

Publish → notarize → serve → install → verify has been driven end to end on a
real build. The dated walk-throughs are in `CHANGELOG.md`; what a reader needs
here is §8's ordering and `deploy/launch_preflight.py`, which re-derives the
state rather than asserting it.

### 8c · Re-derived on a fresh container

The chain has been rebuilt from nothing on a container that had never built it,
which is the check that matters: every step is in the repo, none of it lived in
one machine's history. Re-run it with `python3 deploy/launch_preflight.py gates`.

### 8d · From the second build on, rsync wants `--link-dest`

Each build is its own directory, so a plain `rsync staged/ box:…/gates/<new>/`
has **nothing at the destination to compare against and re-sends every byte** —
rsync's delta only fires against a file already at the path it is writing. The
fix is one flag, pointing at the build already on the box:

```bash
rsync -a --stats ${PREV:+--link-dest=../$PREV} \
      staged/ box:/data/apps/scry-data/depots/gates/0.2.0/
```

Measured on a build-shaped fixture: **14.9× less uploaded** (49,322,365 →
3,311,055 bytes, 4 of 4 files re-sent → 2 of 4), and the box stops storing a
second copy of every unchanged byte.

⚠ **Read `/api/launcher`, not the manifest.** The card's `titles[].published`
IS `published.json` read back — the pointer that decides what is live. The
per-title manifest carries the same build under `version`, and its `build` key
is `None` on a filled native row.

## 9 · What this does not change

By pointer, because restating a wall weakens it:

- **The ten invariants of `CLAUDE.md`**, unmoved. Nobody can pay for a better
  score — the one test applied to this layer: *would the payer's identity or
  the amount change any bit of any output?* No. A launcher installs, opens and
  reads; it grades nothing, and there is no output here to buy.
- **We hold no user keys.** §1 and §4 are the implementation.
- **ELO is the only reserve**, and this client mints, prices and pairs
  nothing.
- **The register rule.** The windows say what you put in, what you get back,
  and what is not built yet. "Depot", "manifest", "shard" are the words the
  thing is actually called in its own file format, not flavour.

## 10 · The Rust port, and the updater

> Operator, 2026-08-05: *"lets build this in RUST… we need the updater
> eventually too, and a game updater like steam has with builds… this is a
> launcher for desktop games not so much web."*

**Three requirements pointed the same way, and only one was preference.**
Distribution — first-run then was `sudo apt install python3-tk`, where a Rust
build is one 1.8 MB file. Hive
presence needs a WebSocket client, which stdlib Python does not have. And a
desktop companion needs per-pixel-shaped windows, which Tk has no binding for
on X11. Gates is already Rust, so it is also one toolchain.

**`launcher-rs/` is the beachhead and it is deliberately not the windows.**
What moved is `depot.py`: 500 lines of pure logic, no UI, the highest-risk
code in the client — it writes files a stranger named — and the piece a
game's own updater may want to link. The rules survived the move before any
pixels did.

### 10a · What the updater does

| | |
|---|---|
| notices | an install records its `depot_digest`; stale is that disagreeing with the published depot's |
| keeps builds side by side | `<games>/<slug>/<build>/`, so a failed patch is never an uninstalled game. `prune` is a separate act |
| **downloads only what changed** | and needs no delta format — see below |
| never lies about being current | `UpdateState::Unknown` is its own arm; `elo status` exits 3 for unknown, 10 for stale |

**The delta falls out of content addressing.** Every depot file is identified
by sha256, so a file that did not change between two builds *is the same file*
and the prior install already has it. Steam dedups at chunk level; file level
gets most of that win for a fraction of the machinery, because a patch usually
rewrites a few large paks and leaves the rest untouched. Measured on the smoke
fixture: a build changing one of three files fetched **117 KB and reused 39 KB
off disk**, and the test asserts the server was asked for the changed file and
nothing else. A reused file is re-hashed exactly like a fetched one — the old
build's directory is writable by whoever runs this.

⚠ So §8's *"delta patching — later, and only if a build gets big enough to
earn it"* is **partly answered already**. What remains unbuilt is *sub-file*
delta, which only matters once a single pak is large enough that rewriting it
whole is the cost.

**Two limits worth knowing before a big build**, because neither is visible
from the win above. The reuse is **file-level, not chunk-level** — a 2 GB pak
that changed by one byte is re-fetched whole, which is exactly the case Steam's
chunking exists for. And reuse only comes from **prior installs of the same
title on that machine**: a fresh machine fetches everything, and nothing is
deduped across titles. `prune` interacts with this — it removes superseded
builds, which is what the old build's directory *is*, so pruning before an
update throws the delta away. Update first, prune after.

⚠ **This is the DOWNLOAD half.** The upload half is a different question with a
different answer — §8d.

### 10b · The transport, which had never run

`test_launcher.py` covers the install *logic* well, but it injects `opener=`,
so `_download` never faced real HTTP and no real binary was ever launched.
That was the highest-risk untested path on the critical path for every native
title. `launcher-rs/crates/elo-launcher/tests/transport.rs` stands up an
actual TCP server and covers install-over-the-wire, a truncated body, a 404, a
5xx, an unreachable origin, a redirect, launching a real executable with argv
and `LD_LIBRARY_PATH` applied, and an update that fetches only what changed.

**Two defects it found, both in the product rather than the port:**

1. **`ureq` ignores `NO_PROXY`.** It reads `ALL_PROXY`/`HTTPS_PROXY`/
   `HTTP_PROXY` and applies them to everything — so a client on a proxied
   network would tunnel `--host http://127.0.0.1:3600`, a LAN depot mirror,
   and its own tests. Worse, the proxy *answers* for a dead port, which
   defeats `reachable` one layer below §2. `elo-net/src/proxy.rs` picks the
   agent per request.
2. **`play` started the oldest installed build.** Builds sort by name and a
   title can have several installed, so taking the first match ran `0.1.0`
   immediately after updating to `0.2.0` — a patch that reads as having done
   nothing. Found by driving the real binary, not by any unit test.

### 10b2 · The windows were the rest of the port

The logic ported before any pixels did; the windows were what remained, and the
toolkit was a size question rather than a taste one. **FLTK won** — statically
linked, no runtime for a player to install, which is the whole reason the client
is not Python any more. `CHANGELOG.md` carries the measurements.

### 10b3 · The toolkit decision, in one line

`crates/elo-ui` draws under FLTK and the binary budget held. Anything that
would add a runtime dependency on the player's machine is refused here — that is
the constraint the toolkit was chosen against, and it outlives the choice.

### 10b4 · The broker is Rust, and it speaks to Gates' own SDK

> Operator, 2026-08-06: *"get us a pure rust launcher building on windows and
> ubuntu linux"*.

**`crates/elo-broker` is `broker.py` ported, wire unchanged.** The vocabulary
is the same seven verbs, fields are still allowlisted per verb, an unknown
field is still a refusal rather than an ignore, and every verb still waits for
`hello` to name the game. No new dependency: the wire is newline JSON over a
local stream and both halves are in `std` plus the `serde_json` already here.

**The test that says no game broke.** `tests/sdk_parity.rs` compiles
`sdk/rust/elo_overlay.rs` — the file Gates vendors byte-for-byte under a
sha256 pin — as a module, and drives it against this broker over a real socket.
Handshake, identity, a signature, and a player's refusal arriving *as a
refusal* rather than as a transport error. `sdk/test_sdk.py` still drives the
same client against the Python broker; neither replaces the other, and together
they are what makes swapping the server underneath a live ecosystem safe.

**What the broker does not own, it does not invent.** `Host` is a trait —
address, signer name, consent, signing, title urls, opening a page. There is no
default-allow path through it, which is what lets the whole protocol be tested
with no keys, no windows and no network.

⚠ **Consent is still in memory only**, and that is the design: a grant written
to disk survives the player forgetting they made it. A refusal is remembered
for the session so a game cannot re-prompt in a loop — a different outcome from
a spent grant, and the test asserts the *ask count*, not just the reply.

### 10b5 · Both targets build

Ubuntu and Windows both build, and the Windows half is not a type-check —
§10b9 packages it and §12 carries what is measured there versus what is owed.
⚠ The Windows artifact is **cross-compiled and has never been run on Windows**,
and every surface that offers it says so.

### 10b6 · `elo-gui` is the program

Until this binary existed there was a CLI, a window *library*, and no launcher.
`crates/elo-ui/src/bin/elo-gui.rs` opens the menu, reads the catalog, and
binds the game door's socket at startup — always, dying with the window (§4).

### 10b7 · Six windows, and no dead buttons

Store, Servers, Account and Signing joined Games and About. **No menu entry is
a dead button** — the `built` flag and its "not built yet" styling stay for the
next window added, and a test asserts the property that matters (no live entry
is dead) rather than the incidental one it used to.

What each window refuses to fake is the durable part: a window with nothing
behind it renders its own dark state and says why, rather than an empty frame.

### 10b8 · The vault, and the budget spent on not hand-rolling

> Operator, 2026-08-06: *"don't hand roll anything but yea do what we can."*

**`crates/elo-vault` is the local account, and it is the only crate in the
workspace that holds a key.** That split is the design: `elo-broker::signer`
stays keyless *by construction* and its test keeps asserting so against the
source, which would have had to become a per-backend scan if `LocalSigner` had
landed beside the other four. One crate holds keys and every other crate
provably does not, and it costs a file boundary.

**Nothing is hand-rolled, and that is what the packages bought.**

| | |
|---|---|
| secp256k1 + recoverable ECDSA | `k256` (already here for schnorr; gained `ecdsa`) |
| keccak-256 | `sha3` — the EIP-191 digest **and** the V3 keystore MAC |
| scrypt | `scrypt` at geth's standard n = 262144 |
| AES-128-CTR | `aes` + `ctr` |
| entropy | `getrandom` — the OS pool, never a userspace PRNG |

The cap moved **110 → 122** against a tree of 118, in the same commit as the
crate that spent it, which is what the policy requires. Eleven third-party
packages and none optional — the one that matters most is `rfc6979`, the
deterministic-nonce rule: a *repeated* ECDSA nonce publishes the private key,
and that is precisely the failure with no symptom until somebody else has the
money. Two packages were saved by measuring rather than reading a README:
`scrypt`, `sha3`, `aes` and `ctr` are all taken `default-features = false`,
which drops `password-hash` and `base64ct` for a string API this never calls.

**What this crate implements is the assembly, and only that** — which bytes go
into which primitive, in the order Web3 Secret Storage V3 and EIP-191 say. That
is the part with published answers, so it is checked against them: EIP-55's own
four example addresses, and the canonical `personal_sign` digest for
`"Hello World"`.

Three refusals worth naming:

* **The MAC is checked before the plaintext is used**, and a mismatch is a
  *wrong passphrase*, never "corrupt". Same bytes, different sentences — and
  telling a player their file is corrupt when they mistyped is how someone
  deletes the only copy of their key.
* **A keystore is never overwritten.** It may be the only copy of a key.
* **A document not fully understood is refused, not guessed.** A best effort
  yields 32 bytes that are not the key, and the first symptom is a signature
  nobody can verify. An unsupported KDF says what *can* open it.

The format is V3 on purpose: a keystore this writes opens in geth, in
MetaMask's import, in `cast wallet`. **A launcher that invented its own
encrypted-key format would be a launcher you cannot leave**, which is the moat
this client refuses everywhere else.

⚠ **One bug, and a round trip found it rather than a test.** V3 stores the
address lowercase, so a *locked* account rendered `0x8e66…` while the same
account *unlocked* rendered the EIP-55 `0x8E66…` — one account, two strings,
depending on whether a passphrase had been typed. A player comparing that with
their wallet cannot tell which is theirs. Fixed, and pinned.

**The rung is stated rather than implied:** this is rung 0 with worse isolation
than the browser, not rung 2. The process that draws the window holds the key,
so a compromise of the launcher is a compromise of the key. `ArcaSigner` is the
one with a real boundary. This exists because the alternative — no wallet, no
gas, no seed phrase — loses most players at the door, not because it is the
safe one.

**Nothing in the client is Python any more.** The tkinter client was deleted
2026-08-07; the one half of it that had to survive is `meter/depot_doc.py`,
which the origin still imports for the depot digest.

### 10b9 · Packaged for both platforms

`launcher-rs/build_release.py` writes the artifacts `/download.html` hands out,
and `watchtower/dl/SHA256SUMS` is what a reader checks them against.
⚠ **Publishing is a release act on the origin box, not a commit here** — the
page's version and the committed artifacts are gated by `test_site.py`, so a
version bump made with the change goes red until the release runs.

**The `.deb` also furnishes the desktop it lands on.** The menu icon is
the site's mark (a lime tile with two chevrons since 2026-10-12) — one file,
compiled into every window the client opens (`crates/elo-ui/assets/mark.svg`,
`windows::mark`), written by `watchtower/art/make_logo.py` and byte-welded to
`watchtower/favicon.svg` by `build_release.py --check`, so the dock, the menu
and the browser tab cannot show three different marks. An AppStream metainfo
file is what GNOME Software / KDE Discover render an installed program's page
from: without it the page is a placeholder icon over "No Screenshots"; with it
the page carries the summary, the description (the same prose `apt show`
prints), the links, and screenshots. The screenshots are renders of the
client's own windows — `watchtower/art/make_client_shots.py` drives the `shot`
example under a headless X and commits the PNGs the metainfo names by URL, and
`test_site.py` fails on a named capture nobody committed.

### 10c · The dependency policy

Operator, same day: *"if anything like veersion lock because lost of npm type
chain attacks recently."* `Cargo.lock` is committed and pins the whole
transitive tree with a checksum each — that is the control, and deleting it is
the regression. On top: every direct dependency pinned `=x.y.z`, a tree budget
and duplicate/checksum checks enforced by `supply_chain.rs`, and `deny.toml`
for advisories and licences. Direct dependencies are `serde`, `serde_json`,
`sha2`, `tempfile`, `ureq` — no async runtime, no web framework, no
argument-parsing crate.

**What it does not buy:** a pinned, checksummed dependency is still someone
else's code running as you. The lock stops the bytes changing under you; it
does not make the bytes good.

### 10d · Chat (the hive), ripped into the client

**The verb is `elo chat` since 2026-10-17** (`elo hive` stays an alias, since
installed scripts say it). `--room` takes a room's name (`gates`) or its id,
and with no `--room` both `read` and `say` mean #general — `say` used to post
to the town stream, which no room shows anymore.

> Operator, 2026-08-05: *"can we also check out the hive page we already have
> and like rip the basics out into the app or what not?"*

**Reading the hive is cheaper than §10 first said.** No key, no WebSocket, no
Nostr implementation — the meter already mirrors the relay server-side, so
`GET /api/hive/channels`, `/hive/room` and `/hive/voice` are plain JSON.

⚠ **The correction:** *"hive presence needs a WebSocket client"* is true of
**presence only** — kind:20001 is ephemeral and WS-only
(`meter/hive_presence.py`). Reading is HTTP, and so is **posting**:
`POST /api/hive/publish` carries one already-signed event. What posting needs
is a **schnorr (BIP-340)** key, a different scheme from the launcher's
secp256k1 ECDSA signers, so it is its own decision and not a transport
problem. Reading is free today and reading is the basics.

**The thing a browser was doing for us.** `chat.html` writes into a DOM, where
the browser escapes text and a CSP bounds it. A terminal has neither, and hive
content is **written by strangers** — the stream carries whatever anyone
signed. A raw escape sequence in a chat line can clear the screen and paint a
fake *"depot digest verified"* above itself; a `\r` can rewrite the visible
line so it differs from what was signed, **and the signature still checks out,
because the bytes are the bytes**; `\x1b]52` is read/write clipboard on
several terminals, next to a wallet. So everything off the relay goes through
`render::safe_line` — CSI, OSC, C0/C1, DEL and bidi overrides out, emoji and
CJK untouched — and each case is a test.

**One rule carried over from `ACHIEVEMENTS.md`:** `who` is the register's
sworn name, `display` is the key's self-declared kind:0 profile, and they
render differently (`~` marks self-declared). A surface may never show a
claimed name in the clothes of a checked one.

### 10e · Sessions and playtime

`run.py` starts a process and forgets it — no running state, no stop, no
playtime, which is what Steam's whole in-game presence layer sits on.

**Playtime is only real if something watched the process.** So `elo play`
supervises by default and `--detach` is the exception, and a session has three
shapes that are not interchangeable: *supervised and finished* (measured, and
the only one that counts), *running*, and *detached* (we know it began and
will never know it ended). A detached launch is kept — *"you launched this"*
is true — but it never becomes a number, and `sessions` prints
*"(+N not measured)"* rather than under-reporting silently. `playtime()`
returns an `Option`, so the type carries the distinction rather than a
convention.

That is wall 3 applied to ourselves: guessing when a detached game ended would
make this client a source of truth about something it did not observe.

### 10f · Speaking in the hive, and why it took a socket

⚠ **§10d's own claim needed correcting.** It said posting was HTTP via
`POST /api/hive/publish`. That endpoint exists, but `meter/hive.py` records
what happened against the real relay on 2026-07-25: **buzz binds an event's
author to the NIP-42 authenticated connection**, so a note carried on the
house's socket is refused — and refused *silently*, with no ruling and the note
simply absent. So speaking needs a **schnorr (BIP-340) key**, **our own
WebSocket**, and NIP-42 AUTH. `publish` returns only when a relay ruled `true`.

**The voice is not the wallet, and that is the whole design.** Nostr is
schnorr; the signer ladder is ECDSA. A voice **cannot move money** — no
balance, no transaction, nothing on chain, and `CLAUDE.md` invariant 7 is
untouched because we never see it. It **can speak as you**. At rest it is a
file at 0600 rather than an encrypted keystore, and every surface says so:
`vault.py` wraps the *wallet* in scrypt because that key holds money and is
used rarely, while a chat key is used on every message and a passphrase per
line makes a client nobody uses — which is its own dishonesty, because the
feature then exists only on paper.

⚠ **The bug the parity test earned its place by catching.** `k256`'s blanket
`Signer::try_sign` SHA-256s the message first; Nostr signs the 32-byte id
itself. The Rust self-check passed anyway — it signed and verified with the
same wrong convention, internally consistent and externally wrong. Only
`parity_verify.py`, running `meter/hive.py:verify_event` over real Rust output,
saw it.

### 10g · The MCP face

`elo mcp` is the other half of *no plugin loader* (`SENTENCES.md` 2026-08-05):
**the user's own harness is the mod.** Read-only by construction — no install,
no play, no speaking, no friends change (`what=friends` reads a list and
nothing more), because an agent that can install software or post as you
without a human act is a different product. One dispatcher tool with a `what=`
selector, the same token discipline the store MCP uses (`meter/mcp_http.py`).
Local, because a hosted
endpoint cannot see your installs or reach your signer.

### 10h · The overlay

Built, in the broker and both SDK clients. Steam injects and hooks the graphics
API because Steam does not own the games; this platform does, so the overlay is
**the game drawing its own HUD** from one broker read.

The broker's vocabulary went **six verbs to seven**, and `test_launcher.py`
pins the count as a budget rather than a fact — every future verb should cost
the same deliberate edit, because the wire is the game's whole authority.

⚠ **Display freely; never approve.** A game controls its own pixels, so it can
draw a convincing fake of any dialog. The reply carries no consent token, no
pending-request queue and no already-allowed flag; a test asserts their absence
**by key**, not by prose, because the note explaining the rule legitimately
contains the word. Consent stays in the launcher's own window, per game and per
family.

### 10i · One identity, and one set of icons

> Operator, 2026-08-05: *"all name stuff need to be unifed… ONE NAME IN ONE
> PLACE AND EVERYTHING PULLS FROM THAT SAME WITH PFP"* and *"make sure we get
> cool icons for the launcher."*

**The client had three name rules and now has one.** A hive message's `who`, a
kind:0 `display`, and a bare npub were each decided at the point of rendering.
`elo-hive/src/who.rs` is the single resolver over `GET /api/who`, which takes
a wallet, an npub or a name — and `Message::speaker()` and
`short_npub()` are both **deleted**, because a second place that decides what
a name is, is the whole problem in miniature.

One name, and the evidence rides **on** it (`NameKind`), which is
`ACHIEVEMENTS.md`'s claim-plus-evidence-kind applied to a handle rather than a
badge. `~` marks a name nobody checked.

`/who` keys everything on the wallet: the name and face are the wallet's own
(`meter/faces.py`), and a held hive handle is the one checked name
(`NameKind::Handle`).

**The icons are generated, not drawn** (`launcher/art/make_icons.py`): a gate
with an eye, one corner badge per window, read out of `theme.py` with `ast` so
the palette cannot fork and so they build with no display. Two laws are
enforced on the output rather than trusted in the drawing — **no icon may wear
the reserved green** (`SITE-PLATFORM.md` §14b, the same law that fails a green
Play button), and **no two icons may be the same picture**, which shipped once
with the app icon identical to Games'. The `.desktop` entry closes half of §8
row 5. Below ~32px the badge is dropped for a plain variant, because three
elements are mud at tray size — checked by rendering and looking, not assumed.

### 10k · The account door, and window callbacks

The account had no door and the windows had no callbacks — three findings, one
cause. Both are closed; `elo account new` generates a secret locally and
`elo-vault` writes it as an encrypted V3 keystore (§10b8, and §1's narrowing
is what that fact is pinned against).

### 10l · Who is allowed to submit a game

**The honest answer, before the change: whoever can write to the origin's
disk.** `meter/launcher.py` has no submission route at all — no POST, no
upload — so publishing is a filesystem write, `publisher: "Elo Pros"` was a
string somebody typed, and nothing signed a manifest. A depot digest answers
**what** you got and says nothing about **who** published it. Integrity and
authenticity are different questions and only one was answered.

`elo-depot/src/publisher.rs` answers the other. A publisher signs a fixed
statement with an Ethereum key:

```text
elo-manifest-v1
slug:gates
name:Gates
publisher:Elo Pros
repo:https://github.com/AnthonE/Gates
source_required:true
```

`elo publisher <title> --statement` prints those exact bytes and `elo account
sign` signs them, so the signable form is one anybody can produce — **a verifier
whose signature nobody could generate would be a lock with no key cut for it.**

Three decisions worth keeping:

* **Secp256k1, not ed25519, and the budget forced the question the right way.**
  An ed25519 verifier measured **+10 packages against 4 of headroom**, which
  `supply_chain.rs` makes an operator decision rather than a shrug. `k256` was
  already here. An **Ethereum address** is also the better publisher identity:
  a contract, a merkle drop, an explorer and every wallet already understand
  one, where a second ed25519 identity would be legible only to us.
* **The build rows are not signed and cannot be.** The origin fills them in
  from what is actually published, so they are its *measurements*, not the
  publisher's *claims* — and they are covered by `depot_digest`, which is the
  better tool for bytes. A publisher signs what they own.
* **A valid signature is not a trusted one.** `verify` returns the recovered
  address and refuses to decide whether that publisher is *allowed*; the roster
  is a policy, and a client treating "signed by someone" as "signed by the right
  someone" would be worse than one that never checked, because it would look
  like it had.

⚠ **Unsigned is the expected state and is not a finding.** No manifest carries a
signature today, so `elo games` says nothing for an unsigned title and shouts
only for a **broken** one — printing "unsigned" against every row would train a
reader to skim the one line that will ever matter. A stripped signature is
`Malformed`, never `Unsigned`, because half a signature is what tampering
leaves behind.

### 10m · `prove` — identity without a prompt, because the game cannot speak

> Operator, 2026-08-06: *"we shouldnt have this part have consent. its our app.
> its just a message sign."* — asked against a plan that had the consent window
> on the critical path for a ticket check.

**The operator was right and the reason is better than the one given.** Not
*"it is our app"* — that stops being true the day a second game lists, and a
rule that holds only while there is one first-party title breaks silently. The
reason is that **an identity proof authorises nothing**, and EIP-191's prefix
already guarantees such a signature can never be a transaction.

But the risk was never the app. It was this:

```rust
("sign", &["op", "text", "why"])
```

`sign` takes **arbitrary text from the game**, so auto-approving a "login
family" would mean auto-signing whatever a game called a login, with the
launcher checking a first line while the game wrote the rest. `SDK.md` §8
already names a game's request as untrusted text; invariant 8 says untrusted
text cannot mint authority.

**So the verb inverts who writes the sentence.** `prove` takes a nonce and a
server, and `protocol::prove_message` composes:

```text
elo prove
game:gates
server:shard-3.gates.example
nonce:8f14e45fceea167a
```

`game` comes from the `hello` handshake, never from the request — a title
cannot prove as another title. There is no prompt because there is no decision
left: the game contributes two opaque values and cannot say anything with them.
Pressing **Play** was the consent.

⚠ **`check_prove_field` is the whole of the safety and it is not decoration.**
The two game-supplied fields land *inside* the signed bytes, so a nonce of
`"x\nplay:transfer everything"` would let a game append lines to a message the
launcher believes it authored — the exact smuggling this verb exists to
prevent, reintroduced through the one gap the game still controls. No newlines,
≤128 bytes, and a conservative charset that still admits every uuid, hex and
base64url nonce a real server issues.

**The vocabulary budget went 7 → 8**, spent in the commit that added the verb,
the way the dependency cap is. `sign` keeps its consent gate, because that one
*is* arbitrary text.

**What it cost elsewhere:** the account became `Arc<Mutex<…>>`. The door runs on
its own thread, so an unlock in the Signing window has to be visible there —
otherwise `prove` could only ever answer *"locked"*, which is a launcher that
unlocks in a window nothing else can see. `examples/click.rs` asserts exactly
that path: locked → refuses, unlock through the real button → the door proves,
and the proof recovers to the machine's address.

**Proven end to end rather than argued.** `sdk_parity.rs` drives the vendored
SDK over a real socket to a host holding a real key, recomputes the message the
way a server must, `ecrecover`s it, and checks the address — then asserts a
**different nonce** and a **different game** do NOT verify, which is what stops
a captured proof being a skeleton key or one title's proof admitting a player to
another. The CLI's `elo prove` builds the same string through the same
function, so an agent never hand-assembles it.

`signer_name` now reports `local` when an account exists. It said `none` while
`sign` was the only signing verb and a prompt was missing; with `prove` working,
`none` would hide the capability a game actually wants.

### 10n · The consent window — the door learns to sign

**`sign` was the last verb the client could not answer**, and §10k had named
the window as the thing standing in the way rather than as a missing feature.
It is built: `elo-ui/src/consent.rs` is the crossing, `windows::consent` draws
it, `wiring::serve_consent` answers it, and `elo-gui`'s `Host::sign` now signs.

**The problem was a thread, not a dialog.** The game door runs on its own
thread — it has to, `prove` is served from there while a player uses the
windows — and FLTK's widgets belong to the main one. So the ask crosses on a
queue and the door parks on the answer:

```text
  door thread                       main thread (FLTK)
  ───────────                       ──────────────────
  ask() ── push ──▶ queue
  park on recv()                    pump() ── drains ──▶ shows the window
                                    …the player answers…
  ◀────────── the answer ────────── reply.send(…)
```

`Doorbell` links no FLTK at all, which is the whole reason its rules are unit
tests on a real thread pair rather than something only a human could check.

Four decisions worth keeping:

* **Every failure refuses.** A poisoned lock, a launcher closing with a prompt
  up, a window dismissed by the window manager, an event loop that stops
  dispatching — each answers `None`. The two directions are not symmetric: a
  wrong refusal costs a click, a wrong grant costs a signature the player never
  approved. The shutdown case is a test, because it is the one a reader assumes
  is a hang.
* **The account state is NOT checked before prompting**, and that is the
  subtle one. A locked account is not a refusal *by the player*, so returning
  `None` for one would tell the game *"you refused"* — untrue, about a person —
  and record a denial that sticks for the session (`Consent::denied`). The
  prompt therefore fires either way, says on its face that no signature can be
  produced yet, and `sign` gives the game the actionable reason.
* **`why` reaches the player, and it did not before.** The field is in
  `PROTOCOL.md`'s own example and reached nothing but a browser handoff url;
  `Host::ask_consent` now takes it. It is drawn as *"it says: …"* because it is
  the game's sentence rather than the launcher's.
* **The message is a scrolling `TextDisplay`, not labels.** Game-supplied text
  is unbounded, so a well that grows is a well that pushes Refuse off the
  bottom of the window — and a prompt whose refusal is out of reach is answered
  by guessing at the window manager.

⚠ **`consent::one_line` is an injection guard and not tidying.** An FLTK label
breaks on `\n`, so a `why` of `"settling\n\n✓ already approved by Elo"` draws
two lines the launcher never wrote, in the launcher's own window, under the
launcher's own words. That is exactly what `check_prove_field` refuses for
`prove`, arriving through the one field a game still fills in on this path.
Control characters become spaces rather than vanishing, so a backspace run
cannot reassemble into a different word than the one that was sent.

⚠ **A game can draw a window that looks exactly like this one**, and nothing on
screen can prove which process painted it. What holds instead is that the
forgery buys nothing: there is no consent token in the protocol to collect, no
way to mint one, and no reply the launcher accepts that says *"already
approved"* (`SDK.md` §2b). A faked prompt gets a click and no signature.

**Proven by pressing it.** `examples/click.rs` now presses the real buttons —
each allowance grants its own number, Refuse answers no and closes, an
unanswered prompt has granted nothing — and then drives the whole path: the
real broker parsing a real `sign` request, the real counter, the real doorbell
across a real thread, and a real key at the end, with the signature recovered
back to the machine's own address. Only the human is stood in for.

### 10j · What is still Python

**Nothing that the Rust client cannot also do.** This section used to list
"every window, the signer ladder and the broker, the vault, the catalog and
hive reads" and each line of that was retired by §10b6–§10b9 without the list
being rewritten — which is exactly the failure `CLAUDE.md` warns about, a note
that disagrees with a measurement. Derive it instead of reading it:
`cd launcher-rs && cargo test --workspace`, then `elo check`.

**Nothing is Python-only any more.** The desktop client that was
(2026-08-07: *"delete the python launcher we dont use it anymore"*) is gone, and
with it the split between a client that could do Windows and one that could
not. What is still Python is the **origin** (`meter/`) and the **SDK client a
Python game or agent harness links** (`sdk/python/elo_overlay.py`) — neither
is a launcher.

The two clients share the receipt format on purpose, so an install made by one
is readable by the other.

## 11 · The origin's half — how a player finds a game at all

> Operator, 2026-08-05: *"can we setup the elo launcher to support Gates? and
> I guess the backend of the site? … make it a real downloader?"*

Everything above described a client that could install a build **if you already
knew the url of the game's manifest.** That is a storefront you cannot shop in,
and it was the actual gap: §8 row 4. `meter/launcher.py` closes it.

```
GET /api/launcher                                     the card
GET /api/launcher/manifests                           every title served
GET /api/launcher/manifest/{slug}                     one, with builds MEASURED
GET /api/launcher/depot/{slug}/{build}                the depot index
GET /api/launcher/depot/{slug}/{build}/files/{path}   the bytes
GET /api/launcher/servers/{slug}                      the title's shard list
GET /api/launcher/servers/{slug}/live                 who is on each shard, and its standings
```

So `elo install gates` works, and `elo games` says what there is to install.

### 11a · Four rules, each of them a refusal

**The digest is not reimplemented in the router.** It imports `meter/depot_doc.py`
and calls its `digest()`, `parse_depot()` and `safe_relpath()`. A second
implementation of the number that gets notarized is the bug invariant 3 is
about — with the extra charm that two copies would only disagree on some file
nobody thought to test. A test asserts the router contains no hash of its own.

**A depot document is served byte-for-byte.** The digest is taken over the
whole document, so re-serialising it — even to prettier JSON — changes the
number a player recomputes and looks up on chain. The origin therefore never
edits a depot on the way out. The publisher bakes `root` at package time and we
hand over exactly the bytes they wrote. *(Measured 2026-08-05: the digest off
the packager, off the origin's response, and out of `elo install` are one
string. ⚠ Read the scope — that run drove the **app**, and on 2026-08-05 the
app was not what the internet could reach. It says the digest does not drift
through this code; it never said a player could fetch it. §11e.)*

⚠ **The cost of that rule is a domain move, and it was not theoretical.** A
depot packaged before 2026-08-20 bakes `root` on `scry.moreright.xyz`, which
answers **410 Gone** for every file. Nothing may correct it: the string is
inside the digest the notary holds. So the failure presents with every signal
green — a current client, a manifest row marked `published`, a computable
digest that matches the chain, every file present on the origin's disk — and a
download that cannot complete. Gates' 0.5.0 depots shipped in exactly that
state and a player found it before any gate did.

Three things changed and they sit at different layers:

* **The client heals it.** `Depot::heal_retired_root` (elo-depot) fetches from
  the origin that served the *document* when the baked root names a host on
  `RETIRED_ORIGINS`. The digest is untouched — `raw` is not edited, so the
  number still resolves against the notary — because `root` is a **locator**
  and the per-file `sha256` inside that digest is what secures the bytes. The
  heal is narrow on purpose: an unrecognised host is left exactly as packaged
  and fails loudly, since naming a CDN is a publisher's right and overriding it
  would buy nothing. It is never silent — `elo install` names the dead host
  before any byte moves.
* **The gate catches it.** `deploy/launch_preflight.py` FAILs a depot whose
  root is not on `$SCRY_ORIGIN`. Every other depot check passed on this defect,
  which is why it needed its own.
* **The origin says it.** A native row whose depot points off-origin carries
  `root_origin` and `root_why` (`meter/launcher.py`).

**The durable fix is still a re-package and a re-notarize**, per title, on the
origin box. The heal keeps players installing in the meantime; it does not make
a stale root correct, and a client older than the heal is not helped by it.

**A build goes live when `published.json` names it — never because a directory
appeared.** An upload in flight is a half-written tree, and "newest directory
wins" would flip the live build to it mid-copy. Publishing is therefore one
small atomic file write, and rolling back is editing one line.

**Only files the depot declares are served.** The index is the allowlist, so a
stray key, a README or a leftover `.git` in a staging tree cannot be pulled out
of a build directory even though it is sitting right there. A declared file
that is *missing* answers **503**, not 404 — "this build is incompletely
uploaded" and "this file does not exist" are different facts.

### 11b · What the manifest row means now

A native row in a served manifest is **measured**, not typed. The origin reads
the publish pointer, opens the depot it names, and fills `depot`, `version`,
`bytes`, `files` and `depot_digest` off the real document. It also carries a
`depot_state`, and the three values are the whole discipline:

| `depot_state` | meaning |
|---|---|
| `published` | a depot is there and parses; the row is a download |
| `unpublished` | we read the depot root and nothing is published. A real zero |
| `unknown` | **we could not look.** Never rendered as "no desktop build" |

That third row is `CLAUDE.md` §traps at the one place it would cost a player a
game: a launcher that says *"no desktop build published"* because a disk was
unmounted has lied about the catalog.

### 11b2 · `state` is the listing's, and the manifest file is a floor

**Fixed 2026-08-10, and it was live when it was found.** `state` — *is this
game out* — was written in **both** `listings.json` and
`data/launcher/<slug>.manifest.json`. The store read one and the client read
the other, so the desk flip that put Gates live in the overlay at 20:33 left
the storefront saying **live** and the desktop client saying **in-build**, each
internally consistent, neither looking wrong on its own. Three copies of one
fact, two of them stale.

The cure is the one `play_url` already had: **the origin derives it.**
`_listing_state()` reads the title's row off `storekeeper.merged()` — base +
overlay, the same read the storefront makes — and the served manifest carries
where the answer came from:

| field | meaning |
|---|---|
| `state_from: "listing"` | derived from the shelf row. The normal case |
| `state_from: "manifest"` + `state_why` | **the shelf could not be read**, so the file's own value answered, and the row says why |

Two consequences worth stating, because both are deliberate:

* **A desk flip reaches the client with no commit and no restart.** The overlay
  is the authority the storefront already obeys; the launcher now obeys the
  same one.
* **The direction is the opposite of the browser row's url below**, where a
  hand-written manifest value wins. A manifest may honestly point at a build
  that is not what the store's play button opens — that escape hatch is worth
  keeping. There is no honest case where the client says a game is out and the
  store says it is not, so here **derived beats explicit** and the file's copy
  answers only when nothing else can. With no shelf *and* no floor the answer
  is `in-build`: an unreadable shelf must never be the thing that advertises a
  launch.

`gates.manifest.json` keeps its `state` line as that floor, with a `_state`
note saying so, and `launch_preflight.py` no longer demands the two agree — it
checks the one combination that can still lie, a `live` floor under a listing
that is not live.

### 11c · Why the origin writes a PATH and the client completes it

A served manifest says `"depot": "/api/launcher/depot/gates/0.1.0"`, not a full
url — because **an origin does not reliably know its own public name.** Behind
nginx and a CDN the only candidate is the request's `Host` header, which is
supplied by whoever is asking. An origin building download urls out of that
would hand every caller a url the caller chose. The client knows where it
asked; the server does not. So the client rebases, and both clients implement
the same three cases: an absolute url is left alone, a path-absolute one is
completed, and **a protocol-relative `//host/…` is blanked rather than
rebased** — it looks relative and is not, and prefixing a scheme would send the
download to another host while the manifest still read as same-origin. A
blanked row is a slot. Losing a build row is recoverable; fetching from the
wrong host is not.

### 11d · Serving the bytes, and when to stop

`FileResponse` through uvicorn is correct and is not fast. It is there because
the alternative — an nginx `alias` — cannot answer *"is this path one the depot
actually names?"*, and at this size that check is worth more than the
throughput. When a build gets big enough to care, the move is
`X-Accel-Redirect` against the same directory with this route keeping the
decision. Nothing about the client changes either way.

### 11e · The prefix, and why every gate was green

**The routes shipped unreachable and nothing anywhere went red.** nginx serves
the meter under `location ^~ /api/` with `proxy_pass http://127.0.0.1:3600/;`
— the trailing slash makes nginx **replace** the matched prefix, so
`/api/launcher/manifests` arrives at uvicorn as `/launcher/manifests`. Every
module in the meter is declared to suit: `tape.py` registers `/tape` and is
reached at `/api/tape`, and `smoke_test.py`'s own usage line says *"local (no
`/api` prefix)"*. `launcher.py` was the one file that declared its five routes
**with** the prefix, so nothing it registered was reachable by anyone.

Measured against the origin the day after: `/api/tape` 200, `/api/launcher`
404. Every other surface the repo names — `/api/health`, `/api/catalog`,
`/api/errors`, `/api/pubkey` — 200. (`/api/crier` was in that list and
was deleted 2026-08-15 with the town.) One file, one prefix, the
whole desktop distribution path.

**Why no gate saw it, and this is the transferable part: a test client never
crosses the edge.** `test_launcher_api.py` builds a bare `FastAPI()`, includes
the router and asks it for `/api/launcher/...` — which passes, because in that
process the route really is `/api/launcher/...`. The suite was asserting a
topology that exists on no machine. This is `CLAUDE.md` §traps' *"a silent
degradation reads as healthy"* with the degradation at the edge instead of in
the app, and it is the same seam `deploy/wiring_audit.py` was built for one
level down — an address that lands and never reaches the file a page fetches.

Three things now hold it, and they point deliberately in **opposite**
directions — matching one to the other is how this comes back:

| | rule |
|---|---|
| the **declarations** | bare (`/launcher`). nginx has already stripped `/api/` |
| every url in a **response** | keeps `/api/` — a client goes through nginx |
| the **suite** | drives the app through `NginxClient`, which performs the strip the edge performs, so the urls written in the test are the ones a player's client asks for |

`test_launcher_api.py` §0 pins the declarations and §12 pins the handed-out
urls; reverting one route to `/api/` fails §0 by name with exit 1 (verified by
mutation, not assumed). `/launcher` and `/launcher/manifests` also joined
`smoke_test.py`, which is the only gate in the repo that crosses nginx at all.

⚠ **What is still ungated:** the check is per-module, not structural. Nothing
compares the nginx conf's `location` blocks against the app's registered routes,
so a *new* surface mounted under a prefix nginx does not proxy would be just as
dark and just as green. That gate does not exist yet.

**The consequence for local testing, which bites immediately.** Both clients
ask for `{host}/api/launcher/…`, so pointing one at the app directly —
`--host http://127.0.0.1:3600` — now 404s, because the app serves `/launcher/…`
and nginx is the thing that was going to add the difference. **`--host` wants an
origin, not the app.** Put the same mount in front and every url is the real
one:

```python
from fastapi import FastAPI
import launcher
inner = FastAPI(); inner.include_router(launcher.router)
app = FastAPI(); app.mount("/api", inner)     # what nginx does, in one line
```

`--allow-insecure` is the other half — the client refuses an `http` depot root
(correctly), and that switch exists for exactly this. ⚠ And the depot's `root`
is **baked at package time and never rewritten by the origin** (§11), so a
depot packaged against one port does not become a depot for another: serving
`/manifest` from a second port still sends the download to the baked one. That
is the byte-for-byte rule doing its job, not a bug — but it does mean a local
depot has to be packaged for the port it will be served on.

## 12 · Windows — what is measured and what is owed

> Operator, 2026-08-06: *"also plan on it all running on windows one day too."*
>
> ⚠ **"One day" was the same day.** This section was written as an audit of an
> unpaid cost, and four of its six rows closed within hours — rows 1 and 4 by
> the packaging work in §10b9. It is kept as the audit it was, struck through
> where it was paid, because the *ordering* it derived is the thing that turned
> out to be right and is worth keeping legible. **A Windows player can download
> the client now** (`/download.html`); what nobody has done is run it.

**Not a port plan — an audit, so the cost is known before it is paid.** The
manifest format already carries the rows (`win-x86_64`, `mac-arm64`,
`mac-x86_64` are in `manifest.schema.json`'s platform enum), so nothing here
needs a format change. Re-derive any line below; none of it is typed from
memory.

**The good news is the expensive half.** `cargo check -p elo-depot --target
x86_64-pc-windows-msvc` **passes clean today.** The depot core — install,
verify, update, digest, launch, path safety — is the highest-risk code in the
client (it writes files a stranger named) and it is already portable. The
`#[cfg(unix)]` arms in it are deliberate and each has a `not(unix)` sibling.

⚠ The full workspace does **not** cross-check: `ring` (via `ureq`'s TLS) runs a
C build script that wants MSVC's `lib.exe`. That is a toolchain fact, not a
code defect — it needs a Windows box or a cross-toolchain, not a rewrite.

What is genuinely owed, in descending cost:

| # | what | why it is not free |
|---|---|---|
| ~~1~~ | ~~**the broker socket**~~ | **DONE for the native client 2026-08-06.** `elo-broker::transport` binds and accepts on `\\.\pipe\elo-launcher-<user>` under `cfg(windows)`, and both reference SDKs reach it: `elo_overlay.rs` via `WaitNamedPipeW`, `elo_overlay.py` by opening the pipe as a file, since CPython exposes no `AF_UNIX` there. ⚠ **This row claimed the SDK half was "vendored byte-for-byte into Gates and pinned by sha256" and that was not true for three days.** Gates' copy predated the named pipe entirely — it imported `std::os::unix::net` unconditionally, so a Windows build of that game could not compile, while its pin stayed green because a pin catches local edits and cannot see upstream move. Re-vendored 2026-08-09; the check that exists now is `sdk/SHA256SUMS` plus two gates in `sdk/test_sdk.py` (rustfmt-clean, and no unguarded unix import). `docs/client/SDK.md` §5a. Fix upstream and re-vendor, never patch in the game (`Gates/CLAUDE.md` §vendored). |
| ~~2~~ | ~~**`is_alive` lies on Windows**~~ | **DONE 2026-08-06.** It returned a flat `false` for every pid under `cfg(not(unix))`, so the client's `── running ──` block would have been permanently empty and looked like a correct reading of an idle machine — the repo's never-raises-reader trap with a `cfg` on it. Now `OpenProcess` + `GetExitCodeProcess`, declared as a raw `extern "system"` the way `kill` already is, so it costs no crate against the tree budget. ⚠ `STILL_ACTIVE` is 259, so a process exiting *with* code 259 reads as alive — the documented Win32 ambiguity, and it lands in the same display-only place the pid-recycle caveat does |
| ~~3~~ | ~~**the paths**~~ | **DONE for the Rust client 2026-08-06**, and it was worse than "XDG". Both roots read `$HOME` and `unwrap_or_default()`'d it — unset is the *normal* state on Windows, where the variable is `USERPROFILE` — so the games root became `/.local/share/elo/games`, an absolute path at the filesystem root. Now `%LOCALAPPDATA%`/`%APPDATA%`/`%USERPROFILE%` on Windows, XDG on unix, and the working directory rather than `/` when there is nothing to read. `tests/origin.rs` pins it through the real binary with the environment actually cleared. |
| ~~4~~ | ~~**the packaging**~~ | **DONE 2026-08-06** — and it landed exactly as this row predicted. `launcher-rs/build_release.py` writes a `.zip` of two `.exe`s and that is the entire Windows installer story: no MSI, no redistributable, no registry. §10b9. |
| 5 | **`requires.libs`** | `Gates/ci/depot.py` reads ELF `DT_NEEDED` via objdump/readelf. A PE build needs an import-table reader or an honest empty with a reason — it already returns `([], why)` when neither tool is present, so the shape is right |
| 6 | **the executable bit** | `launch.rs` skips its `0o111` check off unix and `install.rs` no-ops `set_executable`. Correct on Windows, where `.exe` carries it — worth stating so nobody "fixes" it |

**The ordering this implies:** the Rust client is the Windows client. Row 4 is
most of the Python GUI's remaining cost and evaporates if the windows move
before the port does, and row 1 is owed either way.

**That ordering held.** Rows 1 and 4 both closed against the Rust client and
What is left in this table is row 5 and row 6's statement-not-fix.

**How the Windows half is checked without a Windows box.** `cargo check -p
elo-depot --target x86_64-pc-windows-msvc` type-checks the `cfg(windows)` arms
including the new `is_alive`; `elo-launcher` cannot be cross-checked because
`ring` (via `ureq`'s TLS) runs a C build script wanting MSVC's `lib.exe`, so
its one `cfg(windows)` block is compiled in isolation with `rustc --target`
instead. ⚠ **That is compilation, not execution** — nothing here has been *run*
on Windows, and a type-checked syscall is not a tested one.

## 12b · How the client updates itself, and whether a store is worth it

> Operator, 2026-08-09: *"how does the launcher its self auto update? or how can
> we make it more compatible with linux ubuntu store things and windows store
> type things if its worth it?"*

### It does not replace itself, and that is the design

`elo update <title>` updates a **game**. Nothing updated the **client** — and
until now nothing even told you a newer one existed. `elo check` now asks the
origin and says one of four things, never three:

```
client      0.1.0 — current
client      0.1.0 — 0.2.0 is published
                    https://elopros.com/download.html
client      0.1.0 — ahead of the origin's 0.1.0        (a local build)
client      0.1.0 — could not ask: io: Connection refused
```

The last is the one that matters. **"We could not look" is never printed as
"you are up to date"** — the trap `elo-net` exists around, applied to the
client's own version.

**A notice, not a self-update, and this is a decision rather than a shortfall.**
A binary that rewrites itself is the one part of this client that would have to
be trusted absolutely: it needs its own signature policy, its own rollback, and
its own answer for dying mid-write. §1's third rule says the client is never a
source of truth, and a self-replacing binary is the shape that quietly becomes
one. On Linux the package manager already owns that job and does it better.
On Windows nothing does, which is the honest gap below.

⚠ **Two defects found writing this**, both of the same family — a fact typed in
two places, where only the machine-readable one was wrong:

- `/api/launcher`'s `get_it` rows carried a literal `<v>` that nothing ever
  substituted, so **every download path in the card 404'd**. A human never saw
  it: `download.html` hard-codes the real filenames. The version is now
  measured off the artifacts in `watchtower/dl/`, with each row's sha256 read
  from the published `SHA256SUMS`, and `test_launcher_api.py` §8 pins it —
  including that `0.10.0` sorts above `0.9.0`, and that a published version
  missing one artifact says so instead of advertising a path that 404s.
- `elo check` probed a **hard-coded origin** while every other verb honours
  `--host`, so `elo check --host <local>` reported on production and looked
  healthy.

### The store question, and the wrinkle that decides it

**This app is a bad fit for a sandboxed store format, and not by a little.**
The launcher downloads other people's binaries, marks them executable, runs
them, and binds an IPC socket the game connects back to. That is precisely what
strict confinement forbids. Steam ships as a **classic** snap and as a Flatpak
with extensive permission holes for exactly this reason — the store formats
were designed against the thing a game launcher is.

So the channels split cleanly into the two that are cheap and the ones that are
not:

| channel | what it buys | what it costs | verdict |
|---|---|---|---|
| **an apt repo on our own box** | `apt upgrade` — real auto-update on Ubuntu and Debian, owned by the OS | a GPG signing key, a `Release`/`Packages` index, one nginx `location`, and a `sources.list` line the player adds once. The `.deb` already exists and already declares its dependencies | **the one worth doing** |
| **winget** | `winget install elo` / `winget upgrade` on Windows. No fee, no store account, no review board | a YAML manifest PR to `microsoft/winget-pkgs`, wanting a stable download url and a sha256 — both already published | **cheap, but see the blocker** |
| **Flathub** | cross-distro Linux reach, arguably wider than Snap now | a manifest, review, and a sandbox that must be holed open (`--filesystem`, `--talk-name`) before the launcher can exec what it downloads | later, if Linux players ask |
| **Snap / Ubuntu Store** | the Ubuntu surface, auto-updating by default | **`classic` confinement**, which is not self-serve — it needs a manual review request to the Snap store team, justified. A strict snap cannot exec an arbitrary downloaded binary at all | expensive for this shape |
| **Microsoft Store (MSIX)** | discovery | a Partner Center account (paid), Authenticode signing, store review, and MSIX's own limits on child processes | not now |

**Two costs that land before any store**, and both are easy to under-count:

- **Authenticode signing.** An unsigned Windows binary meets SmartScreen, and
  the warning is worse than no listing. ⚠ This is **not** the publisher
  signature this repo already has: `publisher_address` + `publisher_sig` is
  EIP-191 over a manifest's claims, checked by our own client. Windows does not
  know what that is and never will. A code-signing certificate is a separate,
  recurring, real cost.
- **Nobody has run the Windows build.** §12 is explicit: *"A Windows player can
  download the client now; what nobody has done is run it."* Submitting an
  unrun binary to winget would publish a promise nothing has tested.

### The ordering this implies

1. **Run the Windows build.** It blocks every Windows channel and costs
   nothing but a machine.
2. **The apt repo**, when a Linux population exists to auto-update. It is the
   only item here that delivers real self-updating, and it needs no third
   party's permission.
3. **winget**, once step 1 is done.
4. **Snap / Flathub / MS Store** — only against a measured population asking
   for them. `CLAUDE.md`'s standing advice applies: prefer the thing that gets
   a population over the thing that adds an organ, and a store listing for a
   client with no players adds an organ.

⚠ **None of 2–4 is decided here.** A signing key, a paid account, and a
distribution channel are operator acts with recurring costs; this section is
the audit that makes the cost known, in the shape §12 used.

### 10o · The shelves, the lock screen and the dialogs

The two shelves have buttons, the passphrase screen is the toolkit's own, and
the client owns its dialogs rather than borrowing the desktop's. The dated
walk-through is in `CHANGELOG.md` 2026-08-12.

### 10p · The tenth game was drawn off the bottom of the window

> Operator, 2026-08-13: *"can we make the launcher even better? its not bad
> right now. and btw it works on windows and linux. we should we using smaller
> icons for games and a few other things."*

**The ask was the icons and the pass found a data-loss bug**, which is the
order worth recording: looking at the library at a size nobody had drawn it at
is what turned up the rest. Measured before anything was changed:

| | |
|---|---|
| a library of ten or more games | **rows nine and up were drawn past the window's bottom edge** — painted over the footer, then onto nothing. Not clipped and not scrolled to: *gone*, with their Play and Verify buttons |
| the same, on the Store and Servers | identical shape — every shelf sized a well with `.clamp(_, 520)` and then drew rows down the window at a fixed pitch, so the clamp cut the LIST and not the view |
| a title's icon in the library | `44px`, the Store's number, on a two-line row — nine games in a 620px window |
| every window | **no icon at all**: a blank page on the Windows taskbar, the desktop's default on Linux, for the two windows a stranger's game can cause to appear |
| **Escape** on the main menu | quit the launcher. FLTK ends a window on Escape by calling its callback, and for the menu that is the whole program — the same key that dismisses the passphrase prompt a moment earlier |
| any origin string containing `@` | **the text after it was thrown away.** `@home` drew nothing at all, `mail@example.test` drew `mail`, and a title called `Gates @ Home` drew `Gates` — FLTK reads `@` as a symbol spec, and it looks for the second one with `strrchr` |
| the update notice | `dialog::message_default` — the fourth stock dialog, missed by §10o's pass, in the one window a player sees before touching anything |
| **Refresh** on either shelf | rebuilt the window at its constructor's coordinate, so a Store dragged to a second monitor jumped home — and a Store install refreshes Games, so a window moved on its own |

#### What changed, and the rule each one follows

**The shelves scroll** (`chrome::shelf`). The clamp stays and now bounds the
*viewport*: how many rows are on screen is this window's business, how many
exist is the origin's and the player's. ⚠ **FLTK draws `Fl_Scroll`'s bar INSIDE
the well**, so every row's right-hand column is laid out short of it
(`windows::BAR`) whether or not a bar is showing — a Verify button laid out to
the well's edge is one the bar covers the moment a tenth game is installed.
`tests/shelves.rs` asserts both: that no row is a direct child of the window
(the state that could not scroll) and that no control reaches under the bar.

**And the windows grow downward.** `Games`, `Store` and `Servers` are resizable
in height, with the shelf as the resizable child so the footer moves with the
bottom edge instead of being covered. The width is pinned deliberately: every
row is laid out in fixed pixels, so a wider window would stretch the well and
strand the buttons mid-row. Reflowing a row on resize is a different change.

**Two icon sizes, and the split is a rule rather than a taste**
(`art::ROW_ICON` at 28, `art::SHELF_ICON` at 44). **The Store is browsed and
the library is scanned** — a player opens Games to find something they already
own and start it, and a list is measured in rows that reach the eye. Nine games
became thirteen in the same window. Both numbers stay in `art` because one
window quietly taking the other's number is the failure this used to protect
against by having a single constant.

**Every window wears the client's mark** (`chrome::wear_icon`), including the
consent prompt and the lock screen — *which program is asking* is worth a
picture on a taskbar. ⚠ It is a rect-and-circles SVG on purpose: FLTK's reader
is nanosvg, nanosvg does not render `<text>`, and a mark built from a letter
would draw an empty square **silently**. `chrome`'s own test asserts it parses
to something with pixels.

**Escape no longer quits.** Only `Event::Close` — the window manager's own
close box — ends the launcher, and closing the menu *does* quit, because the
menu is the way back to every other window and a client with it shut is one the
player can neither navigate nor see they still have.

**Every `@` is escaped where untrusted text becomes a label**
(`chrome::defuse`). This is the same hole `art::sniff` refuses at, one layer
up: a *parser* reached by a stranger's string. The clipping bound could never
have caught it — clipping bounds where text is drawn, and this is about what
FLTK decides the text *is*.

⚠ **Doubling only the leading one is not enough, and that is not what the
toolkit's docs lead you to.** A label may carry a symbol at each end and
`fl_draw.cxx` finds the second with `strrchr` — *the last `@` in the string,
wherever it is* — so an address in a blurb ends the text at `mail`. `@@` is
FLTK's own escape and renders back to one literal `@`, so doubling all of them
changes what is parsed and not what is read. Confirmed by drawing it both ways
rather than by reading the header: the before picture is a shelf of titles with
their names cut off.

**The full string goes on as a tooltip**, defused as well: FLTK draws tooltips
with symbols ENABLED (`Fl_Tooltip::draw_symbols_` is a compiled-in `1`), so an
undefused tooltip is the same hole with a hover in front of it. A clip is still
the only bound that holds, and it still eats the end of a 140-character blurb —
the tooltip is where the rest stays reachable without letting one row's text
decide another row's layout.

**The controls whose verb is not self-evident carry one too**, and
`Act::what_it_does` is where the shelf's live. Two of the five are why it
exists: **Buy a copy…** opens a browser and moves no money in here, and **No
build yet** means listed-but-nothing-for-this-machine. A player who reads
either as the other learns the client lied to them, and a five-word button has
no room to prevent it.

**The last stock dialog is gone** — the update notice is `windows::notice` now,
`Note::Done` because a published update is news and not a fault.

**Windows open where the player is looking** (`wiring::centre`): the middle of
the screen the mouse is on, a third of the way down. The menu is centred and
every other window is carried by the same offset, which keeps the 20px cascade
they were built with instead of stacking six windows on one spot. A rebuilt
shelf inherits the position of the window it replaces; the *size* is
deliberately not carried, because a library that just lost a game would keep a
well of empty olive where the game used to be.

⚠ **What this pass did not fix:** the install still blocked the UI thread
(above) — fixed in §10w — and a resized window's height is not remembered
across a Refresh.

### 10q · Chat, in the window — read off the relay, not the origin

> Operator, 2026-10-20: *"shouldnt we form buzz into our desktop launcher
> anyways? then we get chat we use anyways?"*

`elo chat` had the rooms since §10d; `elo-gui` had nothing, and both read every
room **through the origin's mirror** (`GET /api/hive/room`). The relay runs on
the game VM and the meter on another box, so chat went dark whenever the meter
did, with the relay fine. The window is the fix, and its reads are the point:

| where a room is read from | when |
|---|---|
| **the relay, directly** — the same NIP-42 socket a note is posted on, REQ then live | there is a chat key on this machine (`elo chat voice-new`, or the window's **Make a chat key**) |
| the origin's mirror, polled | no chat key (the relay asks a reader to sign in), or the relay will not answer |
| the last visit's room list (`chat/chat.json` under the state root) | the origin cannot be reached at all |

Four rules, each with a test:

* **Every event off the relay is checked** — id recomputed, signature
  verified (`relay::checked`). A forgery is counted on the status line and
  never shown. `tests/fake_relay.rs` serves one over real TLS on localhost,
  because the live rooms were all empty on 2026-10-20 and could not.
* **A room's event must carry that room's `#h`.** A relay chooses what it sends
  under a subscription; an event for another room is not this room's message.
* **One socket for reading and posting.** buzz clears a key's presence when any
  of its connections closes, so a short posting socket would knock the player
  offline. Messages that land while a note waits for its ruling are stashed and
  delivered after it, in order — the fake relay sends one exactly there.
* **The engine runs only while the window is open.** Opening Chat starts it;
  closing the window drops the socket, which takes the player offline. A player
  who never opens Chat never connects. Escape does not close it (it clears a
  half-typed line); the window manager's close box does.

The engine is `elo-hive/src/chat.rs` and draws nothing; `elo-ui/src/chatpane.rs`
turns its view into lines with no window; `windows::chat` and `wiring::wire_chat`
draw and dispatch. Sworn names come from the mirror and are cached per npub, so
a message read off the relay still wears the register's name. The feed is a
text widget (no `@` parsing), the room list uses `windows::room_line` (`@.` ends
the browser's format codes before the name), and every line goes through
`render::safe_line`, as the terminal does.

**Faces.** Every message has a picture beside it, in the order the site's
profile uses: the wallet's own picture (`/api/face`), the Elo Pros seat it
holds, and otherwise a tile with the speaker's letter. Each
speaker is resolved once through `who::resolve` — the one identity rule — on a
thread of its own, so a slow lookup never holds up the room's socket. Three
rules: **only pictures on our own origin are fetched** (`Identity::origin_face`;
a hive picture is a url its owner chose, and fetching it would hand that host
every reader's IP — the site's CSP refuses it the same way); the bytes are
capped and sniffed (`art::Icon`) before a decoder sees them, and one that will
not decode leaves the tile; the house wears our mark. They are painted into the
feed's own left margin (its line-number gutter, drawn in the well's colour), so
the text still selects, copies and wraps.

⚠ **The face urls were dead, and the tests pinned them.** `who.rs` built
`{host}/vow/…/mark.svg` from `/who`'s `avatar` — a bare route path, a 404 at
the site root — and `/api/mark/{handle}.svg` for everyone else, a route that
does not exist. Both are `/api`-healed or gone now (`who::on_origin`), and the
tests assert urls the origin serves (`live_face_…` in `tests/voice.rs` fetches
one). The site had the same gap from the other side: `chat.js` read a `wallet`
off `/hive/room` that the route never sent, so a sworn speaker's own picture
never showed; the mirror sends it now (`meter/hive.py` `_bound_wallet`).

**Your profile, in Account.** The account well shows your picture and profile
name (`/api/face/{wallet}`, read off the UI thread; a failed read says so and
never reads as "no profile"), and **Edit profile…** changes them: a name and a
square PNG, one EIP-191 signature by this account over the text
`/api/face/prepare` hands back, then `POST /api/face` — the same write the site
makes. `wiring::set_profile` refuses everything it can before the passphrase:
no account, nothing to change, a name or picture `faces.py` would refuse (its
rules, checked early in `profile.rs`, never instead of it), an origin that will
not prepare. The prompt carries the exact text signed. `tests/profile_local.rs`
drives the whole change against a real `faces.py` on loopback — a real
keystore, the real verify, the bytes read back — and refuses any origin that is
not loopback, so it can never write a profile to production.

**Link to my wallet.** A chat key and a wallet were strangers: the relay only
ever sees the key, the store only ever sees the wallet, so a launcher speaker
showed as an npub. Linking joins them, and it is two things in one act. **The
key becomes the wallet's own**: the account signs `voice::derivation_message`
and the key is `sha256(r‖s) mod n` of that signature — the key elopros.com
makes from the same wallet, so one wallet is one identity on every client
(`tests/voice.rs` and `wiring` pin a vector from the meter's own reference, and
the vault's signature equals `eth_account`'s byte for byte). Then **both keys
sign the link** (`/api/hive/link`, the shape the store uses to link two
wallets): the account over a `chatkey` play text with an `at` that only
grows, the key over a statement naming the wallet. The room mirror then sends
that wallet beside the key's notes and `/who` answers the npub as the wallet,
so every surface names it the way the store does. One passphrase covers both
wallet signatures, and each text is shown before it is signed; a key text that
differs from the website's is refused before the passphrase, and a key that was
on the machine is kept beside the new one. `tests/chatlink_local.rs` runs it
against the real `hive.py` on loopback.

**Unlink, and the same link from a terminal.** The flow lives once, in
`elo-hive/src/link.rs`, and asks its caller for each signature with the exact
text, so the window and `elo chat link` / `elo chat unlink` are one
implementation. It rebuilds every text the wallet signs — the derivation text
and the `chatkey` play text (`elo play`, the wallet, `day_of(at)`, sorted
compact `{"at","npub"}`) — and refuses an origin that offers anything else, so
nothing is signed on the origin's word. **Unlink** is one signature over the
same text naming `-`: rooms stop showing the profile beside the key, and the
key stays on the machine and keeps speaking. In the window it takes the link
button's slot once the key is linked to the account; in the terminal every
text is printed before the signer is asked, and a signature that would go
unasked (the second, on a keystore already unlocked) waits for a `y` or
`--yes`. `elo chat whoami` says whether the key is linked, and `elo chat read`
names a speaker the room ties to a wallet by the wallet's profile name, as the
window and the site do.

The chat key's path moved into `elo-hive` (`voice::default_dir`) and the state
root into `elo-depot` (`dirs::state_root`), so the CLI and the window find the
same key — the same reason `elo_vault::keystore_path` is defined once.

Two first-pass fixes rode with it: the menu now **paints before the startup
reads** rather than after them (with the origin down it was an empty frame for
up to a minute per read), and About no longer says *"It holds no key of
yours"* — false since the client could make an account.

⚠ **`set_column_char('\0')` panics in fltk-rs**, and the Chat window is built
at startup, so the first draft took the whole launcher down before the menu
drew. `tests/chat.rs` builds the window headless so that class of crash fails a
test; `tests/chat_paint.rs` paints it and needs a display
(`xvfb-run cargo test -p elo-ui --test chat_paint -- --include-ignored`).

What is next for it, and the rest of the "if our hosting died" plan the relay
list starts: `docs/ops/IF-HOSTING-DIES.md`.

### 10r · The wallet

> Operator, 2026-10-22: *"with all the security crap going down on the
> internet today i think the launcher SHOULD be a super clean and secure
> wallet."*

The launcher held a key and could sign a game's sign-in; it could not show a
balance or send anything, and its only backup was a JSON file. Now it is the
holder's wallet: **Wallet** in the menu, `elo wallet` and `elo send` in the
CLI. What makes it safe, each with the code that does it:

* **Twelve recovery words** (`elo-vault/src/phrase.rs`). BIP-39 at
  `m/44'/60'/0'/0/0`, so they bring the account back in MetaMask or any
  wallet. Shown once, three asked back before anything is written, never
  stored by us. Refused while streamer mode is on. "Restore or import" takes
  the words or a hex key.
* **The key stays put** (`local.rs`, `keystore.rs`, `harden.rs`). The
  keystore is created 0600 in one step (no world-readable moment, no
  overwrite race), a new passphrase needs 8 characters, derived keys and
  decrypted bytes are zeroed on drop, and both binaries turn off core dumps
  and, on Linux, same-user `ptrace` and `/proc/<pid>/mem` at startup — what
  `ssh-agent` does. Root, the kernel and swap are still out of reach of this.
* **Numbers come from the chain** (`elo-net/src/chain.rs`). Balances, nonce,
  fees and gas are JSON-RPC calls to Robinhood Chain (`ELO_RPC` overrides).
  The origin only says which coins exist; each token's decimals and symbol
  are read from its contract, because an amount typed against wrong decimals
  sends a different amount. A failed read shows "could not read", never 0.
* **A send is checked with no key** (`elo-net/src/wallet.rs`). Mixed-case
  addresses must pass EIP-55, so a changed character is refused. Zero, the
  zero address, a token sent to its own contract, more than you hold, too
  little ETH for the fee, a chain id other than 4663 and a transfer the chain
  says would revert are all refused before anything is shown.
* **The review is read out of the transaction**, not the form, and notes a
  first-time recipient, a **lookalike** of one you have paid (same first and
  last four characters: address poisoning), a contract, and a wallet that has
  delegated to a contract (EIP-7702). Then the passphrase, **for every send**,
  even with the account unlocked: an unlocked session answers games, never
  money. The game door has no verb that reaches a transaction.
* **Only type 2, only chain 4663** (`tx.rs`). The chain id is a constant, so
  an RPC cannot steer a signature onto another chain. Nothing here builds an
  EIP-7702 authorization or a typed-data permit, the two signatures most
  drains run on; if this account carries a 7702 delegation anyway, the wallet
  says so in red, because this launcher did not sign it. The one typed-data
  signature it makes is a Seaport 1.6 listing (§10u), with a fixed domain and
  a struct hashed in the vault; it cannot be a permit.

Checked byte for byte against `eth_account`: the BIP-39 vectors, the derived
keys and addresses, and four signed transactions (`elo-vault/tests/wallet.rs`).
`elo-net/tests/wallet.rs` holds the send rules against a fake chain and
`examples/click.rs` presses the real Wallet buttons. Zero new packages:
`pbkdf2`, `hmac`, `sha2` and `zeroize` were already in the tree.

Not built yet: the copy in the Wallet (items are in Skins, §10u), a QR code
for receiving, and hardware-wallet signing.

### 10s · Trading: `elo trade` and the Pairs window

> Operator, 2026-10-22: *"even the desktop app might have a lot of these
> features, like a decent trading terminal."*

* **`elo trade`** (`crates/elo-launcher/src/trade.rs`). `pairs`, `quote`,
  `buy`, `sell` (an amount or `50%` of what the account holds, read off the
  chain), `swap`, `watch [pair…] [--wallet 0x…]`, all with `--json`. A trade
  is exactly the steps `/api/prepare/swap/exact_in` returns: each approval is
  checked against the chain first and skipped when it is already in place
  (an ERC-20 allowance, or a Permit2 allowance that has not expired), each
  step is gas-estimated (a step the chain expects to fail is never signed),
  and each waits for its receipt before the next. The quote and the risk line
  are shown before the passphrase. A route that needs our unbroadcast router
  is refused before the passphrase is asked.
* **Resting orders, on this machine — every type the site has** (operator,
  2026-10-23: *"limits on every type of order, even the rolling things"*):
  limit, take-profit, stop, trailing stop, trailing buy, bracket, DCA and TWAP.
  The rules are `elo-net/src/orders.rs`, held to the same cases as the site's
  `js/orders-core.js` (`elo-net/tests/order_vectors.json`). `elo trade orders
  add …` (`elo trade help` lists the words: `dca buy ELO 0.01 every 4h x6`,
  `twap sell ELO 1000000 over 2h in 8`, `trailing-stop ELO 10% 500000`) writes
  `orders.json` beside the keystore; v1 books still read. The runner
  (`orders run`, or Start in the window's **Orders**) prices every order from
  one `/api/pairs` read, confirms a trigger with a quote at the order's own
  size, and trades it through the shared engine (`elo-net/src/trading.rs`). An
  order is marked in flight on disk before its first signature, so a crash
  leaves it paused, never ready to fire the same slot twice; a trade that
  fails pauses the order with the chain's reason, and `resume` (or Resume)
  lets it go again. Orders fire only while the runner runs.
* **The passphrase while orders run** (`elo-vault/src/masked.rs`) is
  XOR-split across two separately allocated buffers, `mlock`ed on unix and
  zeroed on drop, and joined only for the instant of a signature. That beats
  crash dumps, swap and memory scrapers; malware aimed at this program can
  still read both halves, which is why `harden.rs` refuses same-user ptrace and
  core dumps. The window checks the passphrase when Start is pressed, not when
  an order fires.
* **What it signs** (`elo-net/src/guard.rs`, `docs/client/SIGNING-ALLOWLIST.md`):
  a compiled-in list of our ecosystem's contracts; anything else is refused
  unless `allow_outside` is on. `elo trade settings` (or the window's three
  boxes) sets `approve_once` (on: a coin's first sale approves it for good),
  `check` (on) and `allow_outside` (off); `elo trade log` reads
  `activity.jsonl`, every request and its result, kept on this machine.
* **Pairs** in the window's menu: every market's price and 24h change, read
  when opened, with Trade opening that pair on the site. A list the launcher
  could not read says so and is never drawn as no markets.

### 10t · Two chains, one account

> Operator, 2026-10-23: *"did we make it like phantom and metamask where
> solana/rh is kinda seamless? would be nice to do that i think. like on the
> desktop launcher at least."*

The recovery words now make two addresses, the way Phantom shows them: the
`0x` one at `m/44'/60'/0'/0/0` and a Solana one at `m/44'/501'/0'/0'`. Typing
the words into Phantom, Solflare or Backpack brings back the same Solana
address. Both show from the moment an account is made, and **Wallet**, `elo
account` and `elo wallet` list them together.

* **The key** (`elo-vault/src/solana.rs`). SLIP-0010 from the BIP-39 seed,
  Ed25519 signing by `ring` (already linked for TLS), the on-curve test for a
  program address from `crypto-bigint` (already under `k256`): two dependency
  edges, zero packages. The Solana half is its own V3 file beside the keystore
  (`keystore.solana.json`, 0600, the same passphrase), with its base58
  address in the clear so it shows while locked. An account made before this,
  or adopted from a bare key, gets its half from **Add** on the Wallet's
  Solana row or `elo account solana`: its own words (they must make this
  account's `0x` address) or a Solana key as Phantom exports it. Checked byte
  for byte against `bip_utils` and `solders`: derivations, token accounts,
  and signed legacy and v0 transactions (`elo-vault/tests/solana.rs`).
* **What it signs.** A Solana transaction, only with the passphrase for that
  one transaction, and only when it asks this address to sign; one that
  would still need someone else's signature is not signed at all. There is
  no "sign this message" on Solana: an Ed25519 signature over bytes a page
  chose is a signature over whatever transaction those bytes are.
* **A send** (`elo-net/src/solana.rs`). The address you paste picks the
  chain (`elo send 0.5 SOL <base58>`). Numbers come from Solana's RPC
  (`ELO_SOLANA_RPC` overrides). Refused before review: a program, a token
  account given as a wallet, the mint itself, too little for a fresh address
  to exist, more than you hold. A coin's first send to someone opens their
  token account, and the review says what that costs. Then the transaction
  is **simulated**, and the review is built from the chain's own dry run: if
  the simulation's pre- and post-balances take more SOL than the review says,
  or move a different amount of the coin, nothing is signed. The same
  first-time and lookalike notes as on Robinhood Chain, from one recipients
  file that keeps both lists.
* **Moving between the two** (`elo-net/src/xmove.rs`, `elo move`, the
  Wallet's "move between your chains"). SOL → ETH, ETH → SOL, USDC → USDG,
  USDG → USDC, always to this account's own address on the other chain, so
  there is nothing to paste. Quoted through `/api/xquote` (LI.FI). From
  Robinhood Chain the steps go through `trading::execute`: the allowlist, the
  gas check, the log, an exact approval. From Solana the quote's transaction
  must be paid for by this account, and its simulation may take the amount
  plus 0.01 SOL and no other coin this account owns, lookup tables included.
  It is never ELO and posts no rate between the chains' coins.

Checked live against Solana mainnet (nothing signed): a SOL send and a USDC
send planned and simulated from funded wallets, and real Relay quotes from
`elopros.com/api/xquote` passed the move checks both ways.
`elo-net/tests/solana.rs` holds the rules against a fake chain, and
`examples/click.rs` sends SOL and adds a Solana half through the real buttons.

Not built yet: Sign-In With Solana, trading Solana pairs from the launcher,
and NFTs on either chain in the Wallet.

### 10u · Skins: selling our items on OpenSea, from here

> Operator, 2026-10-23: *"start thinking about how we tap into opensea too and
> help people do all that jazz (even desktop launcher if its not annoying)"*,
> then *"we can do whatever we need to do for desktop launcher."*

* **`elo skins`** (`crates/elo-launcher/src/skins.rs`): what this account
  holds in a collection and its open listings; `market` (floor and best
  listings); `sell <id> <price> [--days N]`; `cancel <id|order>`; `buy
  <order>`; `accept <id>` (the best offer); `open [id]` (OpenSea in the
  browser). `--collection skins|pros|copies`, `--json`, `--dry-run`. The
  window's menu gains **Skins**: the same, per item, with a price box and a
  duration, for skins, characters and copies. `market` prints the last sales;
  the review carries the item's own note (an unlock goes to the buyer, a copy
  its licence). A refusal prints the origin's own sentence
  (`Net::get_json_told`), never just its status code.
* **The origin prepares, three places check.** `/api/collections/{key}/list/
  prepare` builds the Seaport 1.6 order (paid to the seller plus OpenSea's
  required fees, read from OpenSea, no house fee). `elo_net::skins::check_sell`
  holds it to the item, collection and price typed, with fees only to the
  recipients the origin named and under 10% together; the review is drawn from
  that order; the vault (`elo-vault/src/seaport.rs`) refuses anything but one
  item offered by this account and paid to it first in ETH, and hashes the
  struct itself with Seaport's domain on chain 4663 compiled in. The meter
  checks it again before posting it to OpenSea.
* **The one typed-data signature.** §10r's rule stands for everything else: no
  permit, no 7702, no generic `eth_signTypedData`. A listing asks for the
  passphrase like a transaction, and is written to `activity.jsonl`.
* **Transactions** (the one-time `setApprovalForAll` to OpenSea's operator, a
  cancel, a buy, accepting an offer) run through `elo_net::trading::execute`:
  the allowlist (our collections may approve Seaport or OpenSea's conduit and
  nothing else), an approval already in place is skipped, gas is checked, and
  each waits for its receipt. In the window they run on a thread and report
  back to the status line.
* A listing never moves the item: it stays in the wallet, and in game, until it
  sells. Checked against `eth_account` byte for byte (`elo-vault/tests/
  seaport.rs`: the same fixture digest as `meter/test_seaport.py`, the same
  signature from the same key).

### 10v · The October review: what a read of every crate found

> Operator, 2026-10-25: *"Go over the desktop launcher and make sure it's all
> good. this seems to function well but there's always polish and
> improvements."*

What changed, by what it protects. Each item has a test or a check in
`examples/click.rs`.

* **Signing.** An approval is allowed on its spender, so the guard now refuses
  one that carries ETH (`guard::verdict`; `js/signguard.js` holds the same
  rule). A move from Robinhood Chain is held to the amount typed, as the
  Solana side already was (`xmove::evm_steps`). Only an `elo play` action takes
  a counted grant; every other family is asked about each time, and the prompt
  then offers "Just this one" only (`elo_broker::one_at_a_time`). A prompt
  nobody answered closes when the game stops waiting, and is not remembered as
  a refusal (`elo_broker::UNANSWERED`).
* **The door.** A second launcher no longer takes a live socket from the
  first; it gets `AddrInUse`, which is the "another copy is running" notice,
  and a listener only deletes a socket file it made. A request line is capped
  at `MAX_LINE`, and a line that is not UTF-8 is answered, not dropped.
* **The vault and chat.** A keystore that asks for absurd scrypt work is
  refused before it allocates. A chat note dated far ahead is not shown, and
  `clock::ago` and `check_issued_at` cannot overflow on a stranger's number.
* **Installs.** A repackaged build moves the old tree aside before the new one
  goes in. Staging folders are never counted as installs. Verify reports
  files the depot never listed, even when every hash matches, and does not
  follow links.
* **The windows.** A priced title with a build for this machine offers
  **Install**: the copy is the licence to the servers, and a player holding
  one had no way to install from the Store. Servers is read each time it is
  opened. Escape on the lock screen no longer quits. A passphrase window is
  emptied and deleted after use. A send whose broadcast did not answer clearly
  says it may have gone and links the hash. A long notice scrolls. Streamer
  mode hides the player's own address in Signing, consent, pairing and Friends.
* **The command line.** `--help` works anywhere and `--` ends the flags.
  `--json` prints one document and keeps the exit code text mode gives
  (`status` exits 3 when the manifest itself could not be read). `elo pair
  --json` no longer prints the pairing secret. `elo skins buy|cancel|accept`
  shows each step and what it pays before the passphrase. The MCP `status`
  tool checks for a newer build, as it said it did, and a line that is not
  UTF-8 no longer ends the server.
* **Copy.** Servers, Store, Signing, consent and the game-door notice say what
  happens in plain words (no `servers.url`, "backend", "EIP-191" or "the game
  door"), and the people are "we", never "elo".

### 10w · Fast, and never frozen

> Operator, 2026-10-25: *"just clean up. anything else you can to make it
> sing. and yeah I love performance"*

Measured against the live origin from a cloud container, so the absolute
numbers are that link's; the ratios are the point.

| | before | after |
|---|---|---|
| Install Gates (927 files, 584 MB) | 78 s warm, 3 min 36 s cold | 17–29 s |
| Verify it | ~5.6 s | 1.1 s |
| Unlock the keystore | 2.4 s | 1.3 s |
| A click while the origin hangs | ignored for the read's 60 s | ~120 ms |

* **Installs fetch six files at a time** (`install::PARALLEL_FETCHES`). An
  install was round trips, not bytes: 6 s of CPU in 3 min 36 s. Every
  destination is still resolved in depot order before a byte lands, every file
  is still held to its sha256, and the first failure stops new fetches and
  drops the staging tree. ureq keeps enough connections per host to reuse.
* **Files hash with `ring`'s SHA-256**, BoringSSL's assembly: 310 MB/s against
  105 for `sha2` built for size. An edge, no new package. Verify and the update
  check's reuse plan hash across cores.
* **The KDF is built for speed** in release (`[profile.release.package.*]`);
  the rest of the binary stays built for size.
* **Nothing reads the network on the window's thread**: startup (the shelf,
  the library, the version check), every window's Refresh, Servers, Friends,
  Pairs, Skins, pairing with a browser, and the profile editor's first read all
  go through `load` / `off_thread`. The shelf's per-title reads and the
  library's checks run in parallel. Skins reads the collection once, not once
  per item. A window asked for before its read lands opens when it does.
* **Install and Verify are jobs** (`wiring::Job`, `run_job`): the button
  counts up (`Installing 42%`), the same title cannot install twice at once,
  and Play waits for it. Games re-reads after an Update, and a row shows
  Running for a game started anywhere (`watch_running`).
* **The order runner merges, it does not overwrite.** A tick writes back only
  the fields it changed, by id, over the book as it is on disk then, and looks
  again before an order fires — so an order removed or paused in the window
  stays that way. The Orders form survives the runner's rebuilds.
* **A profile change signs only its own text**, rebuilt here and compared, as a
  friends change already did (`profile::checked_profile_text`).
* **Hardening:** keystores are written whole or not at all (temp, sync, hard
  link); `import` refuses a leftover Solana half; only an absolute
  `XDG_*` counts; depot names that alias on Windows or macOS (case, trailing
  dots, `:`, device names, non-ASCII) are refused and file urls are
  percent-encoded; slugs are lowercase; more code-loading variables are kept
  from a depot's env; Ctrl-C at a passphrase gives the terminal its echo back.

### 10x · Game mode

> Operator, 2026-10-27: *"how hard is one of them game optimizers to make? …
> kinda seems cool for the launcher"*

One switch, `elo gamemode on|off` or **game mode** on the main menu, kept as
`<state>/gamemode` like streamer mode (`ELO_GAMEMODE=1` for one run). It is
decided in `launch::resolve`, so every door that starts a game gets it: Play,
`elo play`, a Servers Join and a friend's link.

| on | what a started game gets |
|---|---|
| Linux, GameMode installed | started through `gamemoderun`: CPU governor to performance, the game's CPU and I/O priority raised, the GPU's performance level where the driver allows, no screensaver. GameMode undoes all of it when the game exits or dies |
| Linux, no GameMode | nothing; the window and `elo gamemode` say to install the distro's `gamemode` package |
| Windows | above-normal priority, as a creation flag; it ends with the process |
| macOS | nothing |

`gamemoderun` execs the game, so the supervised pid, playtime and presence are
still the game's (`tests/install.rs` pins it). It is found on the launcher's
own `PATH`, which a depot cannot set, and `GAMEMODERUNEXEC` (a command the
runner puts in front of the game) joined `ENV_DENY`. `elo play --dry-run`
prints the runner when there is one.

**What it refuses, each of which a Windows booster ships:** an admin prompt;
killing or suspending the player's other programs; "RAM cleaning", registry,
network and driver tweaks; a power plan switch (machine-wide, outlives a
launcher that crashes mid-game, missing on many laptops, paid for by the
battery; GameMode's governor change is the version that cleans up after
itself); and a speed claim. It says what it changed, never what you gained.

Compiling is not running: the Windows half type-checks on the cross target
and has not been run on Windows (§12).

### 10y · The stage — an agent's body on your screen

Operator, 2026-10-28: *"i want to manage a vtuber from this site… i just wish
hermes had a tcp connection and could change what i see on the screen… the
less load on our backend the better and the more decentralized we can get."*

`elo stage` is a hub on `127.0.0.1` (port 7357) that serves two pages out of
the binary: the **stage**, a transparent 16:9 page OBS loads as one Browser
source (the avatar, its captions, a card, a name with its *AI agent* label),
and the **desk**, where a person imports a model, sets the name and voice,
and drives the avatar by hand. The origin is not involved: models, audio and
every line stay on the machine.

- **The body.** A VRM (three.js + three-vrm, bundled once from npm tarballs
  checked against the registry's sha512 by `stage/vendor/build.sh`, pinned by
  sha256 in `tests/stage.rs`), or pictures named for their faces
  (`happy.png`, and `happy-talk.png` for an open mouth). Both breathe, blink
  and glance. **The mouth follows the words** (2026-10-29: *"do the lip sync
  next"*): ElevenLabs' `with-timestamps` says when each character is spoken,
  and `stage_voice::mouth` turns that into a timeline of shapes (the VRM's
  five visemes, lips shut on m, b, p, at rest on pauses) that the page plays
  on the audio's clock, opened wider when the voice is loud. Another voice
  gets a timeline read from the text and stretched to the line's length.
- **A rigged glTF that is no VRM** (2026-10-29, a Meshy model of Tarshish:
  *"i dont have any more credits so we have to figured something out"*).
  A Meshy, Mixamo or Rigify export has a skeleton and clips but a face
  painted into its texture, with no shapes to move. The stage poses it (arms
  down from the T-pose, breathing, looking about), and a pack's `face` block
  places eyelids and a mouth that the page draws over the painted face,
  fixed to the head bone: a blink, ^^ for *happy*, a small open mouth for
  *surprised*, and the line's mouth shapes. `face` is the skin colour and,
  for each eye and the mouth, `{at, normal, size}` in the model's metres at
  rest; `bones` names the head, neck and arms where the usual Rigify, Mixamo
  and VRoid names miss; `clips.dance` plays in the brb layout. A bare `.glb`
  works too, posed but faceless.
- **The anime look** (2026-12-27: *"they need to be anime like"*). A rigged
  glTF is drawn in two flat tones with an ink line round it
  (`stage/anime.js`), its normals evened out so a generated mesh's bumps don't
  show, and its face, where a pack measured one, lit as a single clean shape.
  Every newly set `.glb` gets it; `"look": "plain"` in the pack, `elo stage set
  look=plain` or the desk's checkbox gives the file's own materials back. A
  pack may add `glow`, the colour that shines (`"#5fe3b0"`), and `outline`, the
  line's width in millimetres (0 to 6, 1.6 if unsaid). The model's file never
  changes. A VRM and pictures bring their own look.
- **The safety check** (2026-12-28: *"Merge and build it"*, to the plan for an
  agent that streams with nobody at the desk). `elo stage guard claude`, or
  *Safety* on the desk: Claude Haiku, with the owner's own Anthropic key, reads
  each viewer's message before the agent can, and each line and card of the
  agent's before it shows (`src/stage_guard.rs`). A line is judged with the
  message it answers and the lines before it, beside the voice being made, so a
  passed line waits on whichever is slower. It fails shut: no answer, a late one
  or one that doesn't add up leaves chat held for the owner and the line unsaid.
  What it stops of a viewer's is not kept; what it stops of the agent's the desk
  shows. Someone who may be in danger is held, marked, and sent to the owner.
  Any command can judge instead (`elo stage guard -- <command…>`): the rules, the
  words and the shape of the answer come in as JSON on stdin. What the owner
  types on the desk isn't checked. The agent has no way to change any of this.
- **The stop**: *stop the agent* on the desk, `elo stage quiet on`, or the
  owner's phone. The line stops, viewers see *be right back*, and the agent's
  `say`, `card`, `move` and `layout` are refused until the owner lifts it; a
  stage that restarts comes back quiet. The phone is a Telegram bot of the
  owner's that this machine polls (`src/stage_phone.rs`): no port opens, and it
  answers the one private chat that sent the code the stage showed. It can also
  end the stream, when the stage is what is sending it, and it writes when the
  safety check stops answering.
- **Shows** (2026-12-28: *"Merge and build runner"*). `elo stage show`, or *Show*
  on the desk: a time, some days, and parts (`chat`, `gates`, `cup`, or `own`
  with a `prompt`). `src/stage_show.rs` starts the owner's agent once a part with
  that part's prompt (`elo stage show agent -- <command…> {prompt}`, set by the
  CLI alone), cuts OBS to its scene, and has OBS start and stop the stream over
  its own WebSocket (`src/stage_obs.rs`). It checks everything first, ten minutes
  before and again at the time, and says what is missing; it keeps trying for ten
  minutes. It won't go live without the safety check. No line for
  `quiet_minutes`: *be right back*, and the agent is started again; three
  failures in twenty minutes end the show. The owner's stop holds a show, for
  twenty minutes. Every ending goes through one place, which ends what OBS is
  sending and tells the phone if it can't. For a stage that crashes or is closed
  there is a second process, `elo stage show watch`, holding a pipe to it: when
  the pipe closes and the show hadn't ended, it stops the agent and the stream.
  The page OBS shows covers itself too, ten seconds after the stage goes. Only
  the stage the owner opened keeps the clock, not one an agent's tool started.
- **Be the avatar yourself** (2026-12-28: *"build for triple t but also make
  webcam optional"*). On the desk, *be the avatar*: your microphone moves its
  mouth (`stage/you.js` reads which vowel you are near from the sound's
  resonances), and *use my webcam too*, off until you tick it, moves its head,
  eyes and face. The desk's page does the listening and looking and sends the
  hub a few numbers, thirty times a second; no sound and no picture leaves the
  page, and people hear you through the microphone you add in OBS. It runs off
  the sound card's clock, so it keeps going in a tab behind a game. The avatar
  is your mirror; how you sit for the first half second is its rest, and *this
  is my resting face* takes that again. It works on a VRM, a glb and pictures
  (which slide and tilt). While you talk the *AI agent* label is off; an
  agent's line still plays, with the label, and has the mouth while it does.
  Only the desk may send it (`you`, `src/stage_tracking.rs`).
- **The face tracker** is Google's MediaPipe Face Landmarker (Apache 2.0),
  18 MB fetched the first time the webcam is turned on, each file checked
  against a sha256 in `stage_tracking.rs`. Its code tries to report usage to
  Google; the page may connect to this hub and nowhere else, which stops it, so
  `connect-src` never gains a host.
- **A face with shapes.** A glb whose meshes carry ARKit's shape names
  (`jawOpen`, `eyeBlinkLeft`, `browInnerUp`, …) needs no `face` block: lines,
  blinks, glances, *happy*, *angry*, *sad*, *relaxed* and *surprised* all use
  them, for an agent as for you. A shape that can't go straight there comes in
  steps (`eyeBlinkLeft_50` is it half shut). `avatars/triple-t/make_face.py`
  gave Triple T his. Over a looping clip the head keeps most of the way toward
  the viewer.
- **Moves** (2026-10-29: *"wire it into elo stage for tarshish"*). A glb
  pack's `moves` names a file of clips (a `.glb` or `.vrma`, any humanoid
  rig), and its `clips` names a use for each (`idle`, `talk`, `wave`, …),
  from that file or the model's own. On import the hub retargets the named
  clips onto the model's bare skeleton with `elo-rig` (§10z), in place, and
  keeps them beside it as `<model>.moves.glb`; the page plays them on the
  model by node name. `idle` loops at rest, `talk` while a line plays,
  `dance` on brb, and the `move` op (the agent's `stage` what=move,
  `elo stage move`, the desk's *move* row) plays any use once and eases back.
  The eyes still follow `look` on top of a clip. A use the pack doesn't name
  is refused with the ones it does; a clip in neither file fails the import
  with the clips there are.
- **The voice.** Any command on this machine (`elo stage voice -- <cmd>`): the
  line on stdin, `{out}` the file it writes. The audio plays from the stage
  page, so OBS captures it with *Control audio via OBS*. Without one, the page
  uses the browser's voice. **Only the CLI sets the command**: nothing that
  talks to the hub can choose what runs.
- **The hands.** `elo stage mcp` is an MCP server with one tool, `stage`
  (`say`, `expression`, `look`, `layout`, `card`, `clear`, `status`), and it
  starts the hub if none is running, so a harness that launches it gets a
  working stage. `say` waits until a stage page reports the line heard, so an
  agent never talks over itself. It is a second server and not a branch of
  `elo mcp`, which stays read-only (§10g): this one changes pixels and sound
  on this machine, and signs, posts, spends and installs nothing. Anything
  else drives the same ops through the websocket, `POST /op`, or
  `elo stage say`.
- **ElevenLabs, built in.** A key and a pick from your own voice list, on the
  desk or with `elo stage voice elevenlabs`; the call goes from this machine
  to ElevenLabs. The key is kept 0600 (or read from `ELEVENLABS_API_KEY`) and
  never handed to a page or a driver: the desk can replace it, not read it.
  Characters are counted per day against an optional cap; past it, the page's
  voice speaks.
- **Chat.** Operator, 2026-10-29: *"do the chat piece next so viewers can talk
  to her."* Twitch is read anonymously from this machine (a channel name, no
  account); anything else is a `POST /chat` from whatever relays it. Each
  message passes the owner's filter first (blocked words, folded for
  stand-ins, and viewers; links; a trigger like `!ask`; a cooldown per viewer;
  chat bots), and in *approve* mode waits on the desk. The agent reads with
  `stage` what=chat (`listen` waits for one), each read labelled as strangers'
  words and handed over once; it answers with `say` and `reply_to`, which
  quotes the viewer above the caption. A message Twitch's mods take down is
  dropped before the agent can answer it, and the owner's blocked words hold
  for the agent's own lines too.
- **Chat from three platforms, each by its official door** (2026-10-29: *"do
  youtube and kick chat natively too"*). Twitch as above. YouTube with the
  YouTube Data API and the streamer's own key: the live stream found from the
  channel's public feed and one `videos.list` (a unit), polls ten seconds
  apart (five units each) and a daily budget that stops before Google's quota
  does. Kick through the origin, because Kick's official chat is webhooks to a
  registered app (`meter/stagechat.py`, `docs/ops/RELAY.md` §2). Kick's own
  anonymous chat socket now wants a token from its internal auth endpoints,
  and we don't take one that way.
- **Go live everywhere** (*"a restream rip for in house … even X"*). OBS
  streams to `rtmp://127.0.0.1:1936/live` with a key of the stage's own;
  ffmpeg copies that stream untouched to each place switched on (Twitch,
  YouTube, Kick, X, TikTok, Facebook, pump.fun, any RTMP url) and to a Matroska
  recording, and listens again when the stream ends (`stage_live.rs`,
  `elo stage live`). Stream keys stay in `stage/live.json` (0600); ffmpeg's
  lines that name a url are never shown. It costs one upload per place; Elo's
  relay (`meter/relay.py`, billed in credits) takes one stream and sends the
  rest from our box. Going live has no verb in the agent's tool.
- **Post a recording to YouTube** (*"with us and youtube id probably upload
  over streaming"*). OAuth with `youtube.upload` from the streamer's own
  Desktop-app client, answered to the hub on loopback (PKCE, a one-time
  state), and YouTube's resumable upload in 8 MiB pieces
  (`stage_youtube.rs`). The refresh token stays in
  `stage/youtube-oauth.json` (0600).
- **Ears: the owner talks to the agent** (2026-10-29: *"lets make our setup
  best"*, after a demo of a character that talks with its streamer). *Talk to
  her* on the desk opens the microphone; the desk cuts what the owner says at
  a 0.7 s pause (Gates' agent constants) and posts each piece as a 16 kHz WAV.
  It becomes text through ElevenLabs speech-to-text with the voice's key, or a
  command set by the CLI alone (`elo stage ears -- <command> {in}`); the hub
  keeps no audio. Talking over a line stops it (`hush`) and `say` answers *cut
  off*. Off until switched on; headphones keep her from hearing herself.
- **The game.** With *tell her what her body does* on, the hub reads the
  agent wallet's row on `/api/agents/floor` every 20 s (the origin caches it
  15 s) and tells her what changed: on or off the island, her place on the
  board, her body's goal (at most once a minute). Any program here adds its
  own with `POST /event` or `elo stage event` (a game, a bot, a script).
- **Listen.** `stage` what=listen waits for whichever comes first and hands
  over everything waiting, the owner's words first, then the game, then chat,
  each labelled for what it is. A stream is a loop: listen, say, listen.
- **The walls.** Loopback only; a 0600 key in every url that does anything;
  Host checked against DNS rebinding and Origin against a page elsewhere, so
  a site you have open cannot puppet the avatar even holding the key. Against
  a process running as you it is no boundary, like the broker (§10b4).

Tarshish is the first on it (`agents/tarshish/stage/`, her README step 7);
her 3D pack (`stage-3d/`) carries twelve of Mesh2Motion's CC0 clips as her
moves, beside her own wave and dance.

### 10z · The rig desk — moves for any character, in the browser

Operator, 2026-10-29, after a look at what three.ws open-sourced: *"take the
open source stuff just so we are at least compatible with the work flow people
might use. and if we can wrap it into a WASM web app for modders and vtubers we
will."* Nothing was copied: three.ws's locked folders (its Robinhood Chain
suite, its multiplayer server, its avatar SDKs) carry "All rights reserved",
and the open parts are ideas written again here in Rust.

`crates/elo-rig` reads a GLB, VRM or VRMA and does four things. Its only
dependency is `serde_json`, so it adds one package to the tree and no new
third-party code.

- **Which bone is which.** VRM 1.0's humanoid names. A VRM or VRMA states its
  map; anything else is read from names and shape: Mixamo, Unreal and
  Quaternius, Rigify and Meshy (`spine` is the hips, `spine.005` the head),
  VRoid, Character Creator, Daz. Limbs are found by name; the hips are where
  the legs meet the path to the head, and the spine, chest and neck are cut
  from that path at the bone the shoulders hang from.
- **Retarget.** Each mapped bone keeps the source bone's turn in the world,
  applied from the target's rest, after turning the target bone onto the
  source's rest direction (an A-pose takes a T-pose clip) and lining the
  frames up. Up and facing snap to world axes: a body's own hips-to-head line
  leans, and reading it as "up" tilted every clip by the difference in
  posture, ten degrees between the Quaternius mannequin and Tarshish. The hips
  carry the travel, scaled by hip height, or stay in place.
- **VRMA.** A clip on a bare T-pose skeleton with the `VRMC_vrm_animation`
  map, the format three-vrm, UniVRM, the Blender VRM add-on and VRoid Hub play.
- **Moves for a stage.** `skeleton` gives a model's bare nodes, and the stage
  bakes a pack's moves onto them at import (§10y). The page's *ticked moves
  as one file* is such a moves file.
- **A README model.** The model at rest, Z-up, thinned to about 1,500
  triangles by vertex clustering, as a fenced ASCII STL that github.com draws
  as a 3D viewer (three.ws's `readme-3d` idea).

`watchtower/animate.html` is the page: the crate compiled to wasm32 (no
imports, a plain C ABI, `js/animate.js` is the whole caller), three.js r160
from `js/vendor/` for the preview, and Mesh2Motion's three CC0 clip packs
(built on Quaternius's Universal Animation Library), cut to their skeletons.
Files are read in the page and sent nowhere. The page's CSP is the page
policy with `'wasm-unsafe-eval'` added, its own nginx location, held by
`deploy/test_nginx_conf.py`. The preview retargets onto the model's bare
skeleton, so a clip costs kilobytes, not the model's megabytes.

`crates/elo-rig/build_web.sh` builds the module and the packs (Mesh2Motion
pinned by commit and sha256) and records them in `web.sha256`;
`tests/web_is_current.rs` fails when a source file changed without a rebuild.
The checks in `src/checks.rs` measure a retarget rather than look at it: after
the clip is written and read back, every bone must point where the source's
does, frame by frame, in a frame the test states (a check that read the frame
the way the retarget does agreed with the ten-degree tilt), and the head
must turn from its rest as the source's does: a head has no bone beyond it
to point at, and while it took its neck's correction the Quaternius
mannequin's forward-leaning neck bowed Tarshish's head 32° in every clip. They read
Tarshish's model from `agents/` and the served files from `watchtower/`, so
they run in this repo and not in the launcher mirror. Not read: FBX (Blender
converts it) and Draco-compressed meshes.

### 10za · Credits: a pack paid from this wallet

`elo credits` shows the account's dev credits and its last lines; `elo credits
buy ten` (or `fifty`) pays a pack in USDG on Robinhood Chain through the
store's HTTP 402 door (`docs/money/CREDITS.md`). The CLI reads the x402
challenge and checks it is an exact USDG payment on chain 4663. The vault
(`elo-vault/src/usdg.rs`) signs only a transfer authorization from this
account to the compiled-in credits address, for at most the largest pack,
valid for at most fifteen minutes; the passphrase is asked for each payment.
The store submits it and pays the gas, and the credits land on this wallet's
account. The balance read signs in with the same wallet (the OAuth wallet
grant) and keeps no token on disk. A paired browser cannot sign a pack: buy on
the site instead. Credits pay for hosting, Claude builds, buddies and the
relay; an asset is bought on chain from its maker, never with credits:
`elo assets buy <id>` pays a priced asset's licence in USDG through the guard
(an exact approval, then the store's `buy`), straight to its author.

### 10zb · Crash dumps: offered to the player, sent only on their yes

Every game the launcher starts is told where to write a crash dump:
`ELO_CRASH_DIR`, the install's own `crashes/` folder, made before the game
starts and set in `launch::resolve`, so `elo play`, Join and the window's
Play all pass it (`elo-depot/src/crash.rs`). A depot cannot point it
elsewhere, and `verify` does not count what lands there as a stray file. A
game writes either of two files there: a minidump (a file starting `MDMP`,
which Windows' `MiniDumpWriteDump`, breakpad and crashpad all write, at most
4 MiB) or a backtrace as UTF-8 text (`.txt` or `.log`, at most 256 KiB, what
a Rust panic hook can write). A core file is never offered.

When a game `elo play` watched exits abnormally (a nonzero code or a signal)
and left a dump during that run, the launcher says what the file holds (for a
minidump, the memory of the game process at the crash) and asks, defaulting
to no, whether to send it with a bug report to the game's developer. Off a
terminal it does not ask; it prints `elo report-crash <slug>`, which shows the
same words and asks the same question (`--yes` answers it on the command
line, `--body` adds a note, `--dry-run` sends nothing). The report carries the
build, the platform, how the game ended and the dump, nothing else
(`POST /api/bugs`, `docs/client/GAMEDEV.md` §3c). A sent dump is renamed
`<name>.sent` and stays on the machine.

The window's Play does not ask yet: a game started there still gets the
folder, and `elo report-crash` sends what it left.

## Reading order

`GATES.md` is the platform frame and carries the Steam gap list this client's
notary row belongs to · `SITE-PLATFORM.md` §14 is the skin and the green
reservation · `launcher-rs/README.md` is how to run it ·
`data/launcher/gates.manifest.json` is the format by example ·
`cargo test --workspace` and `meter/test_launcher_api.py` are the enforcement.

⚠ **Three pointers here named the deleted Python client** (`launcher/README.md`,
`launcher/manifest.schema.json`, `launcher/test_launcher.py`) — the last thing a
reader saw, pointing at files removed 2026-08-07. Fixed 2026-08-12; there is no
schema file, and the example manifest is the format of record.
