// The anime look for a rigged glTF (`GltfAvatar`): two flat tones in place of
// a realistic light, an ink line, a face lit as one clean shape, and the
// model's own glow lines bright. It changes how a model is drawn and nothing
// in its file. A VRM brings a toon material of its own and isn't touched.

// The light, set so a lit white comes out just under white on screen.
const KEY = 1.35;
const FILL = 1.62;
const LIT = (KEY + FILL * 0.97) / Math.PI;
// What the shader does to a pale texel, so skin and shirts aren't bare white.
const PAPER = [1, 0.972, 0.965];

/// Turn `root`'s materials to the look. `model` is the stage's model: `glow`
/// names the colour that shines, `outline` the line's width in millimetres on
/// a body 1.64 m tall, and `face` (its eyes and mouth) where the face is.
export function anime(V, root, model = {}) {
  const box = new V.Box3().setFromObject(root);
  const tall = Math.max(0.1, box.max.y - box.min.y) / 1.64;
  // Lit or shaded, by which half of the light a point faces; no in-between.
  const steps = new V.DataTexture(new Uint8Array([70, 0, 0, 255, 70, 0, 0, 255, 255, 0, 0, 255, 255, 0, 0, 255]),
    4, 1, V.RGBAFormat);
  steps.minFilter = steps.magFilter = V.NearestFilter;
  steps.needsUpdate = true;
  const glow = glowOf(V, model.glow);
  const width = (Number.isFinite(model.outline) ? model.outline : 1.6) / 1000 * tall;
  const face = faceOf(V, model.face);
  const meshes = [];
  root.traverse((o) => { if (o.isMesh && o.geometry?.attributes?.normal) meshes.push(o); });
  for (const o of meshes) {
    const own = sizes(V, o);
    soften(V, o, own.local, face);
    const old = [].concat(o.material);
    const ink = old.map((m) => paint(V, m, steps, glow));
    o.material = Array.isArray(o.material) ? ink : ink[0];
    for (const m of old) m.dispose?.();
    if (width > 0) {
      const line = o.clone(false);
      // One face: the line's lips and lids move with the body's.
      line.morphTargetInfluences = o.morphTargetInfluences;
      line.material = outline(V, width * own.local / own.world);
      line.frustumCulled = false;
      o.parent.add(line);
    }
  }
  return {
    light(scene) {
      const key = new V.DirectionalLight(0xffffff, KEY);
      key.position.set(1.5, 1.7, 1.25);
      scene.add(key, new V.HemisphereLight(0xffffff, 0xd9d2ee, FILL));
    },
    // A patch drawn over the skin (an eyelid): unlit, and what the shader
    // makes of a pale texel, so it matches the face round it.
    patch: new V.Color(PAPER[0] * LIT, PAPER[1] * LIT, PAPER[2] * LIT),
    dispose() { steps.dispose(); },
  };
}

// How big a mesh is in its own numbers and in the world. A file may keep its
// points in centimetres, or squeezed into -1 to 1, and leave its bones to put
// that right, so a length in metres means nothing to the points themselves.
function sizes(V, mesh) {
  const long = (b) => b.getSize(new V.Vector3()).length() || 1;
  if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
  return { local: long(mesh.geometry.boundingBox), world: long(new V.Box3().setFromObject(mesh)) };
}

// Where a mesh's points stand in the world, bones and all, and a direction
// there turned back into the mesh's own numbers.
function place(V, mesh) {
  mesh.updateWorldMatrix(true, false);
  const at = (i, v, p) => {
    v.copy(p);
    if (mesh.isSkinnedMesh) mesh.applyBoneTransform(i, v);
    return v.applyMatrix4(mesh.matrixWorld);
  };
  const p = mesh.geometry.attributes.position;
  let turn = null;
  return {
    point: (i, v) => at(i, v, new V.Vector3().fromBufferAttribute(p, i)),
    // One turn serves the whole face: one bone carries it.
    back(i, d) {
      if (!turn) {
        const o = new V.Vector3().fromBufferAttribute(p, i);
        const from = at(i, new V.Vector3(), o);
        const axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((e) =>
          at(i, new V.Vector3(), o.clone().add(new V.Vector3(...e))).sub(from).normalize());
        turn = (v) => new V.Vector3(...axes.map((a) => a.dot(v))).normalize();
      }
      return turn(d);
    },
  };
}

function glowOf(V, colour) {
  if (!colour) return null;
  const c = new V.Color(colour);
  const mean = (c.r + c.g + c.b) / 3;
  const d = new V.Vector3(c.r - mean, c.g - mean, c.b - mean);
  return d.lengthSq() > 1e-4 ? d.normalize() : null;   // a grey is no colour to look for
}

// Where the face is, from the eyes and mouth a pack measured on it.
function faceOf(V, face) {
  const eyes = face?.eyes || [];
  if (eyes.length !== 2 || !face.mouth) return null;
  const [a, b] = eyes.map((e) => e.at);
  const eyeY = (a[1] + b[1]) / 2;
  const x = (a[0] + b[0]) / 2;
  const z = (a[2] + b[2]) / 2;
  const half = Math.abs(a[0] - b[0]) / 2;
  const drop = eyeY - face.mouth.at[1];
  if (!(half > 0) || !(drop > 0)) return null;
  return { x, wide: half * 1.6, low: eyeY - drop * 1.5, high: eyeY + drop * 0.55, near: z - half,
    centre: new V.Vector3(x, eyeY - drop * 0.23, z - half * 2.25) };
}

// Normals, evened out: a generated mesh is all small bumps, and two flat tones
// would show every one. Points that share a place share a normal (so the ink
// line has no cracks), then each takes on its neighbours'. The face's point
// outward from one centre, so no nose or cheek throws a stray shadow.
function soften(V, mesh, size, face) {
  const { position: p, normal: n } = mesh.geometry.attributes;
  const count = p.count;
  const grain = 1600 / size;
  const at = new Map();
  const same = new Uint32Array(count);
  let places = 0;
  for (let i = 0; i < count; i++) {
    const k = `${Math.round(p.getX(i) * grain)},${Math.round(p.getY(i) * grain)},${Math.round(p.getZ(i) * grain)}`;
    let s = at.get(k);
    if (s === undefined) at.set(k, s = places++);
    same[i] = s;
  }
  let sum = new Float32Array(places * 3);
  for (let i = 0; i < count; i++) {
    const s = same[i] * 3;
    sum[s] += n.getX(i); sum[s + 1] += n.getY(i); sum[s + 2] += n.getZ(i);
  }
  // Normals that cancel out (a thin sheet's two sides) have no direction left:
  // those points keep the one the file gave them.
  const unit = (v) => {
    for (let i = 0; i < v.length; i += 3) {
      const l = Math.hypot(v[i], v[i + 1], v[i + 2]);
      if (l < 1e-6) { v[i] = v[i + 1] = v[i + 2] = 0; continue; }
      v[i] /= l; v[i + 1] /= l; v[i + 2] /= l;
    }
    return v;
  };
  unit(sum);
  const index = mesh.geometry.index;
  const corners = index ? index.count : count;
  const corner = (i) => same[index ? index.getX(i) : i] * 3;
  for (let pass = 0; pass < 6; pass++) {
    const next = new Float32Array(places * 3);
    for (let i = 0; i + 2 < corners; i += 3) {
      const a = corner(i), b = corner(i + 1), c = corner(i + 2);
      for (let k = 0; k < 3; k++) {
        const t = sum[a + k] + sum[b + k] + sum[c + k];
        next[a + k] += t; next[b + k] += t; next[c + k] += t;
      }
    }
    sum = unit(next);
  }
  const w = new V.Vector3(), out = new V.Vector3(), was = new V.Vector3();
  const where = face && place(V, mesh);
  // How far inside the face a point is, 0 at its edge to 1, so it has no seam.
  const inside = (v, lo, hi, soft) => Math.max(0, Math.min(1, Math.min(v - lo, hi - v) / soft));
  for (let i = 0; i < count; i++) {
    const s = same[i] * 3;
    was.set(sum[s], sum[s + 1], sum[s + 2]);
    if (was.lengthSq() < 0.5) was.set(n.getX(i), n.getY(i), n.getZ(i));
    if (face) {
      where.point(i, w);
      const soft = face.wide * 0.12;
      const f = Math.min(inside(w.x, face.x - face.wide, face.x + face.wide, soft),
        inside(w.y, face.low, face.high, soft), inside(w.z, face.near, Infinity, soft));
      if (f > 0) {
        out.subVectors(w, face.centre);
        out.y *= 0.55;
        out.normalize();
        out.z += 0.55;
        was.lerp(where.back(i, out.normalize()), f).normalize();
      }
    }
    n.setXYZ(i, was.x, was.y, was.z);
  }
  n.needsUpdate = true;
}

function paint(V, from, steps, glow) {
  const m = new V.MeshToonMaterial({ map: from.map || null, gradientMap: steps, color: from.color || 0xffffff,
    transparent: !!from.transparent, opacity: from.opacity ?? 1, alphaTest: from.alphaTest || 0, side: from.side,
    vertexColors: !!from.vertexColors, emissive: from.emissive || 0x000000, emissiveMap: from.emissiveMap || null });
  m.onBeforeCompile = (s) => {
    s.uniforms.glowDir = { value: glow || new V.Vector3() };
    const paper = `vec3(${PAPER.map((x) => x.toFixed(3)).join(', ')})`;
    s.fragmentShader = s.fragmentShader
      .replace('void main() {', 'uniform vec3 glowDir;\nvoid main() {\n  float shine = 0.0;')
      .replace('#include <map_fragment>', `#include <map_fragment>
  {
    vec3 k = diffuseColor.rgb;
    float top = max(k.r, max(k.g, k.b));
    shine = smoothstep(0.07, 0.226, dot(k - vec3((k.r + k.g + k.b) / 3.0), glowDir)) * smoothstep(0.12, 0.4, top);
    float l = dot(k, vec3(0.3, 0.59, 0.11));
    k = mix(vec3(l), k, 1.22);
    float pale = smoothstep(0.55, 0.8, l);
    k = mix(k, pow(max(k, 0.0), vec3(1.35)) * ${paper}, pale);
    if (top < 0.12) k = k * 0.9 + vec3(0.012, 0.010, 0.022);
    diffuseColor.rgb = clamp(k, 0.0, 1.0);
  }`)
      .replace('#include <opaque_fragment>', `{
    // The shaded tone leans lavender, the way a drawn one does.
    float light = dot(outgoingLight, vec3(1.0)) / max(dot(diffuseColor.rgb, vec3(1.0)), 0.001);
    outgoingLight *= mix(vec3(0.99, 0.91, 1.10), vec3(1.0), smoothstep(0.66, 0.86, light));
    float rim = smoothstep(0.62, 0.78, 1.0 - max(dot(normalize(vNormal), normalize(vViewPosition)), 0.0));
    outgoingLight += rim * vec3(0.055, 0.065, 0.10) * (1.0 - shine) + shine * diffuseColor.rgb * 0.45;
  }
  #include <opaque_fragment>`);
  };
  return m;
}

// The body again, a little fatter, seen from inside: what shows past its edge.
function outline(V, width) {
  const m = new V.MeshBasicMaterial({ color: 0x17131f, side: V.BackSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>',
      `vec3 transformed = position + normalize(normal) * ${width.toFixed(6)};`);
  };
  m.customProgramCacheKey = () => `ink ${width.toFixed(6)}`;
  return m;
}
