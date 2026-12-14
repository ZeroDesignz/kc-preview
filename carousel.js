/* Kink Collective - "By taking part, you can start…" lens carousel
   A 3D optical lens card carousel (after "3D Optical Lens Card Carousel" by Sumit on CodePen),
   rebuilt without React, using the page's own four cards, words and colours.
   The plain list in the HTML stays as the readable version; this draws the cards on top of it. */
(function () {
"use strict";
const THREE = window.THREE;   // loaded just before this file by vendor/three.global.min.js
if (!THREE) return;

/* =====================================================================
   EDIT THE CAROUSEL HERE
   ---------------------------------------------------------------------
   WORDS AND ICONS: these come from the list in index.html, in the
   "By taking part, you can start…" section. Change a card's <h3> text or
   its icon there and the carousel picks it up. Add or remove a <li> to
   change how many cards there are (add a colour set below for each one).
   ===================================================================== */
const SETTINGS = {
  autoplay: true,              // true = the cards turn by themselves; false = only when someone drags or clicks
  restartAfter: 5.5,           // seconds the autoplay waits after someone touches the carousel
  topLine: [""],   // small text, top-left of every card
  // bottomLine: "Conscious Conversations",            // small text, bottom-left of every card
  showCount: true,             // the big number (01, 02…) in the top-left corner of each card
  glassOpacity: 0.38,          // how solid the frosted glass is: 0.2 = very clear, 0.6 = milky
  glassTint: 0.35,             // how much of each card's colour tints the glass: 0 = plain white glass, 0.6 = strong colour
  iconStrength: 0.2,           // how see-through the big background icon is: 0 = invisible, 0.2 = soft, 0.4 = strong
  iconColour: "#B83A47",       // colour of the big background icon (leave as "" to use each card's text colour)
  titleSize: 1,                // size of the big card words: 1 = normal, 1.1 = 10% bigger, 0.9 = smaller
  cardWidth: 1,                // width of every card: 1 = normal, 1.2 = 20% wider, 0.9 = narrower (the height stays the same)
  cardHeight: 1.5,               // height of every card: 1 = normal, 1.15 = 15% taller, 0.9 = shorter (the width stays the same)
  sideCardSize: .6,          // how big the side cards are next to the front card (1 = same size)
  turnSpeed: 1,                // autoplay speed: 1 = normal, 1.5 = faster, 0.7 = slower
  topBottomGlow: false        // the soft coloured glows above and below the cards: true = show, false = hide
};

/* COLOURS, one set per card, in the same order as the list in index.html.
   Any colour can be a hex code ("#F6C744"). Leave a glow as "" to switch it off.
   background      the card's main colour
   glowTop … glowTopRight   soft patches of colour blended into the card, named by where they sit
   text            colour of all the writing and the icon on the card
   edgeGlowA / B   the two colours of the halo around the card's bent edges when it is at the side
   lightInner / lightOuter / lightStrength   the soft glows above and below the carousel while this card is in front (strength 0 to 1) */
const CARD_COLOURS = [
  // 1: cream, like the page background
  { background: "#FFF1E2", glowTop: "#FFFFFF", glowCenter: "", glowBottomLeft: "#FEE8CC", glowBottomRight: "#FDE1D3", glowTopLeft: "", glowTopRight: "#F6C744",
    text: "#1A1030", edgeGlowA: "#F6C744", edgeGlowB: "#F4A88A", lightInner: "#F6C744", lightOuter: "#F4A88A", lightStrength: 0.5 },
  // 2: peach
  { background: "#FBD0BB", glowTop: "#FFE9DD", glowCenter: "", glowBottomLeft: "#F4A88A", glowBottomRight: "#FAC1A9", glowTopLeft: "", glowTopRight: "#FEE8CC",
    text: "#1A1030", edgeGlowA: "#F4A88A", edgeGlowB: "#E8906A", lightInner: "#FAC1A9", lightOuter: "#F4A88A", lightStrength: 0.55 },
  // 3: coral
  { background: "#F1A08A", glowTop: "#FAC1A9", glowCenter: "", glowBottomLeft: "#E8906A", glowBottomRight: "#D9707A", glowTopLeft: "", glowTopRight: "#F6C744",
    text: "#1A1030", edgeGlowA: "#E8906A", edgeGlowB: "#B83A47", lightInner: "#F4A88A", lightOuter: "#D9707A", lightStrength: 0.58 },
  // 4: the site's rose
  { background: "#B83A47", glowTop: "#C9465A", glowCenter: "", glowBottomLeft: "#7E2F45", glowBottomRight: "#E8906A", glowTopLeft: "", glowTopRight: "#D9707A",
    text: "#1A1030", edgeGlowA: "#B83A47", edgeGlowB: "#F6C744", lightInner: "#D9707A", lightOuter: "#B83A47", lightStrength: 0.62 }
];
/* The carousel's height is set at the top of styles.css (--carousel-height). */
/* ===================================================================== */

/* where each named glow sits on the card: x, y (0 to 1), size, strength */
const GLOW_SPOTS = { glowTop: [.54, .14, .8, .95], glowCenter: [.5, .55, .46, .55], glowBottomLeft: [.12, .86, .66, .88],
  glowBottomRight: [.88, .84, .5, .8], glowTopLeft: [.06, .08, .45, .8], glowTopRight: [.9, .1, .5, .8] };
const rgbOf = hex => { const h = hex.replace("#", ""), f = h.length === 3 ? h.split("").map(c => c + c).join("") : h;
  return [0, 2, 4].map(k => parseInt(f.slice(k, k + 2), 16)).join(","); };
function readCards() {
  const items = [...document.querySelectorAll(".start .in ul li")];
  return items.map((li, i) => {
    const c = CARD_COLOURS[i % CARD_COLOURS.length], h3 = li.querySelector("h3"), path = li.querySelector("svg path");
    return { title: h3 ? h3.textContent.trim() : "", icon: path ? path.getAttribute("d") : "",
      base: c.background, ink: rgbOf(c.text),
      blobs: Object.keys(GLOW_SPOTS).filter(k => c[k]).map(k => [...GLOW_SPOTS[k].slice(0, 3), rgbOf(c[k]), GLOW_SPOTS[k][3]]),
      ringCore: c.lightInner, ringOuter: c.lightOuter, ringOpacity: c.lightStrength, haloA: c.edgeGlowA, haloB: c.edgeGlowB };
  });
}

/* ---------- Card faces, drawn on a canvas ---------- */
const TEX_W = Math.round(768 * Math.max(.6, SETTINGS.cardWidth || 1)), TEX_H = Math.round(924 * Math.max(.6, SETTINGS.cardHeight || 1));
const SERIF = 'Newsreader, Georgia, serif', SANS = '"Hanken Grotesk", system-ui, sans-serif';
function blob(ctx, x, y, r, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.5, `rgba(${rgb},${a * .5})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, TEX_W, TEX_H);
}
function wrap(ctx, text, maxW) {
  const words = text.split(" "), lines = []; let line = "";
  for (const w of words) { const t = line ? line + " " + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line); return lines;
}
function drawCard(canvas, card, i, n) {
  // Layout: the icon very large in the background, the number top-left and the card's words bottom-left on top of it.
  const ctx = canvas.getContext("2d"), w = TEX_W, h = TEX_H, pad = w * .09;
  ctx.clearRect(0, 0, w, h);
  // frosted glass: a see-through white pane, lightly tinted with the card's colour, brighter at the top
  ctx.fillStyle = `rgba(255,255,255,${SETTINGS.glassOpacity})`; ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = SETTINGS.glassTint; ctx.fillStyle = card.base; ctx.fillRect(0, 0, w, h);
  for (const [x, y, r, rgb, a] of card.blobs) blob(ctx, w * x, h * y, w * r, rgb, a * .7);
  ctx.globalAlpha = 1;
  const sheen = ctx.createLinearGradient(0, 0, w * .35, h * .55); sheen.addColorStop(0, "rgba(255,255,255,.55)"); sheen.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen; ctx.fillRect(0, 0, w, h);
  const ink = a => `rgba(${card.ink},${a})`;
  ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
  // the card's icon, very large, behind everything else (the back layer)
  if (card.icon) { const big = Math.min(w, h) * 1.05, s = big / 24; ctx.save(); ctx.translate(w * .58, h * .46); ctx.scale(s, s); ctx.translate(-12, -12);
    ctx.globalAlpha = SETTINGS.iconStrength; ctx.strokeStyle = SETTINGS.iconColour || ink(1); ctx.lineWidth = 1.15; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.stroke(new Path2D(card.icon)); ctx.restore(); }
  // number (front layer, drawn on top of the icon)
  if (SETTINGS.showCount) { const ns = w * .17; ctx.fillStyle = ink(.92); ctx.font = `300 ${Math.round(ns)}px ${SERIF}`;
    ctx.fillText(String(i + 1).padStart(2, "0"), pad - ns * .04, pad + ns * .74); }
  // small lines (optional)
  const small = `400 ${Math.round(w * .034)}px ${SANS}`, bottom = h - pad;
  let base = bottom;
  if (SETTINGS.bottomLine) { ctx.font = small; ctx.fillStyle = ink(.82); ctx.fillText(SETTINGS.bottomLine, pad, bottom); base = bottom - w * .085; }
  // the card's words
  let size = w * .135 * (SETTINGS.titleSize || 1), lines;
  do { ctx.font = `400 ${Math.round(size)}px ${SERIF}`; lines = wrap(ctx, card.title, w - pad * 2); size *= .95; } while (lines.length > 4 && size > w * .06);
  size /= .95; const lh = size * 1.06;
  ctx.fillStyle = ink(.97);
  lines.forEach((l, k) => ctx.fillText(l, pad, base - (lines.length - 1 - k) * lh));
  const top = (SETTINGS.topLine || []).filter(Boolean);
  if (top.length) { ctx.font = small; ctx.fillStyle = ink(.82);
    const ty = base - (lines.length - 1) * lh - size - w * .03; top.forEach((t, k) => ctx.fillText(t, pad, ty - (top.length - 1 - k) * w * .046)); }
}

/* ---------- Shaders (the lens warp, the halo, and the glows at the top and bottom) ---------- */
const CARD_VS = `uniform float uWarpStart;uniform float uWarpEnd;varying vec2 vUv;varying float vWarp;varying float vWorldX;
void main(){vUv=uv;vec4 wp=modelMatrix*vec4(position,1.0);float ed=max(0.0,abs(wp.x)-uWarpStart);
float t=clamp(ed/max(0.001,uWarpEnd-uWarpStart),0.0,1.0);vWarp=t;vWorldX=wp.x;
float bell=-0.055*sin(t*3.14159265*0.85)+0.74*pow(t,2.2);wp.y*=(1.0+bell);wp.z+=0.36*pow(t,1.9);
gl_Position=projectionMatrix*viewMatrix*wp;}`;
const CARD_FS = `uniform sampler2D uMap;uniform float uAspect;uniform float uPadUvX;uniform float uPadUvY;uniform float uOpacity;uniform float uTime;
uniform vec3 uHaloColorA;uniform vec3 uHaloColorB;varying vec2 vUv;varying float vWarp;varying float vWorldX;
float sdRB(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.0)+length(max(q,0.0))-r;}
void main(){vec2 cu=vec2((vUv.x-uPadUvX)/(1.0-2.0*uPadUvX),(vUv.y-uPadUvY)/(1.0-2.0*uPadUvY));
vec2 p=(cu-0.5)*vec2(uAspect,1.0);float d=sdRB(p,vec2(0.5*uAspect,0.5),0.044);float aa=0.0045;
float mask=1.0-smoothstep(-aa,aa,d);float ws=smoothstep(0.04,0.96,vWarp);float dy=cu.y-0.5;
float band=exp(-pow(dy*5.6,2.0));float side=sign(vWorldX);float face=gl_FrontFacing?1.0:-1.0;float od=side*face;
vec2 su=cu;su.x-=od*ws*band*0.085;su.y+=dy*ws*band*0.22;vec3 color=vec3(0.0);
if(ws>0.01){float ms=ws*(0.014+0.032*band);float ca=ws*(0.003+0.006*band);vec3 acc=vec3(0.0);float tw=0.0;
for(int i=-6;i<=6;i++){float fi=float(i)/6.0;float wg=exp(-2.4*fi*fi);vec2 off=vec2(fi*ms*od,fi*ms*0.05*dy);
acc.r+=texture2D(uMap,clamp(su+off+vec2(ca*od,0.0),0.002,0.998)).r*wg;acc.g+=texture2D(uMap,clamp(su+off,0.002,0.998)).g*wg;
acc.b+=texture2D(uMap,clamp(su+off-vec2(ca*od,0.0),0.002,0.998)).b*wg;tw+=wg;}
color=acc/tw;float rib=exp(-pow((dy+0.01*sin(uTime*1.2))*10.5,2.0));vec3 sc=mix(color*1.28+0.16,vec3(0.96,0.98,1.0),0.48);
color=mix(color,sc,rib*ws*0.16);float sh=smoothstep(0.28,0.5,abs(dy));vec3 ip=mix(uHaloColorA,uHaloColorB,smoothstep(0.2,0.85,vWarp));
color=mix(color,ip,sh*pow(ws,1.3)*0.12);}else{color=texture2D(uMap,clamp(su,0.001,0.999)).rgb;}float ta=texture2D(uMap,clamp(su,0.001,0.999)).a;
if(gl_FrontFacing&&ws<0.05){color+=vec3(smoothstep(0.85,0.0,length(cu-vec2(0.25,0.85)))*0.04);}
float oe=smoothstep(0.12,0.78,vWarp);float tb=smoothstep(0.18,0.5,abs(dy));
float hf=exp(-max(d,0.0)*16.5)*oe*(0.25+0.75*tb);float hr=exp(-abs(d)*34.0)*oe*tb;
vec3 hc=mix(uHaloColorA,uHaloColorB,clamp(smoothstep(0.0,0.08,max(d,0.0))*0.65+0.35*vWarp,0.0,1.0));
float ha=clamp(hf*0.34+hr*0.28,0.0,0.6);float qe=min(min(vUv.x,1.0-vUv.x),min(vUv.y,1.0-vUv.y));ha*=smoothstep(0.0,0.09,qe);vec3 fc=mix(hc,color,mask);fc+=hc*hr*0.12*mask;float rim=exp(-abs(d)*260.0)*mask;fc=mix(fc,vec3(1.0),rim*0.75);
float fa=max(mask*max(ta,rim*0.9),ha)*uOpacity;if(fa<0.004)discard;gl_FragColor=vec4(fc*fa,fa);}`;
const RING_VS = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`;
const RING_FS = `uniform vec3 uCoreColor;uniform vec3 uOuterColor;uniform float uIntensity;uniform float uTime;varying vec2 vUv;
void main(){vec2 p=(vUv-0.5)*2.0;float r=length(p);if(r>=1.0)discard;float core=exp(-r*r*6.5);float mist=exp(-r*r*2.4)*0.55;
float rip=exp(-pow((r-0.52)*3.8,2.0))*0.28;float br=0.94+0.06*sin(uTime*1.5-r*3.0);float den=(core*0.92+mist+rip)*br;
float fe=smoothstep(1.0,0.18,r);vec3 col=mix(uCoreColor,uOuterColor,smoothstep(0.08,0.72,r));col=mix(col,vec3(1.0),core*0.22);
float a=clamp(den*fe*uIntensity,0.0,0.92);if(a<0.002)discard;gl_FragColor=vec4(col*a,a);}`;

/* ---------- Small helpers: a cubic-bezier tween in place of the original's motion library ---------- */
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = t => ((ax * t + bx) * t + cx) * t, Y = t => ((ay * t + by) * t + cy) * t, dX = t => (3 * ax * t + 2 * bx) * t + cx;
  return x => { let t = x; for (let i = 0; i < 8; i++) { const e = X(t) - x, d = dX(t); if (Math.abs(e) < 1e-5 || Math.abs(d) < 1e-6) break; t -= e / d; } return Y(Math.min(1, Math.max(0, t))); };
}
function tween(from, to, dur, ease, onUpdate, onDone) {
  const f = bezier(...ease), t0 = performance.now(); let raf = 0, stopped = false;
  const step = now => { if (stopped) return; const k = Math.min(1, (now - t0) / (dur * 1000)); onUpdate(from + (to - from) * f(k)); if (k < 1) raf = requestAnimationFrame(step); else onDone && onDone(); };
  raf = requestAnimationFrame(step); return { stop() { stopped = true; cancelAnimationFrame(raf); } };
}

/* ---------- The carousel ---------- */
function mount(container) {
  const cards = readCards(), count = cards.length, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, auto = SETTINGS.autoplay && !calm;
  if (!count) return false;
  const CARD_W = 1.88 * Math.max(.6, SETTINGS.cardWidth || 1), CARD_H = 2.26 * Math.max(.6, SETTINGS.cardHeight || 1), ASPECT = CARD_W / CARD_H, PAD_X = .19, PAD_Y = .21;
  const PUX = PAD_X / (1 + 2 * PAD_X), PUY = PAD_Y / (1 + 2 * PAD_Y);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 4 / 3, .1, 50); camera.position.set(0, 0, 5.88);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setClearColor(0x000000, 0);
  renderer.domElement.className = "lens-canvas"; container.appendChild(renderer.domElement);

  const ringGeo = new THREE.PlaneGeometry(3.2, .46);
  const ringMat = () => new THREE.ShaderMaterial({ vertexShader: RING_VS, fragmentShader: RING_FS, transparent: true, depthWrite: false, premultipliedAlpha: true,
    uniforms: { uCoreColor: { value: new THREE.Color(cards[0].ringCore) }, uOuterColor: { value: new THREE.Color(cards[0].ringOuter) }, uIntensity: { value: cards[0].ringOpacity }, uTime: { value: 0 } } });
  const topMat = ringMat(), botMat = ringMat(), topRing = new THREE.Mesh(ringGeo, topMat), botRing = new THREE.Mesh(ringGeo, botMat);
  topRing.position.set(0, 2.02, -.5); botRing.position.set(0, -2.02, -.5); topRing.renderOrder = botRing.renderOrder = 1; if (SETTINGS.topBottomGlow) scene.add(topRing, botRing);

  const cardGeo = new THREE.PlaneGeometry(CARD_W * (1 + PAD_X * 2), CARD_H * (1 + PAD_Y * 2), 64, 64);
  const entries = cards.map((card, index) => {
    const canvas = document.createElement("canvas"); canvas.width = TEX_W; canvas.height = TEX_H; drawCard(canvas, card, index, count);
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); texture.minFilter = THREE.LinearMipmapLinearFilter;
    const material = new THREE.ShaderMaterial({ vertexShader: CARD_VS, fragmentShader: CARD_FS, transparent: true, depthWrite: false, premultipliedAlpha: true, side: THREE.DoubleSide,
      uniforms: { uMap: { value: texture }, uAspect: { value: ASPECT }, uPadUvX: { value: PUX }, uPadUvY: { value: PUY }, uWarpStart: { value: 1.46 }, uWarpEnd: { value: 3.12 },
        uOpacity: { value: 1 }, uTime: { value: 0 }, uHaloColorA: { value: new THREE.Color(card.haloA) }, uHaloColorB: { value: new THREE.Color(card.haloB) } } });
    const mesh = new THREE.Mesh(cardGeo, material); mesh.userData = { index }; scene.add(mesh);
    return { card, canvas, texture, material, mesh };
  });
  const redraw = () => entries.forEach((e, i) => { drawCard(e.canvas, e.card, i, count); e.texture.needsUpdate = true; });
  if (document.fonts) Promise.all([document.fonts.load(`400 60px ${SERIF}`), document.fonts.load(`400 28px ${SANS}`)]).then(redraw, () => {});

  let spacingX = 2.38;
  const resize = () => {
    const width = container.clientWidth || innerWidth, height = container.clientHeight || 560, aspect = width / Math.max(1, height);
    renderer.setSize(width, height, false); camera.aspect = aspect;
    const fit = Math.max(1, CARD_H / 2.26 * .8), camZ = (aspect < 1.15 ? 5.88 / Math.max(.58, aspect / 1.15) : 5.88) * fit; camera.position.z = camZ; camera.updateProjectionMatrix();
    const vh = 2 * camZ * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), halfW = vh * aspect / 2;
    spacingX = THREE.MathUtils.clamp(halfW * .84, 2.02, 2.86);
    const ws = Math.max(1.22, spacingX - .88), we = Math.max(ws + 1.25, halfW + .42);
    entries.forEach(({ material }) => { material.uniforms.uWarpStart.value = ws; material.uniforms.uWarpEnd.value = we; });
    const rd = camZ - topRing.position.z, rvh = 2 * rd * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), rvw = rvh * aspect;
    const ry = rvh * .505, sx = THREE.MathUtils.clamp(rvw * .28, .9, 1.85), sy = THREE.MathUtils.clamp(rvh * .16, .7, 1.25);
    topRing.position.y = ry; botRing.position.y = -ry; topRing.scale.set(sx, sy, 1); botRing.scale.set(sx, sy, 1);
  };
  resize(); new ResizeObserver(resize).observe(container);

  /* weighted friction physics and the autoplay choreography */
  const FRICTION = 4.8, SPRING_K = 28, SPRING_D = 2 * Math.sqrt(SPRING_K);
  const st = { scroll: 0, dragTarget: 0, prev: 0, vel: 0, smoothVel: 0, physics: false, last: 0, dragging: false, startX: 0, startScroll: 0,
    lastX: 0, lastT: 0, dragVel: 0, moved: false, hx: 0, hy: 0, shx: 0, shy: 0, paused: !auto };
  let motion = null, resumeTimer = null, choreoTimer = null, step = 0;
  const STEPS = [{ hold: 3200, delta: 1, dur: .95, ease: [.24, .92, .26, 1] }, { hold: 380, delta: 1, dur: 1, ease: [.24, .92, .26, 1] },
    { hold: 2150, delta: 2, dur: 1.62, ease: [.38, 0, .14, 1] }, { hold: 1850, delta: 2, dur: 1.64, ease: [.38, 0, .14, 1] }, { hold: 1650, delta: 2, dur: 1.88, ease: [.34, .02, .16, 1] }];
  const stopMotion = () => { if (motion) { motion.stop(); motion = null; } if (choreoTimer) { clearTimeout(choreoTimer); choreoTimer = null; } };
  const glideTo = (target, dur = .9, ease = [.22, .95, .24, 1], done) => { stopMotion(); st.physics = false;
    motion = tween(st.scroll, target, dur, ease, v => { st.scroll = v; }, () => { motion = null; done && done(); }); };
  const choreo = () => { if (st.paused) return; const s = STEPS[step++ % STEPS.length];
    const sp = Math.max(.2, SETTINGS.turnSpeed);
    choreoTimer = setTimeout(() => { if (!st.paused) glideTo(Math.round(st.scroll) + s.delta, s.dur / sp, s.ease, choreo); }, s.hold / sp); };
  const pauseAuto = () => { st.paused = true; stopMotion(); if (resumeTimer) clearTimeout(resumeTimer);
    if (auto) resumeTimer = setTimeout(() => { if (held) return; st.paused = false; st.physics = false; choreo(); }, SETTINGS.restartAfter * 1000); };

  /* pointer, wheel and keyboard */
  const ray = new THREE.Raycaster(), pv = new THREE.Vector2();
  const ndc = (x, y) => { const r = renderer.domElement.getBoundingClientRect(); return { x: (x - r.left) / r.width * 2 - 1, y: -((y - r.top) / r.height) * 2 + 1 }; };
  const phase = (i, s) => { let p = (i - s) % count; if (p > count / 2) p -= count; if (p < -count / 2) p += count; return p; };
  const hit = (x, y) => { const n = ndc(x, y); pv.set(n.x, n.y); ray.setFromCamera(pv, camera);
    const hs = ray.intersectObjects(entries.map(e => e.mesh), false); if (!hs.length) return null;
    hs.sort((a, b) => b.object.renderOrder - a.object.renderOrder); const u = hs[0].uv;
    const ux = (u.x - PUX) / (1 - 2 * PUX), uy = (u.y - PUY) / (1 - 2 * PUY); return ux < 0 || ux > 1 || uy < 0 || uy > 1 ? null : { index: hs[0].object.userData.index }; };
  const dom = renderer.domElement;
  dom.addEventListener("pointerdown", e => { if (e.button !== undefined && e.button !== 0) return; pauseAuto();
    Object.assign(st, { dragging: true, physics: false, moved: false, startX: e.clientX, lastX: e.clientX, lastT: performance.now(), startScroll: st.scroll, dragTarget: st.scroll, dragVel: 0 });
    container.style.cursor = "grabbing"; });
  addEventListener("pointermove", e => {
    const r = dom.getBoundingClientRect(); if (e.clientY >= r.top && e.clientY <= r.bottom) { const n = ndc(e.clientX, e.clientY); st.hx = n.x; st.hy = n.y; }
    if (!st.dragging) return; const now = performance.now(), dt = Math.max(4, now - st.lastT), dx = e.clientX - st.lastX, total = e.clientX - st.startX;
    if (Math.abs(total) > 5) st.moved = true; const sens = 1.95 / Math.max(340, container.clientWidth || 800);
    st.dragTarget = st.startScroll - total * sens; st.dragVel = st.dragVel * .45 + (-dx * sens / (dt * .001)) * .55; st.lastX = e.clientX; st.lastT = now; });
  const up = e => { if (!st.dragging) return; st.dragging = false; container.style.cursor = "";
    if (!st.moved) { const h = hit(e.clientX, e.clientY); if (h) { const p = phase(h.index, st.scroll); if (Math.abs(p) > .35) { glideTo(Math.round(st.scroll + p), .92, [.22, .94, .24, 1]); return; } } }
    st.vel = THREE.MathUtils.clamp(performance.now() - st.lastT > 90 ? 0 : st.dragVel, -11, 11); st.physics = true; };
  addEventListener("pointerup", up); addEventListener("pointercancel", up);
  dom.addEventListener("wheel", e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 2) return; // sideways swipes only, so the page still scrolls
    e.preventDefault(); pauseAuto(); st.vel = THREE.MathUtils.clamp(st.vel + THREE.MathUtils.clamp(e.deltaX * .018, -3.6, 3.6), -9.5, 9.5); st.physics = true; }, { passive: false });
  container.addEventListener("keydown", e => { if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; e.preventDefault(); pauseAuto();
    glideTo(Math.round(st.scroll) + (e.key === "ArrowRight" ? 1 : -1), .88, [.22, .94, .24, 1]); });

  /* render loop, paused while the section is off screen */
  const live = container.querySelector(".lens-live");
  /* controls under the cards: previous, one dot per card, next, pause */
  const chev = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const bar = document.createElement("div"); bar.className = "lens-controls";
  bar.innerHTML = `<button type="button" class="lens-btn" data-go="-1" aria-label="Previous card">${chev("M15 5l-7 7 7 7")}</button>`
    + `<div class="lens-dots">${cards.map((c, k) => `<button type="button" class="lens-dot" data-to="${k}" aria-label="Card ${k + 1}: ${c.title}"><span></span></button>`).join("")}</div>`
    + `<button type="button" class="lens-btn" data-go="1" aria-label="Next card">${chev("M9 5l7 7-7 7")}</button>`
    + (auto ? `<button type="button" class="lens-btn lens-pause" aria-pressed="false" aria-label="Pause the cards">${chev("M9 6v12M15 6v12")}</button>` : "");
  container.appendChild(bar);
  const dots = [...bar.querySelectorAll(".lens-dot")], pauseBtn = bar.querySelector(".lens-pause");
  let held = false; // the visitor pressed pause
  const pause = () => { if (held) { st.paused = true; stopMotion(); if (resumeTimer) clearTimeout(resumeTimer); } else pauseAuto(); };
  bar.addEventListener("pointerdown", e => e.stopPropagation());
  bar.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b === pauseBtn) { held = !held; b.setAttribute("aria-pressed", held); b.setAttribute("aria-label", held ? "Play the cards" : "Pause the cards");
      b.innerHTML = held ? chev("M8 5l11 7-11 7z") : chev("M9 6v12M15 6v12");
      if (held) { st.paused = true; stopMotion(); if (resumeTimer) clearTimeout(resumeTimer); } else { st.paused = false; choreo(); } return; }
    pause();
    if (b.dataset.go) glideTo(Math.round(st.scroll) + +b.dataset.go, .88, [.22, .94, .24, 1]);
    else if (b.dataset.to) { const p = phase(+b.dataset.to, st.scroll); glideTo(Math.round(st.scroll + p), .92, [.22, .94, .24, 1]); }
  });
  const markDot = k => dots.forEach((d, j) => d.setAttribute("aria-current", j === k ? "true" : "false"));
  markDot(0);
  const tc = new THREE.Color(), to = new THREE.Color(), cc = new THREE.Color(cards[0].ringCore), co = new THREE.Color(cards[0].ringOuter);
  let cop = cards[0].ringOpacity, raf = 0, visible = true, t0 = performance.now(), prevT = t0;
  const frame = now => {
    const dt = Math.min(.05, Math.max(.001, (now - prevT) * .001)); prevT = now; const el = (now - t0) * .001;
    if (st.dragging) st.scroll += (st.dragTarget - st.scroll) * (1 - Math.exp(-18 * dt));
    else if (st.physics) {
      st.vel *= Math.exp(-FRICTION * dt); const snap = Math.round(st.scroll + st.vel / FRICTION), sp = Math.abs(st.vel);
      if (sp < 2.2) { const mb = 1 - THREE.MathUtils.smoothstep(sp, .25, 2.2); st.vel += ((snap - st.scroll) * SPRING_K - st.vel * SPRING_D) * mb * dt; }
      st.scroll += st.vel * dt; if (Math.abs(snap - st.scroll) < .0007 && Math.abs(st.vel) < .005) { st.scroll = snap; st.vel = 0; st.physics = false; }
    }
    st.smoothVel += ((st.scroll - st.prev) / dt - st.smoothVel) * (1 - Math.exp(-12 * dt)); st.prev = st.scroll;
    const hf = 1 - Math.exp(-6 * dt); st.shx += (st.hx - st.shx) * hf; st.shy += (st.hy - st.shy) * hf;
    const active = (Math.round(st.scroll) % count + count) % count;
    if (active !== st.last) { st.last = active; markDot(active); if (live) live.textContent = `${active + 1} of ${count}: ${cards[active].title}`; }
    const fl = Math.floor(st.scroll), fr = st.scroll - fl, A = cards[(fl % count + count) % count], B = cards[((fl + 1) % count + count) % count];
    tc.set(A.ringCore).lerp(new THREE.Color(B.ringCore), fr); to.set(A.ringOuter).lerp(new THREE.Color(B.ringOuter), fr);
    const lerp = 1 - Math.exp(-8 * dt); cc.lerp(tc, lerp); co.lerp(to, lerp); cop += (THREE.MathUtils.lerp(A.ringOpacity, B.ringOpacity, fr) - cop) * lerp;
    const ri = cop * THREE.MathUtils.clamp(1 - Math.abs(st.smoothVel) * .42, .04, 1);
    [topMat, botMat].forEach(m => { m.uniforms.uCoreColor.value.copy(cc); m.uniforms.uOuterColor.value.copy(co); m.uniforms.uIntensity.value = ri; m.uniforms.uTime.value = el; });
    const cv = THREE.MathUtils.clamp(st.smoothVel, -4.5, 4.5), idle = calm ? 0 : 1;
    entries.forEach(({ mesh, material }, i) => {
      const p = phase(i, st.scroll), ap = Math.abs(p), cf = Math.max(0, 1 - ap * 2.2);
      mesh.position.x = p * spacingX; mesh.position.y = 0;
      mesh.position.z = -.34 * Math.min(1, ap * ap) - Math.min(.18, Math.abs(cv) * .032);
      mesh.rotation.y = -THREE.MathUtils.clamp(p, -1.2, 1.2) * .38; // side cards face in, readable
      mesh.rotation.x = 0; mesh.rotation.z = 0;
      const sc = THREE.MathUtils.lerp(1, SETTINGS.sideCardSize, THREE.MathUtils.smoothstep(ap, .15, .95)); mesh.scale.set(sc, sc, 1);
      const op = 1 - THREE.MathUtils.smoothstep(ap, 1.24, 1.56); material.uniforms.uOpacity.value = op; material.uniforms.uTime.value = el;
      mesh.visible = op > .005; mesh.renderOrder = Math.round((2.5 - ap) * 100);
    });
    renderer.render(scene, camera); raf = visible ? requestAnimationFrame(frame) : 0;
  };
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; if (visible && !raf) { prevT = performance.now(); raf = requestAnimationFrame(frame); } }, { rootMargin: "100px" }).observe(container);
  raf = requestAnimationFrame(frame);
  if (auto) choreo();
  return true;
}

/* Start it up; if WebGL is missing the plain list simply stays */
(function () {
  const section = document.querySelector(".start"), box = section && section.querySelector(".lens");
  if (!box) return;
  try { const t = document.createElement("canvas"); if (!(t.getContext("webgl2") || t.getContext("webgl"))) return; if (mount(box)) section.classList.add("lens-on"); }
  catch (e) { console.warn("lens carousel off:", e); }
})();
})();
