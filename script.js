// Change the words here! Add multiple items for multiple lines.
const MESSAGE = ["I love you"];

const $ = (selector) => document.querySelector(selector);
const rand = (min, max) => min + Math.random() * (max - min);
const pick = (items) => items[Math.floor(Math.random() * items.length)];

// Timing choreography (seconds after .go starts)
const SWARM_START_DELAY = 1.15;
const MESSAGE_START_DELAY = 4.65; // Words appear right as the butterfly swarm finishes crossing
const LINE_STEP = 1.7;

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const ROSE_PALETTES = [
  { outer: "#4b091d", mid: "#741231", inner: "#9e2348", core: "#cf5d7a", highlight: "#ebb8be" },
  { outer: "#590c24", mid: "#85183a", inner: "#b22d54", core: "#d86b86", highlight: "#f2cbd0" },
  { outer: "#44081a", mid: "#6b102b", inner: "#961e42", core: "#c24969", highlight: "#e7b1b8" },
  { outer: "#6e1b35", mid: "#9e3755", inner: "#c6637c", core: "#e29aa8", highlight: "#f7dedc" },
  { outer: "#b57c7f", mid: "#d7aca7", inner: "#ecd0c8", core: "#f9ece6", highlight: "#ffffff" },
];

const BUTTERFLY_PALETTES = [
  {
    base: "#650d28",
    inner: "#a32248",
    edge: "#22050f",
    vein: "#2c0612",
    spot: "#f7e1d3",
    shimmer: "#d65a7b",
  },
  {
    base: "#7a1434",
    inner: "#c44b69",
    edge: "#270611",
    vein: "#330715",
    spot: "#ebd0b3",
    shimmer: "#e7999c",
  },
  {
    base: "#46081c",
    inner: "#86183b",
    edge: "#18030a",
    vein: "#23040e",
    spot: "#f2d6cb",
    shimmer: "#be3c62",
  },
  {
    base: "#8a2242",
    inner: "#e6bfb5",
    edge: "#3a0818",
    vein: "#4a0c20",
    spot: "#fff4ec",
    shimmer: "#f7e3db",
  },
  {
    base: "#942143",
    inner: "#d1687e",
    edge: "#2d0713",
    vein: "#3c0a1a",
    spot: "#fae6da",
    shimmer: "#f0b4b6",
  },
];

const PETAL_COLORS = ["#6d102c", "#8f1b3e", "#b23458", "#d47589", "#ecd0c6"];

let openTimer = null;

function renderMessage() {
  const msgEl = $("#msg");
  msgEl.innerHTML = "";

  MESSAGE.forEach((line, index) => {
    const div = document.createElement("div");
    div.className = "msg-line";
    div.style.setProperty("--line-delay", `${(MESSAGE_START_DELAY + index * LINE_STEP).toFixed(2)}s`);
    div.textContent = line;
    msgEl.appendChild(div);
  });

  const againDelay = MESSAGE_START_DELAY + MESSAGE.length * LINE_STEP + 0.9;
  $("#again").style.setProperty("--again-delay", `${againDelay.toFixed(2)}s`);
}

/* ==================== Filter-Free SVG Starry Night & Green Meadow ==================== */

function buildSceneDefs() {
  return `
    <defs>
      <radialGradient id="moon-core" cx="42%" cy="38%" r="58%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="55%" stop-color="#f1f5ff"/>
        <stop offset="85%" stop-color="#d4dff5"/>
        <stop offset="100%" stop-color="#b5c6e6"/>
      </radialGradient>

      <radialGradient id="moon-halo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#dce8ff" stop-opacity="0.46"/>
        <stop offset="32%" stop-color="#9cb9eb" stop-opacity="0.22"/>
        <stop offset="62%" stop-color="#4e70ad" stop-opacity="0.08"/>
        <stop offset="100%" stop-color="#0b1530" stop-opacity="0"/>
      </radialGradient>

      <!-- Soft radial-feathered clouds (zero SVG blur filter cost!) -->
      <radialGradient id="cloud-rad-a" cx="50%" cy="55%" r="50%">
        <stop offset="0%" stop-color="#6b88bd" stop-opacity="0.24"/>
        <stop offset="48%" stop-color="#3a568a" stop-opacity="0.14"/>
        <stop offset="78%" stop-color="#1e3159" stop-opacity="0.05"/>
        <stop offset="100%" stop-color="#132245" stop-opacity="0"/>
      </radialGradient>

      <radialGradient id="cloud-rad-b" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#9cb6e0" stop-opacity="0.2"/>
        <stop offset="52%" stop-color="#4e6ba0" stop-opacity="0.1"/>
        <stop offset="100%" stop-color="#132245" stop-opacity="0"/>
      </radialGradient>

      <linearGradient id="hill-far-grad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#2f5f3e"/>
        <stop offset="48%" stop-color="#20452c"/>
        <stop offset="100%" stop-color="#132c1b"/>
      </linearGradient>

      <linearGradient id="hill-mid-grad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#255032"/>
        <stop offset="50%" stop-color="#193923"/>
        <stop offset="100%" stop-color="#0f2416"/>
      </linearGradient>

      <linearGradient id="hill-near-grad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#1d4429"/>
        <stop offset="55%" stop-color="#132f1c"/>
        <stop offset="100%" stop-color="#0a1c10"/>
      </linearGradient>

      <linearGradient id="horizon-mist" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#8fb0de" stop-opacity="0"/>
        <stop offset="50%" stop-color="#6e92c4" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#1a3d27" stop-opacity="0"/>
      </linearGradient>

      <linearGradient id="leaf-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#4e8f57"/>
        <stop offset="60%" stop-color="#2e6437"/>
        <stop offset="100%" stop-color="#1a3f21"/>
      </linearGradient>
    </defs>`;
}

function buildNightStars(W, H) {
  const count = Math.min(95, Math.max(50, Math.round(W / 14)));
  const tints = ["#ffffff", "#eef4ff", "#d8e6ff", "#fff5e6"];

  let staticStars = "";
  const twinkleBuckets = ["", "", ""];

  for (let i = 0; i < count; i++) {
    const x = rand(W * 0.01, W * 0.99).toFixed(1);
    const y = rand(H * 0.01, H * 0.64).toFixed(1);
    const tint = pick(tints);
    const isBright = i % 10 === 0;

    if (isBright) {
      const r = rand(1.5, 2.3);
      const star = `
        <g transform="translate(${x} ${y})">
          <circle r="${(r * 2.5).toFixed(1)}" fill="${tint}" opacity="0.16"/>
          <path d="M0 ${(-r * 3).toFixed(1)} Q0 0 ${(r * 3).toFixed(1)} 0 Q0 0 0 ${(r * 3).toFixed(1)} Q0 0 ${(-r * 3).toFixed(1)} 0 Q0 0 0 ${(-r * 3).toFixed(1)} Z" fill="${tint}" opacity="0.65"/>
          <circle r="${r.toFixed(1)}" fill="#ffffff"/>
        </g>`;
      twinkleBuckets[i % 3] += star;
    } else if (i % 4 === 0) {
      const r = rand(0.9, 1.5).toFixed(1);
      twinkleBuckets[i % 3] += `<circle cx="${x}" cy="${y}" r="${r}" fill="${tint}"/>`;
    } else {
      const r = rand(0.55, 1.25).toFixed(1);
      const op = rand(0.32, 0.78).toFixed(2);
      staticStars += `<circle cx="${x}" cy="${y}" r="${r}" fill="${tint}" opacity="${op}"/>`;
    }
  }

  return `
    <g>${staticStars}</g>
    <g class="star-twinkle-a">${twinkleBuckets[0]}</g>
    <g class="star-twinkle-b">${twinkleBuckets[1]}</g>
    <g class="star-twinkle-c">${twinkleBuckets[2]}</g>`;
}

function buildAtmosphericClouds(W, H) {
  const bands = [
    { x: W * 0.22, y: H * 0.2, rx: W * 0.32, ry: 48, grad: "cloud-rad-a" },
    { x: W * 0.56, y: H * 0.14, rx: W * 0.36, ry: 44, grad: "cloud-rad-b" },
    { x: W * 0.8, y: H * 0.28, rx: W * 0.28, ry: 42, grad: "cloud-rad-a" },
    { x: W * 0.38, y: H * 0.34, rx: W * 0.34, ry: 40, grad: "cloud-rad-b" },
  ];

  return bands
    .map(
      (c) => `
      <g transform="translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})">
        <ellipse cx="0" cy="0" rx="${c.rx.toFixed(1)}" ry="${c.ry.toFixed(1)}" fill="url(#${c.grad})"/>
        <ellipse cx="${(-c.rx * 0.28).toFixed(1)}" cy="${(-c.ry * 0.25).toFixed(1)}" rx="${(c.rx * 0.62).toFixed(1)}" ry="${(c.ry * 0.75).toFixed(1)}" fill="url(#${c.grad})"/>
        <ellipse cx="${(c.rx * 0.3).toFixed(1)}" cy="${(c.ry * 0.15).toFixed(1)}" rx="${(c.rx * 0.55).toFixed(1)}" ry="${(c.ry * 0.68).toFixed(1)}" fill="url(#${c.grad})"/>
      </g>`
    )
    .join("");
}

function buildMoon(W, H) {
  const x = W * 0.78;
  const y = H * 0.18;
  const r = Math.min(46, Math.max(30, W * 0.042));

  return `
    <g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
      <g id="moon-group">
        <circle r="${(r * 4.2).toFixed(1)}" fill="url(#moon-halo)"/>
        <circle r="${(r * 2.1).toFixed(1)}" fill="url(#moon-halo)"/>
        <circle r="${r.toFixed(1)}" fill="url(#moon-core)"/>
        <g opacity="0.16" fill="#7c91b8">
          <ellipse cx="${(-r * 0.24).toFixed(1)}" cy="${(-r * 0.14).toFixed(1)}" rx="${(r * 0.28).toFixed(1)}" ry="${(r * 0.2).toFixed(1)}" transform="rotate(-18)"/>
          <ellipse cx="${(r * 0.22).toFixed(1)}" cy="${(r * 0.18).toFixed(1)}" rx="${(r * 0.24).toFixed(1)}" ry="${(r * 0.16).toFixed(1)}" transform="rotate(24)"/>
          <circle cx="${(r * 0.1).toFixed(1)}" cy="${(-r * 0.34).toFixed(1)}" r="${(r * 0.12).toFixed(1)}"/>
          <circle cx="${(-r * 0.36).toFixed(1)}" cy="${(r * 0.28).toFixed(1)}" r="${(r * 0.14).toFixed(1)}"/>
        </g>
      </g>
    </g>`;
}

function buildHills(W, H) {
  return `
    <path d="M0 ${(H * 0.71).toFixed(1)} C${(W * 0.22).toFixed(1)} ${(H * 0.64).toFixed(1)} ${(W * 0.46).toFixed(1)} ${(H * 0.73).toFixed(1)} ${(W * 0.72).toFixed(1)} ${(H * 0.68).toFixed(1)} C${(W * 0.86).toFixed(1)} ${(H * 0.65).toFixed(1)} ${(W * 0.94).toFixed(1)} ${(H * 0.68).toFixed(1)} ${W} ${(H * 0.69).toFixed(1)} V${H} H0 Z" fill="url(#hill-far-grad)"/>
    <rect x="0" y="${(H * 0.61).toFixed(1)}" width="${W}" height="${(H * 0.19).toFixed(1)}" fill="url(#horizon-mist)"/>
    <path d="M0 ${(H * 0.78).toFixed(1)} C${(W * 0.3).toFixed(1)} ${(H * 0.72).toFixed(1)} ${(W * 0.62).toFixed(1)} ${(H * 0.81).toFixed(1)} ${W} ${(H * 0.75).toFixed(1)} V${H} H0 Z" fill="url(#hill-mid-grad)"/>
    <path d="M0 ${(H * 0.85).toFixed(1)} C${(W * 0.36).toFixed(1)} ${(H * 0.79).toFixed(1)} ${(W * 0.72).toFixed(1)} ${(H * 0.87).toFixed(1)} ${W} ${(H * 0.83).toFixed(1)} V${H} H0 Z" fill="url(#hill-near-grad)"/>`;
}

function buildRoseHead(scale, p) {
  const s = scale;
  let outer = "";
  let mid = "";
  let inner = "";

  for (let i = 0; i < 5; i++) {
    const a = i * 72 + rand(-5, 5);
    outer += `<path d="M0 0 C${(-10 * s).toFixed(1)} ${(-4 * s).toFixed(1)} ${(-13 * s).toFixed(1)} ${(-16 * s).toFixed(1)} 0 ${(-18.5 * s).toFixed(1)} C${(13 * s).toFixed(1)} ${(-16 * s).toFixed(1)} ${(10 * s).toFixed(1)} ${(-4 * s).toFixed(1)} 0 0 Z" fill="${p.outer}" transform="rotate(${a.toFixed(1)})"/>`;
  }
  for (let i = 0; i < 5; i++) {
    const a = i * 72 + 36 + rand(-4, 4);
    mid += `<path d="M0 0 C${(-8.2 * s).toFixed(1)} ${(-3 * s).toFixed(1)} ${(-10.5 * s).toFixed(1)} ${(-12.5 * s).toFixed(1)} 0 ${(-14.2 * s).toFixed(1)} C${(10.5 * s).toFixed(1)} ${(-12.5 * s).toFixed(1)} ${(8.2 * s).toFixed(1)} ${(-3 * s).toFixed(1)} 0 0 Z" fill="${p.mid}" transform="rotate(${a.toFixed(1)})"/>`;
  }
  for (let i = 0; i < 4; i++) {
    const a = i * 90 + 18;
    inner += `<path d="M0 0 C${(-5.8 * s).toFixed(1)} ${(-2 * s).toFixed(1)} ${(-7.2 * s).toFixed(1)} ${(-8.8 * s).toFixed(1)} 0 ${(-9.8 * s).toFixed(1)} C${(7.2 * s).toFixed(1)} ${(-8.8 * s).toFixed(1)} ${(5.8 * s).toFixed(1)} ${(-2 * s).toFixed(1)} 0 0 Z" fill="${p.inner}" transform="rotate(${a})"/>`;
  }

  return `${outer}${mid}${inner}<circle r="${(4.4 * s).toFixed(1)}" fill="${p.core}"/><path d="M${(-2.2 * s).toFixed(1)} ${(-1.2 * s).toFixed(1)} C${(-1 * s).toFixed(1)} ${(-3.4 * s).toFixed(1)} ${(2.6 * s).toFixed(1)} ${(-2.6 * s).toFixed(1)} ${(2.2 * s).toFixed(1)} ${(0.8 * s).toFixed(1)}" fill="none" stroke="${p.highlight}" stroke-width="${(0.95 * s).toFixed(1)}" stroke-linecap="round" opacity="0.72"/>`;
}

function buildPeonyHead(scale, p) {
  const s = scale;
  let petals = "";
  for (let i = 0; i < 8; i++) {
    const a = i * 45;
    petals += `<path d="M0 0 C${(-5.5 * s).toFixed(1)} ${(-5 * s).toFixed(1)} ${(-6.8 * s).toFixed(1)} ${(-14.5 * s).toFixed(1)} 0 ${(-17 * s).toFixed(1)} C${(6.8 * s).toFixed(1)} ${(-14.5 * s).toFixed(1)} ${(5.5 * s).toFixed(1)} ${(-5 * s).toFixed(1)} 0 0 Z" fill="${i % 2 === 0 ? p.mid : p.outer}" transform="rotate(${a})"/>`;
  }
  for (let i = 0; i < 5; i++) {
    const a = i * 72 + 18;
    petals += `<path d="M0 0 C${(-4.2 * s).toFixed(1)} ${(-3.5 * s).toFixed(1)} ${(-5 * s).toFixed(1)} ${(-10.5 * s).toFixed(1)} 0 ${(-12 * s).toFixed(1)} C${(5 * s).toFixed(1)} ${(-10.5 * s).toFixed(1)} ${(4.2 * s).toFixed(1)} ${(-3.5 * s).toFixed(1)} 0 0 Z" fill="${p.inner}" transform="rotate(${a})"/>`;
  }
  return `${petals}<circle r="${(3.4 * s).toFixed(1)}" fill="#3d0b1a"/><circle r="${(1.8 * s).toFixed(1)}" fill="#e9c48c"/>`;
}

function buildBotanicalTulip(scale, p) {
  const s = scale;
  return `
    <path d="M0 ${(-2 * s).toFixed(1)} C${(-8 * s).toFixed(1)} ${(-6 * s).toFixed(1)} ${(-9 * s).toFixed(1)} ${(-18 * s).toFixed(1)} 0 ${(-23 * s).toFixed(1)} C${(9 * s).toFixed(1)} ${(-18 * s).toFixed(1)} ${(8 * s).toFixed(1)} ${(-6 * s).toFixed(1)} 0 ${(-2 * s).toFixed(1)} Z" fill="${p.outer}"/>
    <path d="M0 0 C${(-10 * s).toFixed(1)} ${(-3 * s).toFixed(1)} ${(-12.5 * s).toFixed(1)} ${(-15 * s).toFixed(1)} ${(-4.5 * s).toFixed(1)} ${(-21.5 * s).toFixed(1)} C${(-1.5 * s).toFixed(1)} ${(-16 * s).toFixed(1)} ${(-1 * s).toFixed(1)} ${(-6 * s).toFixed(1)} 0 0 Z" fill="${p.mid}"/>
    <path d="M0 0 C${(10 * s).toFixed(1)} ${(-3 * s).toFixed(1)} ${(12.5 * s).toFixed(1)} ${(-15 * s).toFixed(1)} ${(4.5 * s).toFixed(1)} ${(-21.5 * s).toFixed(1)} C${(1.5 * s).toFixed(1)} ${(-16 * s).toFixed(1)} ${(1 * s).toFixed(1)} ${(-6 * s).toFixed(1)} 0 0 Z" fill="${p.mid}"/>
    <path d="M0 0 C${(-6.5 * s).toFixed(1)} ${(-4 * s).toFixed(1)} ${(-7.5 * s).toFixed(1)} ${(-16 * s).toFixed(1)} 0 ${(-22.5 * s).toFixed(1)} C${(7.5 * s).toFixed(1)} ${(-16 * s).toFixed(1)} ${(6.5 * s).toFixed(1)} ${(-4 * s).toFixed(1)} 0 0 Z" fill="${p.inner}"/>`;
}

function buildLeafPath(k, dir) {
  const s = k;
  const d = dir;
  return `<path d="M0 0 C${(d * 6 * s).toFixed(1)} ${(-6 * s).toFixed(1)} ${(d * 14 * s).toFixed(1)} ${(-4 * s).toFixed(1)} ${(d * 18 * s).toFixed(1)} ${(1 * s).toFixed(1)} C${(d * 12 * s).toFixed(1)} ${(5 * s).toFixed(1)} ${(d * 5 * s).toFixed(1)} ${(4 * s).toFixed(1)} 0 0 Z" fill="url(#leaf-grad)"/>`;
}

function buildFlowers(W, H) {
  const count = Math.min(40, Math.max(22, Math.round(W / 28)));
  const flowers = Array.from({ length: count }, (_, i) => ({
    x: ((i + 0.5) / count) * (W - 32) + 16 + rand(-18, 18),
    y: rand(H * 0.74, H + 10),
  })).sort((a, b) => a.y - b.y);

  return flowers
    .map(({ x, y }, index) => {
      const depth = (y - H * 0.74) / (H * 0.26);
      const k = 0.56 + depth * 0.72;
      const height = rand(56, 134) * k;
      const bend = rand(-20, 20);
      const delay = rand(0.25, 1.85);
      const palette = pick(ROSE_PALETTES);

      const typeRoll = index % 5;
      const head =
        typeRoll === 0 || typeRoll === 2
          ? buildRoseHead(k, palette)
          : typeRoll === 1 || typeRoll === 4
            ? buildPeonyHead(k * 0.94, palette)
            : buildBotanicalTulip(k * 0.96, palette);

      const leafDir = index % 2 === 0 ? 1 : -1;
      const stemColor = depth > 0.55 ? "#265731" : "#356f40";

      return `
        <g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
          <g class="flower-stem-group" style="--d:${delay.toFixed(2)}s">
            <path d="M0 0 Q${(-bend * 0.6).toFixed(1)} ${(-height * 0.52).toFixed(1)} ${bend.toFixed(1)} ${(-height).toFixed(1)}"
              fill="none" stroke="${stemColor}" stroke-width="${(2.4 * k).toFixed(1)}" stroke-linecap="round"/>
            <g transform="translate(${(bend * 0.1).toFixed(1)} ${(-height * 0.38).toFixed(1)}) rotate(${leafDir * -20})">${buildLeafPath(k, leafDir)}</g>
            <g transform="translate(${(bend * 0.36).toFixed(1)} ${(-height * 0.62).toFixed(1)}) rotate(${-leafDir * -18})">${buildLeafPath(k * 0.82, -leafDir)}</g>
          </g>
          <g transform="translate(${bend.toFixed(1)} ${(-height).toFixed(1)}) rotate(${(bend * 0.45).toFixed(1)})">
            <g class="bloom" style="--d:${(delay + 0.55).toFixed(2)}s">${head}</g>
          </g>
        </g>`;
    })
    .join("");
}

// Batched into 4 single SVG path bands (4 DOM nodes instead of 280!) for silky 60fps
function buildGrass(W, H) {
  const bands = [
    { color: "#173921", delay: 0.05, d: "" },
    { color: "#1e4b2b", delay: 0.25, d: "" },
    { color: "#276037", delay: 0.45, d: "" },
    { color: "#327443", delay: 0.65, d: "" },
  ];

  const step = Math.max(5, Math.round(W / 240));
  const baseY = (H + 8).toFixed(1);
  let i = 0;

  for (let x = -4; x < W + 6; x += step, i++) {
    const h = rand(28, 86);
    const lean = rand(-18, 18);
    const w = rand(1.6, 3.1);
    const tipX = (x + lean).toFixed(1);
    const tipY = (H + 8 - h).toFixed(1);
    const ctrlX1 = (x + lean * 0.3 - w * 0.5).toFixed(1);
    const ctrlY1 = (H + 8 - h * 0.58).toFixed(1);
    const ctrlX2 = (x + lean * 0.3 + w * 0.7).toFixed(1);
    const ctrlY2 = (H + 8 - h * 0.52).toFixed(1);

    bands[i % bands.length].d += `M${(x - w).toFixed(1)} ${baseY} Q${ctrlX1} ${ctrlY1} ${tipX} ${tipY} Q${ctrlX2} ${ctrlY2} ${(x + w).toFixed(1)} ${baseY} Z `;
  }

  return bands
    .map((b) => `<path class="grass-band" style="--d:${b.delay}s" d="${b.d}" fill="${b.color}"/>`)
    .join("");
}

function buildScene() {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const svg = $("#scene");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

  svg.innerHTML = [
    buildSceneDefs(),
    buildNightStars(W, H),
    buildAtmosphericClouds(W, H),
    buildMoon(W, H),
    buildHills(W, H),
    buildFlowers(W, H),
    buildGrass(W, H),
  ].join("");
}

/* ==================== 60fps Pre-Rendered Canvas Butterfly & Petal Engine ==================== */

const SPRITE_SCALE = 2;
const WING_W = 42;
const WING_H = 56;
const WING_PIVOT_X = 38;
const WING_PIVOT_Y = 25;

const BODY_W = 28;
const BODY_H = 50;
const BODY_PIVOT_X = 14;
const BODY_PIVOT_Y = 25;

let butterflySprites = [];
let petalSprites = [];
let bokehSprite = null;

function createOffscreen(w, h) {
  const c = document.createElement("canvas");
  c.width = w * SPRITE_SCALE;
  c.height = h * SPRITE_SCALE;
  const ctx = c.getContext("2d");
  ctx.scale(SPRITE_SCALE, SPRITE_SCALE);
  return { canvas: c, ctx };
}

function buildSprites() {
  // Pre-render each lifelike burgundy butterfly species (left wing + slender body)
  butterflySprites = BUTTERFLY_PALETTES.map((p) => {
    const { canvas: wingCanvas, ctx: wctx } = createOffscreen(WING_W, WING_H);
    wctx.save();
    wctx.translate(WING_PIVOT_X, WING_PIVOT_Y);

    // Forewing radial gradient
    const gFore = wctx.createRadialGradient(-4, 0, 2, -16, -8, 28);
    gFore.addColorStop(0, p.inner);
    gFore.addColorStop(0.58, p.base);
    gFore.addColorStop(1, p.edge);

    // Forewing path
    wctx.beginPath();
    wctx.moveTo(-1.2, -2.5);
    wctx.bezierCurveTo(-8, -13, -19, -24, -29, -20.5);
    wctx.bezierCurveTo(-34, -18.5, -32.5, -9.5, -28.5, -3.5);
    wctx.bezierCurveTo(-25.5, 0.8, -20, 3.2, -13, 3.2);
    wctx.bezierCurveTo(-7.5, 3.2, -3.2, 1.8, -1.2, 0.2);
    wctx.closePath();
    wctx.fillStyle = gFore;
    wctx.fill();
    wctx.strokeStyle = p.edge;
    wctx.lineWidth = 1.3;
    wctx.lineJoin = "round";
    wctx.stroke();

    // Inner iridescent shimmer patch
    wctx.save();
    wctx.globalAlpha = 0.34;
    wctx.beginPath();
    wctx.moveTo(-2.8, -1.8);
    wctx.bezierCurveTo(-8.5, -10.2, -17.5, -18.2, -25, -16.2);
    wctx.bezierCurveTo(-27.5, -15.2, -26.5, -9, -23.5, -4.2);
    wctx.bezierCurveTo(-20.8, -0.4, -15.5, 1.4, -9.5, 1.2);
    wctx.bezierCurveTo(-5.8, 1, -3.8, 0, -2.8, -1.8);
    wctx.closePath();
    wctx.fillStyle = p.shimmer;
    wctx.fill();
    wctx.restore();

    // Forewing veins
    wctx.save();
    wctx.globalAlpha = 0.56;
    wctx.strokeStyle = p.vein;
    wctx.lineWidth = 0.65;
    wctx.lineCap = "round";
    wctx.beginPath();
    wctx.moveTo(-2, -1.5); wctx.quadraticCurveTo(-14, -11, -27, -17.5);
    wctx.moveTo(-2, -0.8); wctx.quadraticCurveTo(-15, -7, -28.5, -9.5);
    wctx.moveTo(-2, 0); wctx.quadraticCurveTo(-13, -1.5, -24.5, -2);
    wctx.moveTo(-2, 0.6); wctx.quadraticCurveTo(-10, 1.8, -18, 2);
    wctx.stroke();
    wctx.restore();

    // Marginal ivory spots
    const spots = [
      [-27.2, -16.8, 1.25, 0.88],
      [-28.6, -12.5, 1.05, 0.82],
      [-27.2, -8.2, 0.9, 0.75],
      [-23.5, -14.5, 0.85, 0.62],
    ];
    for (const [sx, sy, sr, sa] of spots) {
      wctx.save();
      wctx.globalAlpha = sa;
      wctx.fillStyle = p.spot;
      wctx.beginPath();
      wctx.arc(sx, sy, sr, 0, Math.PI * 2);
      wctx.fill();
      wctx.restore();
    }

    // Scalloped swallowtail hindwing
    const gHind = wctx.createRadialGradient(-4, 6, 2, -12, 14, 24);
    gHind.addColorStop(0, p.inner);
    gHind.addColorStop(0.62, p.base);
    gHind.addColorStop(1, p.edge);

    wctx.beginPath();
    wctx.moveTo(-1.2, 1.2);
    wctx.bezierCurveTo(-7.5, 2, -16, 3.5, -21.5, 8.5);
    wctx.bezierCurveTo(-24.8, 11.6, -23.5, 17.5, -19.2, 19.6);
    wctx.bezierCurveTo(-17.2, 20.6, -16.4, 23.6, -17.5, 26.8);
    wctx.bezierCurveTo(-15.1, 25.4, -13.2, 22.8, -12.4, 20.5);
    wctx.bezierCurveTo(-9.2, 20.8, -5.4, 18.8, -3.2, 14.5);
    wctx.bezierCurveTo(-1.8, 11.5, -1.1, 6.5, -1.2, 1.2);
    wctx.closePath();
    wctx.fillStyle = gHind;
    wctx.fill();
    wctx.strokeStyle = p.edge;
    wctx.lineWidth = 1.2;
    wctx.stroke();

    // Hindwing veins & lunules
    wctx.save();
    wctx.globalAlpha = 0.52;
    wctx.strokeStyle = p.vein;
    wctx.lineWidth = 0.6;
    wctx.beginPath();
    wctx.moveTo(-1.8, 3); wctx.quadraticCurveTo(-10, 6.5, -19.5, 12);
    wctx.moveTo(-1.6, 4.5); wctx.quadraticCurveTo(-8.5, 11.5, -15.5, 18.8);
    wctx.moveTo(-1.5, 6); wctx.quadraticCurveTo(-5.5, 13, -9.5, 18.2);
    wctx.stroke();
    wctx.restore();

    wctx.fillStyle = p.spot;
    wctx.globalAlpha = 0.76;
    wctx.beginPath(); wctx.arc(-18.8, 14.8, 1.15, 0, Math.PI * 2); wctx.fill();
    wctx.beginPath(); wctx.arc(-14.2, 17.8, 0.95, 0, Math.PI * 2); wctx.fill();
    wctx.restore();

    // Body + antennae sprite
    const { canvas: bodyCanvas, ctx: bctx } = createOffscreen(BODY_W, BODY_H);
    bctx.save();
    bctx.translate(BODY_PIVOT_X, BODY_PIVOT_Y);

    bctx.fillStyle = "#1c060e";
    bctx.beginPath();
    bctx.ellipse(0, -2.5, 1.75, 4.4, 0, 0, Math.PI * 2);
    bctx.fill();

    bctx.beginPath();
    bctx.moveTo(-1.2, 1.2);
    bctx.bezierCurveTo(-1.4, 6, -0.8, 11.5, 0, 13.8);
    bctx.bezierCurveTo(0.8, 11.5, 1.4, 6, 1.2, 1.2);
    bctx.closePath();
    bctx.fillStyle = "#17040b";
    bctx.fill();

    bctx.beginPath();
    bctx.ellipse(0, -7.4, 1.45, 1.35, 0, 0, Math.PI * 2);
    bctx.fillStyle = "#220711";
    bctx.fill();

    bctx.strokeStyle = "#240812";
    bctx.lineWidth = 0.85;
    bctx.lineCap = "round";
    bctx.beginPath();
    bctx.moveTo(-0.7, -8.2); bctx.quadraticCurveTo(-4.2, -15.5, -8.5, -17.5);
    bctx.moveTo(0.7, -8.2); bctx.quadraticCurveTo(4.2, -15.5, 8.5, -17.5);
    bctx.stroke();

    bctx.fillStyle = "#2a0a16";
    bctx.beginPath(); bctx.arc(-8.7, -17.6, 0.95, 0, Math.PI * 2); bctx.fill();
    bctx.beginPath(); bctx.arc(8.7, -17.6, 0.95, 0, Math.PI * 2); bctx.fill();
    bctx.restore();

    return { wing: wingCanvas, body: bodyCanvas };
  });

  // Pre-render rose petal sprites
  petalSprites = PETAL_COLORS.map((color) => {
    const { canvas, ctx } = createOffscreen(20, 24);
    ctx.translate(10, 12);
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.bezierCurveTo(6, -8, 9, -1, 5, 6);
    ctx.bezierCurveTo(2.5, 9.5, -2, 10.5, -4.5, 7);
    ctx.bezierCurveTo(-8.5, 1.5, -6, -8, 0, -10);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.88;
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 228, 222, 0.24)";
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-1, -7);
    ctx.quadraticCurveTo(2.5, -1, 1, 6);
    ctx.stroke();
    return canvas;
  });

  // Pre-render soft bokeh glow sprite
  const { canvas: bCanvas, ctx: bctx } = createOffscreen(32, 32);
  const g = bctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, "rgba(255, 242, 232, 0.95)");
  g.addColorStop(0.38, "rgba(232, 184, 178, 0.42)");
  g.addColorStop(1, "rgba(180, 70, 100, 0)");
  bctx.fillStyle = g;
  bctx.fillRect(0, 0, 32, 32);
  bokehSprite = bCanvas;
}

function drawButterfly(ctx, sprite, x, y, scale, angleRad, flapFactor, alpha) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(angleRad);
  ctx.scale(scale, scale);

  const f = Math.max(0.16, Math.min(1, flapFactor));

  // Left wing
  ctx.save();
  ctx.scale(f, 1);
  ctx.drawImage(sprite.wing, -WING_PIVOT_X, -WING_PIVOT_Y, WING_W, WING_H);
  ctx.restore();

  // Right wing (mirrored)
  ctx.save();
  ctx.scale(-f, 1);
  ctx.drawImage(sprite.wing, -WING_PIVOT_X, -WING_PIVOT_Y, WING_W, WING_H);
  ctx.restore();

  // Body & antennae
  ctx.drawImage(sprite.body, -BODY_PIVOT_X, -BODY_PIVOT_Y, BODY_W, BODY_H);
  ctx.restore();
}

/* ==================== Canvas Simulation State ==================== */

const fx = {
  canvas: null,
  ctx: null,
  W: 0,
  H: 0,
  dpr: 1,
  sequenceActive: false,
  sequenceTime: 0,
  shimmerFired: false,
  swarm: [],
  ambient: [],
  motes: [],
  burstPetals: [],
  burstButterflies: [],
  lastFrameTime: 0,
};

function resizeCanvas() {
  fx.W = window.innerWidth;
  fx.H = window.innerHeight;
  fx.dpr = Math.min(window.devicePixelRatio || 1, 2);
  fx.canvas.width = Math.round(fx.W * fx.dpr);
  fx.canvas.height = Math.round(fx.H * fx.dpr);
  fx.ctx.setTransform(fx.dpr, 0, 0, fx.dpr, 0, 0);
}

function initMotes() {
  fx.motes = [];
  const count = Math.min(34, Math.max(18, Math.round(fx.W / 44)));
  for (let i = 0; i < count; i++) {
    const isPetal = i % 3 === 0;
    fx.motes.push({
      isPetal,
      sprite: isPetal ? pick(petalSprites) : bokehSprite,
      x: rand(0, fx.W),
      y: rand(0, fx.H),
      size: isPetal ? rand(11, 18) : rand(8, 22),
      vy: isPetal ? rand(24, 48) : rand(14, 30),
      vx: rand(-10, 18),
      swayAmp: rand(14, 34),
      swaySpeed: rand(0.8, 1.8),
      phase: rand(0, Math.PI * 2),
      rot: rand(0, Math.PI * 2),
      rotSpeed: rand(-1.4, 1.4),
      alpha: isPetal ? rand(0.45, 0.82) : rand(0.22, 0.55),
    });
  }
}

function createSwarmList() {
  const W = fx.W;
  const H = fx.H;
  const count = Math.min(48, Math.max(32, Math.round(W / 26)));
  const list = [];

  for (let i = 0; i < count; i++) {
    const progress = i / (count - 1);
    const depthRoll = Math.random();
    const isFar = depthRoll < 0.28;
    const isNear = depthRoll > 0.78;

    const scale = isNear ? rand(1.05, 1.48) : isFar ? rand(0.44, 0.66) : rand(0.7, 1.0);
    const alpha = isFar ? rand(0.68, 0.84) : rand(0.9, 1.0);

    const goingRight = i % 9 !== 0;
    const bandY = H * rand(0.18, 0.52);

    const y0 = Math.max(H * 0.06, Math.min(H * 0.76, bandY + rand(-H * 0.14, H * 0.16)));
    const y1 = Math.max(H * 0.08, Math.min(H * 0.7, y0 + rand(-H * 0.14, H * 0.1)));
    const y2 = Math.max(H * 0.06, Math.min(H * 0.68, y1 + rand(-H * 0.12, H * 0.12)));
    const y3 = Math.max(H * 0.05, Math.min(H * 0.66, y2 + rand(-H * 0.12, H * 0.1)));

    const pad = 75 * scale + 35;
    const x0 = goingRight ? -pad - rand(0, 120) : W + pad + rand(0, 100);
    const x1 = goingRight ? W * rand(0.25, 0.38) : W * rand(0.62, 0.75);
    const x2 = goingRight ? W * rand(0.62, 0.76) : W * rand(0.24, 0.38);
    const x3 = goingRight ? W + pad + rand(20, 140) : -pad - rand(20, 140);

    list.push({
      sprite: pick(butterflySprites),
      scale,
      alpha,
      delay: Math.max(0.95, SWARM_START_DELAY + progress * 1.55 + rand(-0.12, 0.18)),
      dur: isNear ? rand(2.05, 2.65) : isFar ? rand(2.75, 3.4) : rand(2.3, 2.95),
      x0, y0, x1, y1, x2, y2, x3, y3,
      flapSpeed: rand(12, 18),
      flapPhase: rand(0, Math.PI * 2),
      bobAmp: rand(5, 13),
      bobSpeed: rand(4.5, 7.5),
      bobPhase: rand(0, Math.PI * 2),
    });
  }

  // Draw distant butterflies first, close foreground butterflies last
  list.sort((a, b) => a.scale - b.scale);
  return list;
}

function createAmbientList() {
  const W = fx.W;
  const H = fx.H;
  const count = Math.min(18, Math.max(12, Math.round(W / 78)));
  const list = [];

  for (let i = 0; i < count; i++) {
    const inUpper = i % 3 === 0;
    const x = inUpper
      ? (i % 2 === 0 ? rand(W * 0.06, W * 0.28) : rand(W * 0.72, W * 0.94))
      : rand(W * 0.08, W * 0.92);
    const y = inUpper ? rand(H * 0.14, H * 0.45) : rand(H * 0.52, H * 0.85);
    const angle = rand(0, Math.PI * 2);
    const speed = rand(22, 46);

    list.push({
      sprite: pick(butterflySprites),
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      targetX: rand(W * 0.08, W * 0.92),
      targetY: rand(H * 0.16, H * 0.86),
      retargetTimer: rand(1.5, 4.5),
      scale: rand(0.52, 0.94),
      appearAt: 4.35 + rand(0, 2.1),
      flapSpeed: rand(9.5, 14.5),
      flapPhase: rand(0, Math.PI * 2),
      maxSpeed: rand(26, 52),
    });
  }

  list.sort((a, b) => a.scale - b.scale);
  return list;
}

function spawnCanvasBurst(x, y, count = 10, includeButterflies = false) {
  for (let i = 0; i < count; i++) {
    const isPetal = i % 2 === 0;
    const angle = rand(-Math.PI, 0) + rand(-0.45, 0.45);
    const speed = rand(55, 145);
    fx.burstPetals.push({
      isPetal,
      sprite: isPetal ? pick(petalSprites) : bokehSprite,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - rand(20, 50),
      size: isPetal ? rand(12, 19) : rand(8, 16),
      rot: rand(0, Math.PI * 2),
      rotSpeed: rand(-3.5, 3.5),
      age: 0,
      life: rand(1.2, 2.1),
    });
  }

  if (includeButterflies) {
    for (let i = 0; i < 3; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      fx.burstButterflies.push({
        sprite: pick(butterflySprites),
        x,
        y,
        vx: dir * rand(55, 115),
        vy: -rand(55, 115),
        scale: rand(0.55, 0.82),
        flapSpeed: rand(14, 19),
        flapPhase: rand(0, Math.PI * 2),
        age: 0,
        life: rand(2.2, 3.1),
      });
    }
  }
}

function startCanvasSequence() {
  fx.sequenceActive = true;
  fx.sequenceTime = 0;
  fx.shimmerFired = false;
  fx.swarm = createSwarmList();
  fx.ambient = createAmbientList();
}

function evalCubicBezier(p0, p1, p2, p3, u) {
  const m = 1 - u;
  return m * m * m * p0 + 3 * m * m * u * p1 + 3 * m * u * u * p2 + u * u * u * p3;
}

function evalCubicBezierDeriv(p0, p1, p2, p3, u) {
  const m = 1 - u;
  return 3 * m * m * (p1 - p0) + 6 * m * u * (p2 - p1) + 3 * u * u * (p3 - p2);
}

function tick(now) {
  const dt = fx.lastFrameTime ? Math.min(0.05, (now - fx.lastFrameTime) / 1000) : 0.016;
  fx.lastFrameTime = now;

  const ctx = fx.ctx;
  const W = fx.W;
  const H = fx.H;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, fx.canvas.width, fx.canvas.height);
  ctx.restore();

  if (fx.sequenceActive) {
    fx.sequenceTime += dt;

    // Gentle shimmer burst after "I love you" finishes writing
    const shimmerAt = MESSAGE_START_DELAY + MESSAGE.length * LINE_STEP + 0.35;
    if (!fx.shimmerFired && fx.sequenceTime >= shimmerAt) {
      fx.shimmerFired = true;
      spawnCanvasBurst(W * 0.34, H * 0.34, 7, false);
      spawnCanvasBurst(W * 0.66, H * 0.34, 7, false);
    }
  }

  // 1. Drifting bokeh motes (always) + tumbling burgundy petals (after opening)
  const showPetals = fx.sequenceActive;
  for (let i = 0; i < fx.motes.length; i++) {
    const m = fx.motes[i];
    if (m.isPetal && !showPetals) continue;

    if (!REDUCED_MOTION) {
      m.y += m.vy * dt;
      m.x += m.vx * dt;
      m.phase += m.swaySpeed * dt;
      m.rot += m.rotSpeed * dt;
    }

    if (m.y > H + 30) {
      m.y = -24;
      m.x = rand(0, W);
    }
    if (m.x < -30) m.x = W + 24;
    if (m.x > W + 30) m.x = -24;

    const drawX = m.x + Math.sin(m.phase) * m.swayAmp;
    ctx.save();
    ctx.globalAlpha = m.alpha;
    ctx.translate(drawX, m.y);
    if (m.isPetal) {
      ctx.rotate(m.rot);
      const tumble = 0.55 + 0.45 * Math.cos(m.phase * 1.4);
      ctx.scale(tumble, 1);
      ctx.drawImage(m.sprite, -m.size / 2, -m.size * 0.6, m.size, m.size * 1.2);
    } else {
      ctx.drawImage(m.sprite, -m.size / 2, -m.size / 2, m.size, m.size);
    }
    ctx.restore();
  }

  // 2. Lingering ambient garden butterflies (smooth organic steering physics)
  if (fx.sequenceActive) {
    for (let i = 0; i < fx.ambient.length; i++) {
      const b = fx.ambient[i];
      if (fx.sequenceTime < b.appearAt) continue;

      const fade = Math.min(1, (fx.sequenceTime - b.appearAt) / 1.1);
      if (!REDUCED_MOTION) {
        b.retargetTimer -= dt;
        const dx = b.targetX - b.x;
        const dy = b.targetY - b.y;
        if (b.retargetTimer <= 0 || dx * dx + dy * dy < 1600) {
          b.retargetTimer = rand(2.4, 5.2);
          // Keep most butterflies framing the meadow and sides of the message
          if (Math.random() < 0.68) {
            b.targetX = rand(W * 0.06, W * 0.94);
            b.targetY = rand(H * 0.5, H * 0.88);
          } else {
            b.targetX = Math.random() < 0.5 ? rand(W * 0.06, W * 0.3) : rand(W * 0.7, W * 0.94);
            b.targetY = rand(H * 0.14, H * 0.48);
          }
        }

        // Smooth acceleration toward target
        const dist = Math.hypot(dx, dy) || 1;
        const desiredVx = (dx / dist) * b.maxSpeed;
        const desiredVy = (dy / dist) * b.maxSpeed;
        b.vx += (desiredVx - b.vx) * Math.min(1, dt * 1.35);
        b.vy += (desiredVy - b.vy) * Math.min(1, dt * 1.35);

        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.flapPhase += b.flapSpeed * dt;
      }

      const angle = Math.atan2(b.vy, b.vx) + Math.PI / 2;
      const flap = 0.58 + 0.42 * Math.sin(b.flapPhase);
      drawButterfly(ctx, b.sprite, b.x, b.y, b.scale, angle, flap, fade * 0.94);
    }

    // 3. Dramatic Sweeping Butterfly Swarm crossing the screen before "I love you"
    for (let i = 0; i < fx.swarm.length; i++) {
      const s = fx.swarm[i];
      const elapsed = fx.sequenceTime - s.delay;
      if (elapsed < 0 || elapsed > s.dur) continue;

      const u = elapsed / s.dur;
      const x = evalCubicBezier(s.x0, s.x1, s.x2, s.x3, u);
      const baseY = evalCubicBezier(s.y0, s.y1, s.y2, s.y3, u);
      const bobY = Math.sin(elapsed * s.bobSpeed + s.bobPhase) * s.bobAmp;
      const y = baseY + bobY;

      const vx = evalCubicBezierDeriv(s.x0, s.x1, s.x2, s.x3, u);
      const vy = evalCubicBezierDeriv(s.y0, s.y1, s.y2, s.y3, u) + Math.cos(elapsed * s.bobSpeed + s.bobPhase) * s.bobAmp * s.bobSpeed * 0.35;
      const angle = Math.atan2(vy, vx) + Math.PI / 2;

      const edgeFade = Math.min(1, u / 0.08, (1 - u) / 0.08);
      const flap = 0.56 + 0.44 * Math.sin(elapsed * s.flapSpeed + s.flapPhase);
      drawButterfly(ctx, s.sprite, x, y, s.scale, angle, flap, s.alpha * edgeFade);
    }
  }

  // 4. Interactive click burst petals & sparks
  for (let i = fx.burstPetals.length - 1; i >= 0; i--) {
    const p = fx.burstPetals[i];
    p.age += dt;
    if (p.age >= p.life) {
      fx.burstPetals.splice(i, 1);
      continue;
    }
    const u = p.age / p.life;
    p.vx *= 1 - dt * 1.4;
    p.vy += 32 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.rotSpeed * dt;

    const alpha = u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85;
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha * 0.92);
    ctx.translate(p.x, p.y);
    if (p.isPetal) {
      ctx.rotate(p.rot);
      ctx.drawImage(p.sprite, -p.size / 2, -p.size * 0.6, p.size, p.size * 1.2);
    } else {
      ctx.drawImage(p.sprite, -p.size / 2, -p.size / 2, p.size, p.size);
    }
    ctx.restore();
  }

  // 5. Interactive click burst mini-butterflies
  for (let i = fx.burstButterflies.length - 1; i >= 0; i--) {
    const b = fx.burstButterflies[i];
    b.age += dt;
    if (b.age >= b.life) {
      fx.burstButterflies.splice(i, 1);
      continue;
    }
    const u = b.age / b.life;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vx += Math.sin(b.age * 5) * 40 * dt;
    b.vy -= 12 * dt;
    b.flapPhase += b.flapSpeed * dt;

    const alpha = u < 0.14 ? u / 0.14 : 1 - (u - 0.14) / 0.86;
    const angle = Math.atan2(b.vy, b.vx) + Math.PI / 2;
    const flap = 0.56 + 0.44 * Math.sin(b.flapPhase);
    drawButterfly(ctx, b.sprite, b.x, b.y, b.scale * (0.65 + 0.35 * Math.sin(u * Math.PI)), angle, flap, alpha * 0.95);
  }

  requestAnimationFrame(tick);
}

function startAnimation() {
  document.body.classList.remove("go");
  void document.body.offsetWidth;
  document.body.classList.add("go");
  startCanvasSequence();
}

function init() {
  fx.canvas = $("#fx-canvas");
  fx.ctx = fx.canvas.getContext("2d");

  renderMessage();
  buildSprites();
  resizeCanvas();
  initMotes();
  buildScene();

  requestAnimationFrame(tick);

  $("#env").addEventListener("click", (event) => {
    const cover = $("#cover");
    if (cover.classList.contains("open")) return;

    const rect = event.currentTarget.getBoundingClientRect();
    spawnCanvasBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.52, 14, true);

    cover.classList.add("open");
    clearTimeout(openTimer);
    openTimer = setTimeout(() => {
      document.body.classList.add("go");
      startCanvasSequence();
    }, 1250);
  });

  $("#again").addEventListener("click", (event) => {
    event.stopPropagation();
    startAnimation();
  });

  document.addEventListener("click", (event) => {
    if (!document.body.classList.contains("go")) return;
    if (event.target.closest("button")) return;
    spawnCanvasBurst(event.clientX, event.clientY, 7, true);
  });

  let lastWidth = window.innerWidth;
  let lastHeight = window.innerHeight;
  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (window.innerWidth !== lastWidth || window.innerHeight !== lastHeight) {
        lastWidth = window.innerWidth;
        lastHeight = window.innerHeight;
        resizeCanvas();
        initMotes();
        buildScene();
      }
    }, 150);
  });
}

init();
