// PLACEHOLDER BOTTLE. The final bottle design isn't decided, so this is a plain aluminium bottle
// drawn in code. Everything outside this file only calls createBottle(), setState() and setLabel(),
// so a modelled bottle (a .glb) can replace it later without touching the rest of the deck.
//
// The trick that sells the "wall becomes a bottle" moment: the label is one mesh whose vertices
// blend between a flat full-screen picture (morph 0) and a cylinder (morph 1).
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const LABEL_H = 1;                         // label height in world units
const LABEL_W = 16 / 9;                    // flat width, the murals' aspect
const RADIUS = LABEL_W / (2 * Math.PI);    // so the mural wraps exactly once
const FOV = 30;
const LABEL_FADE_MS = 450;
const IDLE_SWAY = 0.05;

const NAVY = 0x153b59;
const SUN = "#F1C94B";

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const lerp = (a, b, k) => a + (b - a) * k;

const VERT = /* glsl */ `
  uniform float uMorph;
  uniform float uRadius;
  uniform vec2 uFlat;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  void main() {
    vUv = uv;
    float theta = (uv.x - 0.5) * 6.28318530718;
    vec3 flatPos = vec3((uv.x - 0.5) * uFlat.x, (uv.y - 0.5) * uFlat.y, 0.0);
    vec3 cylPos = vec3(uRadius * sin(theta), (uv.y - 0.5) * uFlat.y, uRadius * cos(theta));
    vec3 pos = mix(flatPos, cylPos, uMorph);
    vec3 n = normalize(mix(vec3(0.0, 0.0, 1.0), vec3(sin(theta), 0.0, cos(theta)), uMorph));
    vec4 world = modelMatrix * vec4(pos, 1.0);
    vPosW = world.xyz;
    vNormalW = normalize(mat3(modelMatrix) * n);
    gl_Position = projectionMatrix * viewMatrix * world;
  }`;

const FRAG = /* glsl */ `
  uniform sampler2D uMapA;
  uniform sampler2D uMapB;
  uniform float uMix;
  uniform sampler2D uOverlay;
  uniform float uOverlayAmt;
  uniform float uMorph;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  void main() {
    vec3 col = mix(texture2D(uMapA, vUv).rgb, texture2D(uMapB, vUv).rgb, uMix);
    vec4 over = texture2D(uOverlay, vUv);
    col = mix(col, over.rgb, over.a * uOverlayAmt);
    vec3 n = normalize(vNormalW);
    vec3 viewDir = normalize(cameraPosition - vPosW);
    vec3 light = normalize(vec3(-0.6, 0.5, 0.8));
    float diffuse = 0.42 + 0.7 * max(dot(n, light), 0.0);
    float sheen = pow(max(dot(reflect(-light, n), viewDir), 0.0), 18.0) * 0.18;
    float rim = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0) * 0.35;
    float shade = mix(1.0, diffuse, uMorph);
    vec3 lit = col * shade * (1.0 - rim * uMorph) + vec3(sheen * uMorph);
    gl_FragColor = vec4(lit, 1.0);
    if (!gl_FrontFacing) gl_FragColor.rgb *= 0.35;
    #include <colorspace_fragment>
  }`;

function loadTexture(loader, url) {
  return new Promise((resolve, reject) => {
    loader.load(url, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      resolve(tex);
    }, undefined, () => reject(new Error(`Couldn't load ${url}`)));
  });
}

// The parts painted on top of every edition: the wordmark on the bare-wall side and the
// "last seen" sticker on the back, centred on the seam so it wraps around the back.
function drawOverlay(sticker) {
  const w = 2048;
  const h = Math.round(w / LABEL_W);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d");

  g.fillStyle = "#153B59";
  g.font = `900 ${Math.round(h * 0.2)}px "Archivo Black", Impact, sans-serif`;
  g.textBaseline = "alphabetic";
  g.fillText("RUN", w * 0.06, h * 0.34);
  g.fillStyle = "#168C91";
  g.fillText("OFF", w * 0.06, h * 0.53);
  g.fillStyle = SUN;
  g.fillRect(w * 0.062, h * 0.6, w * 0.06, h * 0.022);

  const stickerAt = (cx) => {
    const sw = w * 0.2;
    const sh = h * 0.36;
    const x = cx - sw / 2;
    const y = h * 0.34;
    g.fillStyle = "#C8102E";
    g.fillRect(x, y, sw, sh);
    g.fillStyle = "#fff";
    g.fillRect(x + sw * 0.05, y + sh * 0.34, sw * 0.9, sh * 0.56);
    g.textAlign = "center";
    g.font = `900 ${Math.round(sh * 0.15)}px "Archivo Black", sans-serif`;
    g.fillText(sticker.line1, cx, y + sh * 0.24);
    g.fillStyle = "#153B59";
    g.font = `400 ${Math.round(sh * 0.2)}px "Permanent Marker", cursive`;
    g.fillText(sticker.line2, cx, y + sh * 0.7, sw * 0.86);
    g.textAlign = "left";
  };
  stickerAt(0);
  stickerAt(w);
  return canvas;
}

function bottleParts(env) {
  const metal = new THREE.MeshStandardMaterial({ color: 0xd9dcdf, metalness: 0.85, roughness: 0.32, envMap: env, transparent: true });
  const cap = new THREE.MeshStandardMaterial({ color: NAVY, metalness: 0.2, roughness: 0.45, envMap: env, transparent: true });

  const top = LABEL_H / 2;
  const shoulder = new THREE.LatheGeometry([
    new THREE.Vector2(RADIUS, top - 0.001),
    new THREE.Vector2(RADIUS * 0.98, top + 0.05),
    new THREE.Vector2(RADIUS * 0.8, top + 0.13),
    new THREE.Vector2(RADIUS * 0.5, top + 0.2),
    new THREE.Vector2(RADIUS * 0.4, top + 0.24),
    new THREE.Vector2(RADIUS * 0.4, top + 0.3),
  ], 72);
  const base = new THREE.LatheGeometry([
    new THREE.Vector2(0, -top - 0.04),
    new THREE.Vector2(RADIUS * 0.9, -top - 0.04),
    new THREE.Vector2(RADIUS, -top - 0.02),
    new THREE.Vector2(RADIUS, -top + 0.001),
  ], 72);
  const capGeo = new THREE.CylinderGeometry(RADIUS * 0.45, RADIUS * 0.45, 0.13, 48);
  capGeo.translate(0, top + 0.36, 0);

  return {
    materials: [metal, cap],
    meshes: [new THREE.Mesh(shoulder, metal), new THREE.Mesh(base, metal), new THREE.Mesh(capGeo, cap)],
  };
}

export async function createBottle(canvas, { murals, sticker }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const scene = new THREE.Scene();
  const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 50);

  const loader = new THREE.TextureLoader();
  const textures = Object.fromEntries(
    await Promise.all(Object.entries(murals).map(async ([k, url]) => [k, await loadTexture(loader, url)])),
  );
  const overlayTex = new THREE.CanvasTexture(drawOverlay(sticker));
  overlayTex.colorSpace = THREE.SRGBColorSpace;

  const uniforms = {
    uMorph: { value: 0 },
    uRadius: { value: RADIUS },
    uFlat: { value: new THREE.Vector2(LABEL_W, LABEL_H) },
    uMapA: { value: textures.today },
    uMapB: { value: textures.today },
    uMix: { value: 0 },
    uOverlay: { value: overlayTex },
    uOverlayAmt: { value: 0 },
  };
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1, 160, 1),
    new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide }),
  );
  label.frustumCulled = false;

  const parts = bottleParts(env);
  const bottle = new THREE.Group();
  bottle.add(label, ...parts.meshes);
  scene.add(bottle);

  // Distance at which the flat label exactly covers the screen.
  const fillDistance = () => {
    const aspect = camera.aspect;
    const visibleH = Math.min(LABEL_H, LABEL_W / aspect);
    return visibleH / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  };

  const FLAT = () => ({ morph: 0, dist: fillDistance(), x: 0, yaw: 0, overlay: 0 });
  let current = FLAT();
  let tween = null;
  let labelKey = "today";
  let labelFade = null;

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (current.morph === 0) current = FLAT();
  }

  function setLabel(key) {
    if (!textures[key] || key === labelKey) return;
    labelKey = key;
    uniforms.uMapA.value = uniforms.uMix.value > 0.5 ? uniforms.uMapB.value : uniforms.uMapA.value;
    uniforms.uMapB.value = textures[key];
    uniforms.uMix.value = 0;
    labelFade = { start: performance.now() };
  }

  // target: { morph, dist, x, yaw, label, sticker } from a beat; null means "flat, filling the screen".
  function setState(target, ms = 1100, { fromFlat = false } = {}) {
    const from = fromFlat ? FLAT() : snapshot();
    const to = target
      ? { morph: target.morph ?? 1, dist: target.dist ?? 3, x: target.x ?? 0, yaw: target.yaw ?? 0, overlay: 1 }
      : FLAT();
    if (target?.label) setLabel(target.label);
    tween = { from, to, start: performance.now(), ms };
  }

  function snapshot() {
    if (!tween) return { ...current };
    const k = easeInOutCubic(Math.min(1, (performance.now() - tween.start) / tween.ms));
    return blend(tween.from, tween.to, k);
  }

  const blend = (a, b, k) => ({
    morph: lerp(a.morph, b.morph, k), dist: lerp(a.dist, b.dist, k), x: lerp(a.x, b.x, k),
    yaw: lerp(a.yaw, b.yaw, k), overlay: lerp(a.overlay, b.overlay, k),
  });

  function render(now) {
    if (tween) {
      const k = Math.min(1, (now - tween.start) / tween.ms);
      current = blend(tween.from, tween.to, easeInOutCubic(k));
      if (k === 1) tween = null;
    }
    if (labelFade) {
      const k = Math.min(1, (now - labelFade.start) / LABEL_FADE_MS);
      uniforms.uMix.value = k;
      if (k === 1) labelFade = null;
    }
    const settled = current.morph > 0.99 ? 1 : 0;
    uniforms.uMorph.value = current.morph;
    uniforms.uOverlayAmt.value = current.overlay * THREE.MathUtils.smoothstep(current.morph, 0.6, 1);
    const partsAlpha = THREE.MathUtils.smoothstep(current.morph, 0.75, 1);
    parts.materials.forEach((m) => { m.opacity = partsAlpha; });
    parts.meshes.forEach((m) => { m.visible = partsAlpha > 0.01; });

    bottle.position.x = current.x;
    bottle.rotation.y = current.yaw + settled * Math.sin(now / 1400) * IDLE_SWAY;
    bottle.position.y = settled * Math.sin(now / 1900) * 0.012 - current.morph * 0.06;
    camera.position.set(0, current.morph * 0.04, current.dist);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }

  resize();
  return { setState, setLabel, resize, render, renderer };
}
