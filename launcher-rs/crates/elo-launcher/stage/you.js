// You as the avatar. The microphone moves its mouth; the webcam, only if you
// turn it on, moves its head and face. Both are read on this page and sent on
// as a few numbers: no sound and no picture leaves it.
//
// Everything runs off the sound card's own clock, not a timer or a repaint:
// the desk is usually a tab behind a game, where a browser slows both.

import { fileUrl, post } from './link.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ramp = (x, lo, hi) => clamp((x - lo) / (hi - lo));
const EVERY = 0.03;   // seconds between frames to the stage

// ── the voice, as a mouth ───────────────────────────────────────────────────

// Which vowel a sound is near, by its two lowest resonances (Hz): the first
// rises as the jaw drops, the second falls as the lips round. More than one
// place where a shape covers two vowels (the a of "father", and of "had").
const VOWELS = [
  ['aa', 760, 1200], ['aa', 740, 1750], ['oh', 580, 860], ['oh', 470, 960], ['ou', 320, 850], ['ou', 340, 1250],
  ['ee', 290, 2400], ['ih', 420, 2000], ['ih', 570, 1850], ['ih', 520, 1400],
];
const SHAPES = ['aa', 'oh', 'ou', 'ee', 'ih'];
const LOW = 8000;     // the rate the resonances are sought at
const ORDER = 10;

export class VoiceMouth {
  constructor(rate) {
    this.skip = Math.max(1, Math.round(rate / LOW));
    this.rate = rate / this.skip;
    this.last = new Float32Array(256);   // 32 ms of voice, slowed down
    this.floor = -60;   // the room, in dB
    this.top = -22;     // your voice at its loudest lately
    this.quiet = 9;
    this.shape = 'aa';
    this.votes = Object.fromEntries(SHAPES.map((s) => [s, 0]));
  }

  // `x`: the latest samples, `dt` seconds of them.
  step(x, dt) {
    let sum = 0, edge = 0;
    for (let i = 0; i < x.length; i++) {
      sum += x[i] * x[i];
      if (i) edge += (x[i] - x[i - 1]) ** 2;
    }
    const db = Math.max(-90, 10 * Math.log10(sum / x.length + 1e-9));
    this.floor = clamp(db < this.floor ? this.floor + (db - this.floor) * Math.min(1, dt * 6) : this.floor + dt * 0.8, -72, -34);
    this.top = Math.max(db, this.top - dt * 1.2, this.floor + 24);
    const open = Math.pow(ramp(db, this.floor + 9, this.top - 3), 0.8);
    this.quiet = open > 0.12 ? 0 : this.quiet + dt;

    const n = Math.floor(x.length / this.skip);
    this.last.copyWithin(0, n);
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (let k = 0; k < this.skip; k++) s += x[i * this.skip + k];
      this.last[this.last.length - n + i] = s / this.skip;
    }
    if (open > 0.08) {
      // s, f, sh: all edge and no tone. Teeth together, barely open.
      const hiss = edge / (sum + 1e-9) > 0.25 * (24000 / (this.rate * this.skip / 2));
      this.vote(hiss ? 'ih' : this.vowel(), dt);
      if (hiss) return { talk: true, shape: 'ih', open: Math.min(open, 0.3) };
    }
    return { talk: this.quiet < 1.4, shape: open > 0.02 ? this.shape : '', open };
  }

  // The resonances, by linear prediction: the filter that best explains the
  // sound is the shape of the mouth that made it, and its peaks are they.
  resonances() {
    const N = this.last.length;
    const y = new Float64Array(N);
    for (let i = 1; i < N; i++) {
      y[i] = (this.last[i] - 0.95 * this.last[i - 1]) * (0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (N - 1)));
    }
    const r = new Float64Array(ORDER + 1);
    for (let k = 0; k <= ORDER; k++) for (let i = k; i < N; i++) r[k] += y[i] * y[i - k];
    if (!(r[0] > 1e-9)) return [];
    let err = r[0] * 1.0001;
    let a = new Float64Array(ORDER + 1);
    a[0] = 1;
    for (let i = 1; i <= ORDER; i++) {
      let s = r[i];
      for (let k = 1; k < i; k++) s += a[k] * r[i - k];
      const g = -s / err;
      const b = a.slice();
      for (let k = 1; k < i; k++) b[k] = a[k] + g * a[i - k];
      b[i] = g;
      a = b;
      err *= 1 - g * g;
    }
    const peaks = [];
    let p2 = 0, p1 = 0;
    for (let f = 160; f <= 3200; f += 30) {
      const w = (2 * Math.PI * f) / this.rate;
      let re = 0, im = 0;
      for (let k = 0; k <= ORDER; k++) { re += a[k] * Math.cos(w * k); im -= a[k] * Math.sin(w * k); }
      const p = 1 / (re * re + im * im + 1e-12);
      if (p1 > p2 && p1 >= p) peaks.push(f - 30);
      p2 = p1;
      p1 = p;
    }
    return peaks;
  }

  vowel() {
    const peaks = this.resonances();
    const f1 = peaks.find((f) => f >= 230 && f <= 1050);
    if (!f1) return this.shape;
    // Two that lie close come out as one: a rounded mouth, where they do.
    const f2 = peaks.find((f) => f > f1 + 180 && f > 650) || f1 * 1.8;
    let best = Infinity;
    let near = 'aa';
    for (const [s, a, b] of VOWELS) {
      const d = Math.log(f1 / a) ** 2 + Math.log(f2 / b) ** 2;
      if (d < best) { best = d; near = s; }
    }
    return near;
  }

  // A shape holds for a beat: the lead has to be beaten, not just met.
  vote(near, dt) {
    const v = this.votes;
    for (const s of SHAPES) v[s] += ((s === near ? 1 : 0) - v[s]) * Math.min(1, dt * 18);
    const lead = SHAPES.reduce((a, b) => (v[b] > v[a] ? b : a));
    if (v[lead] > v[this.shape] + 0.1) this.shape = lead;
  }
}

// ── the webcam, as a head and a face ────────────────────────────────────────

// What the tracker reads at rest and at full, for each shape an avatar takes.
const RANGE = {
  jawOpen: [0.03, 0.55], mouthPucker: [0.35, 0.95], mouthFunnel: [0.10, 0.55],
  mouthSmileLeft: [0.25, 0.85], mouthSmileRight: [0.25, 0.85],
  mouthFrownLeft: [0.10, 0.55], mouthFrownRight: [0.10, 0.55],
  browInnerUp: [0.15, 0.70], browOuterUpLeft: [0.15, 0.70], browOuterUpRight: [0.15, 0.70],
  browDownLeft: [0.20, 0.70], browDownRight: [0.20, 0.70],
  eyeBlinkLeft: [0.25, 0.60], eyeBlinkRight: [0.25, 0.60],
  eyeSquintLeft: [0.45, 0.90], eyeSquintRight: [0.45, 0.90],
};
// The avatar is your mirror: lean left and it goes to your left on screen, so
// its right side does what your left does.
const mirror = (n) => n.replace(/(Left|Right)$/, (s) => (s === 'Left' ? 'Right' : 'Left'));

// `rest`: what your own face reads when it is doing nothing. Brows that sit
// low, or eyes that sit narrow, aren't a scowl or a blink.
export function readFace(got, rest = {}) {
  const shapes = got.faceBlendshapes?.[0]?.categories;
  const m = got.facialTransformationMatrixes?.[0]?.data;
  if (!shapes || !m) return null;
  const by = {};
  for (const c of shapes) by[c.categoryName] = c.score;
  const face = {};
  for (const [n, [lo, hi]] of Object.entries(RANGE)) {
    const from = Math.max(lo, (rest[n] || 0) + 0.08);
    face[mirror(n)] = ramp(by[n] || 0, from, Math.max(hi, Math.min(from + 0.3, 0.98)));
  }
  // Both eyes shut together unless one is clearly a wink.
  const { eyeBlinkLeft: l, eyeBlinkRight: r } = face;
  if (Math.abs(l - r) < 0.55) face.eyeBlinkLeft = face.eyeBlinkRight = (l + r) / 2;
  const look = (n) => by['eyeLook' + n] || 0;
  // Your left is the screen's left in a mirror: x runs to the screen's right.
  const gaze = [
    clamp((look('InLeft') + look('OutRight') - look('OutLeft') - look('InRight')) * 0.9, -1, 1),
    clamp((look('UpLeft') + look('UpRight') - look('DownLeft') - look('DownRight')) * 0.8 + 0.1, -1, 1),
  ];
  // The matrix is column by column: turn, then nod, then tilt.
  const pitch = Math.asin(clamp(-m[9], -1, 1));
  const yaw = Math.atan2(m[8], m[10]);
  const roll = Math.atan2(m[1], m[5]);
  return { head: [-yaw, pitch, -roll, -m[12] / 100, m[13] / 100, m[14] / 100], face, gaze, by };
}

async function openTracker(say) {
  say('getting the face tracker, once (18 MB)…');
  const r = await post('/you/tracker', {});
  if (r.t === 'error') throw new Error(r.why);
  say('starting the face tracker…');
  const at = (f) => fileUrl('/you/tracker/' + f);
  const { FaceLandmarker } = await import(at('vision_bundle.mjs'));
  const model = new Uint8Array(await (await fetch(at('face_landmarker.task'))).arrayBuffer());
  const files = { wasmLoaderPath: at('vision_wasm_internal.js'), wasmBinaryPath: at('vision_wasm_internal.wasm') };
  // On the processor: the graphics card has a game to draw.
  return FaceLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetBuffer: model, delegate: 'CPU' },
    runningMode: 'VIDEO', numFaces: 1, outputFaceBlendshapes: true, outputFacialTransformationMatrixes: true,
  });
}

class Webcam {
  constructor() { this.now = null; this.seen = -1e9; this.zero = null; this.first = []; this.rest = {}; this.on = true; }

  async open(id, say) {
    this.stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 }, ...(id ? { deviceId: { exact: id } } : {}) },
    });
    try {
      this.tracker = await openTracker(say);
    } catch (e) {
      this.close();
      throw e;
    }
    if (!this.on) return this.close();
    const [track] = this.stream.getVideoTracks();
    if ('MediaStreamTrackProcessor' in window) {
      // Frames straight from the camera, which a tab in the back still gets.
      this.reader = new window.MediaStreamTrackProcessor({ track, maxBufferSize: 1 }).readable.getReader();
      this.pump();
    } else {
      this.video = Object.assign(document.createElement('video'), { srcObject: this.stream, muted: true, playsInline: true });
      await this.video.play();
    }
  }

  async pump() {
    while (this.on) {
      const { value, done } = await this.reader.read().catch(() => ({ done: true }));
      if (done) return;
      try { this.look(value); } finally { value.close(); }
      // Let the voice through between pictures.
      await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
    }
  }

  // Called on the sound's clock, for a browser that gives no raw frames.
  poll() {
    if (this.video && this.video.currentTime !== this.last) {
      this.last = this.video.currentTime;
      this.look(this.video);
    }
  }

  look(picture) {
    const t = performance.now();
    const got = readFace(this.tracker.detectForVideo(picture, t), this.rest);
    if (!got) return;
    // How you sit when you start is straight ahead, and that face is at rest.
    if (!this.zero) {
      this.seen = t;
      this.first.push(got);
      if (this.first.length < 15) return;
      const middle = (of) => this.first.map(of).sort((a, b) => a - b)[7];
      this.zero = got.head.map((_, i) => middle((g) => g.head[i]));
      this.rest = Object.fromEntries(Object.keys(RANGE).map((n) => [n, middle((g) => g.by[n] || 0)]));
      return;
    }
    got.head = got.head.map((v, i) => v - this.zero[i]);
    this.now = got;
    this.seen = t;
  }

  centre() { this.zero = null; this.first = []; this.rest = {}; }
  current() { return this.zero && this.now && performance.now() - this.seen < 500 ? this.now : null; }
  // For the desk: 'yes', 'no' (nobody in the picture), or 'resting' while it
  // learns your face at rest.
  sees() { return performance.now() - this.seen > 500 ? 'no' : this.zero ? 'yes' : 'resting'; }

  close() {
    this.on = false;
    this.reader?.cancel().catch(() => {});
    this.stream?.getTracks().forEach((t) => t.stop());
    this.tracker?.close?.();
  }
}

// ── both, sent on ───────────────────────────────────────────────────────────

export class You {
  // `send(op)` to the hub; `show({talk, open, face})` for the desk's meter.
  constructor(send, show) { this.send = send; this.show = show; this.cam = null; }

  async start(micId) {
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: false, ...(micId ? { deviceId: { exact: micId } } : {}) },
    });
    const ctx = (this.ctx = new AudioContext());
    await ctx.resume();
    const src = ctx.createMediaStreamSource(this.stream);
    this.node = ctx.createScriptProcessor(512, 1, 1);
    const sink = ctx.createGain();
    sink.gain.value = 0;
    src.connect(this.node);
    this.node.connect(sink);
    sink.connect(ctx.destination);
    const mouth = new VoiceMouth(ctx.sampleRate);
    let since = 0;
    let open = 0;
    this.node.onaudioprocess = (ev) => {
      const x = ev.inputBuffer.getChannelData(0);
      const dt = x.length / ctx.sampleRate;
      const m = mouth.step(x, dt);
      open = Math.max(open, m.open);
      since += dt;
      if (since < EVERY) return;
      this.cam?.poll();
      const seen = this.cam?.current();
      const op = { op: 'you', talk: m.talk, mouth: [m.shape, round(open)] };
      if (seen) {
        op.head = seen.head.map(round);
        op.gaze = seen.gaze.map(round);
        op.face = Object.fromEntries(Object.entries(seen.face).map(([k, v]) => [k, round(v)]));
      }
      this.send(op);
      this.show({ talk: m.talk, open, face: this.cam ? this.cam.sees() : null });
      since = 0;
      open = 0;
    };
  }

  async webcam(on, id, say = () => {}) {
    this.cam?.close();
    this.cam = null;
    if (!on) return;
    const cam = new Webcam();
    await cam.open(id, say);
    if (this.ctx) this.cam = cam;
    else cam.close();
  }

  centre() { this.cam?.centre(); }

  stop() {
    this.cam?.close();
    this.cam = null;
    this.node?.disconnect();
    this.stream?.getTracks().forEach((t) => t.stop());
    this.ctx?.close().catch(() => {});
    this.ctx = null;
    this.send({ op: 'you', on: false });
  }
}

const round = (x) => Math.round(x * 1000) / 1000;
