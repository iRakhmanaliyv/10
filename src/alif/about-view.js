import * as THREE from 'three';
import gsap from 'gsap';
import { t as ct, st } from './senior-content.js';
import { createCrystalField } from './crystal-bg.ts';
import { getTheme, isDayMode, onThemeChange } from './theme.ts';
import { getMotionParallax } from './motion-sensor.ts';
import { EDU_ITEMS, isEduGameOpen, openEduGameLazy } from './edu-catalog.ts';
import { debounce, getInitialQualityTier, getTierDpr } from './perf.ts';

export function createAboutView({
  makeLoopDriver,
  PALETTE,
  reducedMotion,
  isTouchDevice,
  getCurrentRoute,
  setActiveViewDriver
}) {
  const section = document.getElementById('view-about');
  const host = document.getElementById('about-canvas');
  const scrollHint = document.getElementById('about-scroll-hint');
  const scrollArrow = document.getElementById('about-scroll-arrow');
  const touch = isTouchDevice();

  let qualityTier = getInitialQualityTier();
  const getDpr = () => getTierDpr(qualityTier);

  const renderer = new THREE.WebGLRenderer({
    antialias: qualityTier !== 'low',
    powerPreference: qualityTier === 'low' ? 'default' : 'high-performance'
  });
  renderer.setClearColor(isDayMode() ? 0xf8fafc : PALETTE.night, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setPixelRatio(getDpr());
  renderer.setSize(window.innerWidth, window.innerHeight);
  host.appendChild(renderer.domElement);

  let canvasRect = renderer.domElement.getBoundingClientRect();

  const gl = renderer.getContext();
  const canHalfFloat = renderer.capabilities.isWebGL2 && Boolean(gl.getExtension('EXT_color_buffer_float'));

  let bgTarget = null;
  function makeBgTarget() {
    const dpr = getDpr();
    const rw = qualityTier === 'low' ? 2 : Math.max(1, Math.floor(window.innerWidth * dpr));
    const rh = qualityTier === 'low' ? 2 : Math.max(1, Math.floor(window.innerHeight * dpr));
    if (bgTarget) bgTarget.dispose();
    bgTarget = new THREE.WebGLRenderTarget(rw, rh, {
      type: qualityTier === 'low' ? THREE.UnsignedByteType : (canHalfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType),
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter
    });
  }
  makeBgTarget();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(isDayMode() ? 0xf8fafc : PALETTE.night);

  const fov = 45;
  const camera = new THREE.PerspectiveCamera(fov, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 100);
  camera.position.set(0, 0, 13);

  const aboutCrystal = createCrystalField({
    renderer,
    scale: 1.5,
    shardCount: qualityTier === 'low' ? 10 : 14,
    spreadX: 17,
    spreadY: 9.5,
    spreadZ: 5,
    opacity: 0.9,
    includeFlanks: true,
    theme: getTheme()
  });
  aboutCrystal.setQuality(qualityTier);
  aboutCrystal.group.position.set(0, 0, -14);
  scene.add(aboutCrystal.group);

  // PMREM black room studio environment (clean up envScene meshes right after bake)
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0a0a0b);
  const envTemp = [];
  function addEnvPanel(w, h, pos, lookAt, intensity) {
    const geo = new THREE.PlaneGeometry(w, h);
    const col = new THREE.Color().setScalar(intensity);
    const mat = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(pos[0], pos[1], pos[2]);
    m.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    envScene.add(m);
    envTemp.push(geo, mat);
  }
  addEnvPanel(14, 5, [0, 6, 0], [0, 0, 0], 1.1);
  addEnvPanel(3.2, 10, [-6, 0, 0], [0, 0, 0], 1.0);
  addEnvPanel(2.4, 10, [6, 0, 0], [0, 0, 0], 0.85);
  addEnvPanel(12, 2.2, [0, -1.5, -6], [0, -1.5, 0], 0.6);
  addEnvPanel(5, 4, [3, 2.5, 6], [0, 0, 0], 0.8);
  addEnvPanel(14, 6, [0, -6, 0], [0, 0, 0], 0.22);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(envScene, 0.04);
  scene.environment = envRT.texture;
  pmrem.dispose();
  envTemp.forEach((d) => d.dispose());

  const botUniforms = {
    uReveal: { value: reducedMotion ? 1 : 0 },
    uMinY: { value: -1.4 },
    uMaxY: { value: 1.5 },
    uBand: { value: 0.97 },
    uTime: { value: 0 },
    uHoverPos: { value: new THREE.Vector3(0, 0, 0) },
    uHover: { value: 0 },
    uBotCenter: { value: new THREE.Vector3(0, 0, -1) },
    uBotScale: { value: 1 },
    uLiquidTint: { value: new THREE.Color(0x6d5ce7) },
    uMeniscusColor: { value: new THREE.Color(0x34d399) }
  };

  function enhanceBotMaterial(mat) {
    mat.customProgramCacheKey = () => 'krst-bot-mat-v1';
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, botUniforms);
      shader.vertexShader = 'varying vec3 vBotWorldPos;\n' + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vBotWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );
      shader.fragmentShader = `
        uniform float uReveal;
        uniform float uMinY;
        uniform float uMaxY;
        uniform float uBand;
        uniform float uTime;
        uniform vec3 uHoverPos;
        uniform float uHover;
        uniform vec3 uBotCenter;
        uniform float uBotScale;
        uniform vec3 uLiquidTint;
        uniform vec3 uMeniscusColor;
        varying vec3 vBotWorldPos;

        float botHash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float botNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(botHash(i), botHash(i + vec2(1.0, 0.0)), u.x),
            mix(botHash(i + vec2(0.0, 1.0)), botHash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }
      \n` + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        vec3 botLocal = (vBotWorldPos - uBotCenter) / max(uBotScale, 0.001);
        float bWave = (botNoise(botLocal.xz * 2.5 + vec2(uTime * 0.35, uTime * 0.22)) - 0.5) * 0.95 * (1.0 - uReveal);
        float bLineY = mix(uMinY - uBand, uMaxY + 0.25 * uBand, uReveal) + bWave;
        if (botLocal.y > bLineY && uReveal < 0.999) discard;`
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <tonemapping_fragment>',
        `
        float bBandT = clamp((bLineY - botLocal.y) / uBand, 0.0, 1.0);
        float bFadeOut = 1.0 - smoothstep(0.92, 1.0, uReveal);
        float bLiquidMask = (1.0 - bBandT) * bFadeOut;
        gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * 1.45 + uLiquidTint * 0.32, bLiquidMask);
        float bMeniscus = pow(1.0 - bBandT, 3.0) * 1.4 * bFadeOut;
        gl_FragColor.rgb += uMeniscusColor * bMeniscus;

        float bDistH = distance(vBotWorldPos, uHoverPos);
        float bHoverGlow = pow(smoothstep(1.09, 0.262, bDistH), 3.0) * 0.4 * uHover;
        gl_FragColor.rgb += uMeniscusColor * bHoverGlow;
        #include <tonemapping_fragment>`
      );
    };
    return mat;
  }

  const chromeMat = enhanceBotMaterial(new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: 0.07 }));
  const visorMat = enhanceBotMaterial(new THREE.MeshPhysicalMaterial({ color: 0x040405, metalness: 0.3, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 }));
  const eyeMat = enhanceBotMaterial(new THREE.MeshBasicMaterial({ color: 0xf8fafc }));

  const botRoot = new THREE.Group();
  botRoot.position.set(0, 0, -1);
  scene.add(botRoot);

  const botInner = new THREE.Group();
  botRoot.add(botInner);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 22), chromeMat);
  headMesh.scale.set(1.1, 1, 0.98);
  botInner.add(headMesh);

  const visorGeo = new THREE.SphereGeometry(1, 32, 20, Math.PI / 2 - 1.02, 2.04, Math.PI / 2 - 0.5, 1.0);
  const visorMesh = new THREE.Mesh(visorGeo, visorMat);
  visorMesh.scale.set(1.1 * 1.015, 1 * 1.015, 0.98 * 1.015);
  botInner.add(visorMesh);

  const eyeGeo = new THREE.CapsuleGeometry(0.075, 0.2, 6, 12);
  const eyes = [];
  [-0.3, 0.3].forEach((ex) => {
    const ey = 0.03;
    const rx = 1.1 * 1.015;
    const ry = 1.015;
    const rz = 0.98 * 1.015;
    const ez = Math.sqrt(Math.max(0.01, 1 - (ex / rx) ** 2 - (ey / ry) ** 2)) * rz + 0.015;
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(ex, ey, ez);
    eye.scale.set(1, 1, 0.45);
    botInner.add(eye);
    eyes.push(eye);
  });

  const stemMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.42, 16), chromeMat);
  stemMesh.position.set(0, 1.15, 0);
  botInner.add(stemMesh);

  const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 12), chromeMat);
  ballMesh.position.set(0, 1.38, 0);
  botInner.add(ballMesh);

  [-1.1, 1.1].forEach((ex) => {
    const earRing = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.065, 14, 26), chromeMat);
    earRing.position.set(ex, 0, 0);
    earRing.rotation.y = Math.PI / 2;
    botInner.add(earRing);

    const earCap = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 18), visorMat);
    earCap.position.set(ex, 0, 0);
    earCap.rotation.z = Math.PI / 2;
    botInner.add(earCap);
  });

  const haloPivot = new THREE.Group();
  haloPivot.position.set(0, -1.28, 0);
  haloPivot.rotation.x = 0.92 * (Math.PI / 2);
  const haloMesh = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.05, 12, 32), chromeMat);
  haloPivot.add(haloMesh);
  botInner.add(haloPivot);

  const bbox = new THREE.Box3().setFromObject(botInner);
  const bCenter = new THREE.Vector3();
  const bSize = new THREE.Vector3();
  bbox.getCenter(bCenter);
  bbox.getSize(bSize);
  botInner.children.forEach((child) => {
    child.position.sub(bCenter);
  });

  const centeredBox = new THREE.Box3().setFromObject(botInner);
  botUniforms.uMinY.value = centeredBox.min.y;
  botUniforms.uMaxY.value = centeredBox.max.y;
  const botRawHeight = bSize.y || 2.8;

  let botBaseScale = 1;
  function syncBotScale() {
    const vw = window.innerWidth;
    const vh = Math.max(1, window.innerHeight);
    let targetPx = 205;
    if (vw <= 1024) targetPx *= 0.85;
    else if (vw <= 1440) targetPx *= 0.92;
    else targetPx = Math.min(310, Math.max(220, vh * 0.27));
    const visH = 2 * (13 - (-1)) * Math.tan((fov * Math.PI / 180) / 2);
    botBaseScale = (targetPx / vh) * visH / botRawHeight;
    botRoot.scale.setScalar(botBaseScale);
    botUniforms.uBotScale.value = botBaseScale;
  }
  syncBotScale();

  const lensMat = new THREE.ShaderMaterial({
    uniforms: {
      tBg: { value: bgTarget.texture },
      uResolution: { value: new THREE.Vector2(window.innerWidth * getDpr(), window.innerHeight * getDpr()) },
      uDiscCenter: { value: new THREE.Vector2(0.5, 0.5) },
      uDissolve: { value: 0 },
      uGlow: { value: 11.0 },
      uNovaColor: { value: new THREE.Color(0xffffff) },
      uRingColor: { value: new THREE.Color(PALETTE.violet) }
    },
    vertexShader: `
      varying vec2 vLocalPos;
      void main() {
        vLocalPos = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tBg;
      uniform vec2 uResolution;
      uniform vec2 uDiscCenter;
      uniform float uDissolve;
      uniform float uGlow;
      uniform vec3 uNovaColor;
      uniform vec3 uRingColor;
      varying vec2 vLocalPos;

      void main() {
        float nd = length(vLocalPos);
        if (nd > 1.0) discard;

        vec2 screenUv = gl_FragCoord.xy / uResolution;
        vec2 dir = screenUv - uDiscCenter;
        float dLen = length(dir);
        vec2 nDir = dLen > 0.0001 ? dir / dLen : vec2(0.0);

        float distortFade = 1.0 - smoothstep(0.0, 0.8, uDissolve);
        float zoomPull = 0.5 * 0.30 * nd * nd;
        float rimPull = smoothstep(0.85, 1.0, nd) * 0.2344;
        vec2 pulledUv = screenUv - dir * zoomPull * distortFade - nDir * rimPull * 0.08 * distortFade;

        float dispAmt = smoothstep(0.6, 1.0, nd) * 1.64 * 0.004 * distortFade;
        vec3 bgCol = vec3(0.0);
        if (dispAmt > 0.00001) {
          vec3 acc = vec3(0.0);
          vec3 wSum = vec3(0.0);
          for (int i = 0; i < 6; i++) {
            float fi = float(i) / 5.0;
            float off = (fi - 0.5) * dispAmt * 2.0;
            vec2 suv = clamp(pulledUv + nDir * off, 0.0, 1.0);
            vec3 s = texture2D(tBg, suv).rgb;
            float wr = exp(-pow((fi - 0.18) / 0.28, 2.0));
            float wg = exp(-pow((fi - 0.50) / 0.28, 2.0));
            float wb = exp(-pow((fi - 0.82) / 0.28, 2.0));
            vec3 w = vec3(wr, wg, wb);
            acc += s * w;
            wSum += w;
          }
          bgCol = acc / max(wSum, vec3(0.0001));
        } else {
          bgCol = texture2D(tBg, clamp(pulledUv, 0.0, 1.0)).rgb;
        }

        float lightFade = 1.0 - smoothstep(0.0, 0.6, uDissolve);
        float novaSigma = 4.0 * uGlow * 0.003;
        float nova = exp(-(nd * nd) / (2.0 * novaSigma * novaSigma)) * (0.285 * (uGlow / 17.0) * 1.15);
        float ringCore = exp(-pow((nd - 0.49) / 0.04, 2.0));
        float ringAura = exp(-pow((nd - 0.49) / 0.18, 2.0)) * 0.35;
        float ringInt = (ringCore + ringAura) * (0.9 * (uGlow / 17.0) * 1.8);
        float whiteRim = exp(-pow((nd - 0.483) / 0.008, 2.0)) * 0.65;
        float edgeRing = smoothstep(0.06, 0.0, abs(nd - 0.478)) * 1.053;

        vec3 lightAdd = (uNovaColor * (nova + whiteRim) + uRingColor * (ringInt + edgeRing)) * lightFade;
        vec3 finalCol = bgCol + lightAdd;
        float edgeFeather = 1.0 - smoothstep(0.94, 1.0, nd);
        float alpha = (1.0 - smoothstep(0.8, 1.0, uDissolve)) * edgeFeather;

        gl_FragColor = vec4(finalCol, alpha);
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false
  });

  const lensDisc = new THREE.Mesh(new THREE.CircleGeometry(1, 36), lensMat);
  lensDisc.position.set(0, 0, -8);
  lensDisc.renderOrder = 5;
  lensDisc.visible = false;
  scene.add(lensDisc);

  const textGroup = new THREE.Group();
  scene.add(textGroup);

  const Z_TEXT = -8;
  const distText = 13 - Z_TEXT;
  const visHText = 2 * distText * Math.tan((fov * Math.PI / 180) / 2);
  const px8 = (v) => (v * visHText) / Math.max(1, window.innerHeight);

  function createTextLineMesh(drawFn, wPx, hPx) {
    const dpr = getDpr();
    const c = document.createElement('canvas');
    c.width = Math.max(2, Math.ceil(wPx * dpr));
    c.height = Math.max(2, Math.ceil(hPx * dpr));
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.scale(dpr, dpr);
    drawFn(ctx, wPx, hPx);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;

    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 1, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    mesh.scale.set(px8(wPx), px8(hPx), 1);
    return { mesh, mat, tex, wPx, hPx };
  }

  const measureCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

  function wrapLines(text, font, maxWidthPx) {
    measureCtx.font = font;
    const words = text.split(' ');
    const lines = [];
    let curr = '';
    for (const w of words) {
      const test = curr ? curr + ' ' + w : w;
      if (measureCtx.measureText(test).width <= maxWidthPx || !curr) {
        curr = test;
      } else {
        lines.push(curr);
        curr = w;
      }
    }
    if (curr) lines.push(curr);
    return lines;
  }

  let trackBlocks = [];
  let interactiveMeshes = [];
  let headlineMeshes = [];
  let trackLengthPx = 3000;
  let currentTrackPx = 0;
  let targetTrackPx = 0;
  let trackVel = 0;
  let hasScrolledTrack = false;

  function buildTextWorld() {
    while (textGroup.children.length) {
      const ch = textGroup.children[0];
      textGroup.remove(ch);
      if (ch.material?.map) ch.material.map.dispose();
      if (ch.material) ch.material.dispose();
      if (ch.geometry) ch.geometry.dispose();
    }
    trackBlocks = [];
    interactiveMeshes = [];
    headlineMeshes = [];

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isPhone = vw <= 640;
    const isNarrow = vw <= 1024;
    const day = isDayMode();
    const inkCol = day ? '#1e1b4b' : '#f8fafc';
    const muteCol = day ? '#525878' : '#a5b4fc';

    {
      let hSize = isPhone ? 62 : 75;
      if (isNarrow) {
        measureCtx.font = `300 ${hSize}px "Nunito", ui-serif, serif`;
        const testWords = ['raqamlar', 'öyinlar', 'birinçi', 'qadam.'];
        const widest = Math.max(...testWords.map((w) => measureCtx.measureText(w).width));
        const maxW = vw - 48;
        if (widest > maxW) hSize = Math.floor(hSize * (maxW / widest));
      }
      const tmSize = isNarrow ? 16 : 24;
      const lineStep = hSize * 1.18;
      const subSize = isPhone ? 12 : 14;
      const fontH = `300 ${hSize}px "Nunito", ui-serif, serif`;
      const fontTm = `400 ${tmSize}px "Nunito", ui-sans-serif, sans-serif`;
      const fontSub = `500 ${subSize}px "Nunito", ui-sans-serif, sans-serif`;

      const drawTrackedLine = (ctx, text, cx, cy, tracking) => {
        ctx.font = fontH;
        let total = 0;
        for (let i = 0; i < text.length; i++) {
          total += ctx.measureText(text[i]).width + (i < text.length - 1 ? tracking : 0);
        }
        let x = cx - total / 2;
        ctx.textAlign = 'left';
        for (let i = 0; i < text.length; i++) {
          ctx.fillText(text[i], x, cy);
          x += ctx.measureText(text[i]).width + tracking;
        }
      };

      const measureTrackedLine = (text, font, tracking) => {
        measureCtx.font = font;
        let total = 0;
        for (let i = 0; i < text.length; i++) {
          total += measureCtx.measureText(text[i]).width + (i < text.length - 1 ? tracking : 0);
        }
        return total;
      };

      const tracking = -0.01 * hSize;
      let linesSpec;
      const heroA = st('hero1');
      const heroB = st('hero2');
      if (!isNarrow) {
        linesSpec = [
          { type: 'text', text: heroA },
          { type: 'text', text: heroB },
          { type: 'motion' }
        ];
      } else {
        const maxW = vw - 48;
        const l1 = wrapLines(heroA, fontH, maxW);
        const l2 = wrapLines(heroB, fontH, maxW);
        linesSpec = [...l1.map((t) => ({ type: 'text', text: t })), ...l2.map((t) => ({ type: 'text', text: t }))];
        const wMotionPlus = measureTrackedLine('VESNA', fontH, tracking) + 8 + measureTrackedLine('™', fontTm, 0) + measureTrackedLine(` · ${st('short')}`, fontH, tracking);
        if (wMotionPlus <= maxW) {
          linesSpec.push({ type: 'motion' });
        } else {
          linesSpec.push({ type: 'motionOnly' });
          const l3 = wrapLines('sari birinçi qadam.', fontH, maxW);
          l3.forEach((t) => linesSpec.push({ type: 'text', text: t }));
        }
      }

      const totalTextH = linesSpec.length * lineStep;
      const totalBlockH = totalTextH + 56 + subSize;
      const topY = -totalBlockH / 2 + lineStep / 2;
      const subY = topY + (linesSpec.length - 1) * lineStep + lineStep * 0.45 + 56;
      let nfBounds = { x: 0, y: 0, w: 100, h: 20 };

      const hObj = createTextLineMesh((ctx, w, h) => {
        ctx.fillStyle = inkCol;
        ctx.textBaseline = 'middle';
        const cx = w / 2;
        const cyOff = h / 2;

        linesSpec.forEach((spec, idx) => {
          const ly = cyOff + topY + idx * lineStep;
          if (spec.type === 'text') {
            drawTrackedLine(ctx, spec.text, cx, ly, tracking);
          } else if (spec.type === 'motion' || spec.type === 'motionOnly') {
            const mW = measureTrackedLine('Bilim', fontH, tracking);
            ctx.font = fontTm;
            const tmW = ctx.measureText('™').width;
            const rest = spec.type === 'motion' ? ' sari birinçi qadam.' : '';
            const restW = rest ? measureTrackedLine(rest, fontH, tracking) : 0;
            const fullW = mW + 8 + tmW + restW;
            let sx = cx - fullW / 2;

            ctx.font = fontH;
            ctx.textAlign = 'left';
            for (let i = 0; i < 'Bilim'.length; i++) {
              ctx.fillText('Bilim'[i], sx, ly);
              sx += ctx.measureText('Bilim'[i]).width + tracking;
            }
            sx += 8;
            ctx.font = fontTm;
            ctx.fillText('™', sx, ly - 0.2 * hSize);
            sx += tmW;
            if (rest) {
              ctx.font = fontH;
              for (let i = 0; i < rest.length; i++) {
                ctx.fillText(rest[i], sx, ly);
                sx += ctx.measureText(rest[i]).width + tracking;
              }
            }
          }
        });

        const prefix = `${st('hero1')} · `;
        const brand = 'Ş · Ç · Ö · Ğ';
        ctx.font = fontSub;
        ctx.textAlign = 'left';
        const pW = ctx.measureText(prefix).width;
        const bW = ctx.measureText(brand).width;
        const sx = cx - (pW + bW) / 2;
        const sy = cyOff + subY;
        ctx.fillStyle = inkCol;
        ctx.fillText(prefix + brand, sx, sy);

        nfBounds = {
          x: sx + pW - w / 2 + bW / 2,
          y: -(sy - h / 2),
          w: bW + 6,
          h: subSize + 10
        };
      }, vw, vh);

      hObj.mesh.position.set(0, 0, Z_TEXT);
      textGroup.add(hObj.mesh);
      headlineMeshes.push({ mesh: hObj.mesh, baseXPx: 0 });

      const nfMat = new THREE.MeshBasicMaterial({ color: day ? 0xf8fafc : PALETTE.night, transparent: true, opacity: 0, depthWrite: false });
      const nfMesh = new THREE.Mesh(new THREE.PlaneGeometry(px8(nfBounds.w), px8(nfBounds.h)), nfMat);
      nfMesh.position.set(px8(nfBounds.x), px8(nfBounds.y), Z_TEXT + 0.02);
      nfMesh.renderOrder = 2;
      nfMesh.userData.action = 'alphabet';
      nfMesh.userData.onHover = (over) => {
        gsap.to(nfMat, { opacity: over ? 0.5 : 0, duration: 0.55, ease: 'expo.out' });
      };
      textGroup.add(nfMesh);
      headlineMeshes.push({ mesh: nfMesh, baseXPx: nfBounds.x });
      interactiveMeshes.push(nfMesh);
    }

    const maxBlockW = isPhone ? Math.min(vw - 56, 300) : 440;
    const bandGapPx = isPhone ? 64 : 78;
    let cursorX = vw / 2 + (isPhone ? 70 : 200);

    const stops = [
      { kind: 'paragraph', side: 'top', heading: st('hero1'), body: st('about'), wrapW: Math.min(320, maxBlockW) },
      { kind: 'list', side: 'bottom', heading: st('sections'), rows: st('sectionsRows').split('|') },
      { kind: 'chapter', side: 'top', heading: st('chapter1'), numeral: 'I', body: st('chapter1Body'), wrapW: Math.min(300, maxBlockW) },
      { kind: 'quote', side: 'bottom', quote: st('quote1'), note: st('quote1Note'), wrapW: Math.min(440, maxBlockW) },
      { kind: 'stats', side: 'top', heading: st('stats'), rows: st('statsRows').split('|') },
      { kind: 'paragraph', side: 'bottom', heading: `${ct('math')} · ${ct('logic')}`, body: st('mathBody'), wrapW: Math.min(320, maxBlockW) },
      { kind: 'chapter', side: 'top', heading: st('chapter2'), numeral: 'II', body: st('chapter2Body'), wrapW: Math.min(300, maxBlockW) },
      { kind: 'list', side: 'bottom', heading: st('signs'), rows: st('signsRows').split('|') },
      { kind: 'quote', side: 'top', quote: st('quote2'), note: st('quote2Note'), wrapW: Math.min(440, maxBlockW) },
      {
        kind: 'links', side: 'bottom', heading: st('start'),
        rows: [
          { text: `${ct('nav_letters')} →`, action: 'alphabet', color: inkCol },
          { text: `${st('startRows').split('|')[1]} →`, action: 'projects', color: inkCol },
          { text: st('startRows').split('|')[2], action: null, color: muteCol }
        ]
      }
    ];

    const headFont = '500 12px "Nunito", ui-sans-serif, sans-serif';

    for (const stop of stops) {
      const rawLines = [];
      let blockW = 0;

      if (stop.kind === 'paragraph') {
        rawLines.push({ text: stop.heading, font: headFont, color: muteCol, h: 16, gapAfter: 16 });
        const pFont = '300 22px "Nunito", ui-serif, serif';
        const wrapped = wrapLines(stop.body, pFont, stop.wrapW);
        wrapped.forEach((ln) => rawLines.push({ text: ln, font: pFont, color: inkCol, h: 29, gapAfter: 0 }));
      } else if (stop.kind === 'list') {
        rawLines.push({ text: stop.heading, font: headFont, color: muteCol, h: 16, gapAfter: 14 });
        const lFont = '400 18px "Nunito", ui-serif, serif';
        stop.rows.forEach((r, idx) => rawLines.push({ text: r, font: lFont, color: inkCol, h: 22, gapAfter: idx < stop.rows.length - 1 ? 7 : 0 }));
      } else if (stop.kind === 'chapter') {
        rawLines.push({ text: stop.heading, font: headFont, color: muteCol, h: 16, gapAfter: 12 });
        rawLines.push({ text: stop.numeral, font: '300 72px "Nunito", ui-serif, serif', color: inkCol, h: 74, gapAfter: 12 });
        const cFont = '300 19px "Nunito", ui-serif, serif';
        wrapLines(stop.body, cFont, stop.wrapW).forEach((ln) => rawLines.push({ text: ln, font: cFont, color: inkCol, h: 26, gapAfter: 0 }));
      } else if (stop.kind === 'quote') {
        const qSize = isPhone ? 30 : 40;
        const qFont = `italic 300 ${qSize}px "Nunito", ui-serif, serif`;
        const qStep = Math.round(qSize * 1.12);
        const wrapped = wrapLines(stop.quote, qFont, stop.wrapW);
        wrapped.forEach((ln, idx) => rawLines.push({ text: ln, font: qFont, color: inkCol, h: qStep, gapAfter: idx === wrapped.length - 1 ? 14 : 0 }));
        rawLines.push({ text: stop.note, font: headFont, color: muteCol, h: 16, gapAfter: 0 });
      } else if (stop.kind === 'stats') {
        rawLines.push({ text: stop.heading, font: headFont, color: muteCol, h: 16, gapAfter: 14 });
        const sFont = '400 18px "Nunito", ui-sans-serif, sans-serif';
        stop.rows.forEach((r, idx) => rawLines.push({ text: r, font: sFont, color: inkCol, h: 22, gapAfter: idx < stop.rows.length - 1 ? 9 : 0 }));
      } else if (stop.kind === 'links') {
        rawLines.push({ text: stop.heading, font: headFont, color: muteCol, h: 16, gapAfter: 14 });
        const kFont = '300 22px "Nunito", ui-serif, serif';
        stop.rows.forEach((r, idx) => rawLines.push({ text: r.text, font: kFont, color: r.color, h: 28, gapAfter: idx < stop.rows.length - 1 ? 8 : 0, action: r.action }));
      }

      let totalH = 0;
      rawLines.forEach((l) => {
        measureCtx.font = l.font;
        l.w = Math.ceil(measureCtx.measureText(l.text).width + 8);
        blockW = Math.max(blockW, l.w);
        totalH += l.h + l.gapAfter;
      });

      const blockTopYWorldPx = stop.side === 'top' ? (bandGapPx + totalH) : (-bandGapPx);
      let yCursor = blockTopYWorldPx;

      const lineObjects = [];
      for (const l of rawLines) {
        const obj = createTextLineMesh((ctx, w, h) => {
          ctx.font = l.font;
          ctx.fillStyle = l.color;
          ctx.textBaseline = 'middle';
          ctx.fillText(l.text, 2, h / 2);
        }, l.w, l.h);

        const baseCenterXPx = cursorX + l.w / 2;
        const baseCenterYWorld = px8(yCursor - l.h / 2);
        obj.mesh.position.set(px8(baseCenterXPx), baseCenterYWorld, Z_TEXT);
        textGroup.add(obj.mesh);

        if (l.action) {
          obj.mesh.userData.action = l.action;
          obj.mesh.userData.onHover = (over) => {
            gsap.to(obj.mat, { opacity: over ? 0.5 : 1, duration: 0.55, ease: 'expo.out' });
          };
          interactiveMeshes.push(obj.mesh);
        }

        lineObjects.push({
          mesh: obj.mesh,
          baseCenterXPx,
          baseY: baseCenterYWorld,
          halfWWorld: px8(l.w / 2),
          halfHWorld: px8(l.h / 2),
          shift: 0
        });
        yCursor -= (l.h + l.gapAfter);
      }

      const orderedLines = stop.side === 'top' ? [...lineObjects].reverse() : [...lineObjects];
      trackBlocks.push({ side: stop.side, lines: orderedLines });

      const adv = Math.max(0.62 * blockW, isPhone ? 150 : 200) + (isPhone ? 60 : 90);
      cursorX += adv;
    }

    trackLengthPx = cursorX + (isPhone ? 140 : 260) + vw / 2;
  }

  buildTextWorld();

  const unsubTheme = onThemeChange((theme) => {
    const day = theme === 'light';
    const bgHex = day ? 0xf8fafc : PALETTE.night;
    scene.background.setHex(bgHex);
    renderer.setClearColor(bgHex, 1);
    aboutCrystal.setTheme(theme);
    buildTextWorld();
  });

  const botTargetRot = touch ? { x: 0, y: 0, z: 0 } : { x: -0.62, y: 0.59, z: 0.2 };
  const botCurrRot = { x: botTargetRot.x, y: botTargetRot.y, z: botTargetRot.z };
  const floatState = { phase: 0, speed: 1, amplitude: 1 };
  const shakeState = { y: 0 };
  const clickAnimRot = { x: 0, y: 0, z: 0 };
  let isSleeping = false;
  let isClickFrozen = false;
  let hitToggle = false;
  let lensActive = false;
  let lastActivityTime = performance.now();
  let blinkTimer = 0;
  let hoverActive = false;

  function scheduleBlink() {
    clearTimeout(blinkTimer);
    blinkTimer = window.setTimeout(() => {
      if (getCurrentRoute() === 'about' && !isSleeping && !isClickFrozen) {
        eyes.forEach((eye) => {
          gsap.to(eye.scale, { y: 0.1, duration: 0.09, ease: 'power2.in', yoyo: true, repeat: 1 });
        });
      }
      scheduleBlink();
    }, 3000 + Math.random() * 2000);
  }

  function triggerHeadShake() {
    const tl = gsap.timeline();
    tl.to(shakeState, { y: 0.22, duration: 0.09, ease: 'power2.out' })
      .to(shakeState, { y: -0.18, duration: 0.12, ease: 'power2.inOut' })
      .to(shakeState, { y: 0.10, duration: 0.11, ease: 'power2.inOut' })
      .to(shakeState, { y: 0, duration: 0.18, ease: 'power2.out' });
  }

  function wakeBot() {
    lastActivityTime = performance.now();
    if (!isSleeping) return;
    isSleeping = false;
    gsap.to(floatState, { speed: 1, amplitude: 1, duration: 0.8, ease: 'power2.out' });
    eyes.forEach((eye) => gsap.to(eye.scale, { y: 1, duration: 0.15, ease: 'power2.out' }));
    triggerHeadShake();
  }

  function sleepBot() {
    if (isSleeping || touch || botUniforms.uReveal.value < 0.98 || isClickFrozen) return;
    isSleeping = true;
    eyes.forEach((eye) => gsap.to(eye.scale, { y: 0.2, duration: 1.1, ease: 'power2.inOut' }));
    gsap.to(botTargetRot, { x: 0.42, y: 0, z: 0.12, duration: 1.4, ease: 'power2.inOut' });
    gsap.to(floatState, { speed: 0.35, amplitude: 1.6, duration: 1.6, ease: 'power2.inOut' });
  }

  function fireLensAndBotReaction() {
    if (botUniforms.uReveal.value < 0.8 || lensActive || isClickFrozen) return;
    isClickFrozen = true;
    if (qualityTier !== 'low') {
      lensActive = true;
      lensDisc.visible = true;
      lensDisc.scale.setScalar(0.001);
      lensMat.uniforms.uDissolve.value = 0;

      let dissolveTriggered = false;
      const scaleObj = { s: 0.001 };
      gsap.to(scaleObj, {
        s: 10,
        duration: 4.0,
        ease: 'expo.out',
        onUpdate: () => {
          lensDisc.scale.setScalar(scaleObj.s);
          if (!dissolveTriggered && scaleObj.s >= 6.14) {
            dissolveTriggered = true;
            gsap.to(lensMat.uniforms.uDissolve, {
              value: 1,
              duration: 0.8975,
              ease: 'sine.inOut',
              onComplete: () => {
                lensActive = false;
                lensDisc.visible = false;
                lensDisc.scale.setScalar(0.001);
                lensMat.uniforms.uDissolve.value = 0;
              }
            });
          }
        }
      });
    }

    hitToggle = !hitToggle;
    if (hitToggle) {
      eyes.forEach((eye) => gsap.to(eye.scale, { y: 0.15, duration: 0.16, ease: 'power3.out' }));
      const tl = gsap.timeline({
        onComplete: () => {
          isClickFrozen = false;
          triggerHeadShake();
        }
      });
      tl.to(clickAnimRot, { x: -0.45, y: 0.18, duration: 0.16, ease: 'power3.out' })
        .to(clickAnimRot, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)' });
      eyes.forEach((eye) => gsap.to(eye.scale, { y: 1, duration: 0.4, delay: 0.25, ease: 'power2.out' }));
    } else {
      const tl = gsap.timeline({
        onComplete: () => {
          clickAnimRot.y = 0;
          isClickFrozen = false;
          triggerHeadShake();
        }
      });
      tl.to(clickAnimRot, { y: Math.PI * 2, duration: 1.1, ease: 'power3.inOut' }, 0)
        .to(clickAnimRot, { z: 0.25, duration: 0.35, ease: 'power2.out' }, 0)
        .to(clickAnimRot, { z: 0, duration: 0.75, ease: 'elastic.out(1, 0.5)' }, 0.35);
    }
  }

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2(-99, -99);
  let pointerDirty = false;
  let hoveredInteractive = null;
  let touchLastX = 0;
  let touchLastY = 0;
  let isTouchDown = false;
  let touchMoved = 0;

  const onUserActivity = () => {
    if (getCurrentRoute() === 'about') wakeBot();
  };

  const actEvents = ['mousemove', 'wheel', 'pointerdown', 'touchstart', 'keydown'];
  actEvents.forEach((ev) => window.addEventListener(ev, onUserActivity, { passive: true }));

  const onPointerMove = (e) => {
    if (getCurrentRoute() !== 'about' || isEduGameOpen()) return;
    const hw = window.innerWidth / 2;
    const hh = window.innerHeight / 2;
    const ox = (e.clientX - hw) / Math.max(1, hw);
    const oy = (e.clientY - hh) / Math.max(1, hh);
    if (!isSleeping) {
      botTargetRot.x = THREE.MathUtils.clamp(oy, -0.62, 0.62);
      botTargetRot.y = THREE.MathUtils.clamp(ox, -0.59, 0.59);
      botTargetRot.z = 0.2 * ox;
    }
    pointerNdc.x = ((e.clientX - canvasRect.left) / Math.max(1, canvasRect.width)) * 2 - 1;
    pointerNdc.y = -((e.clientY - canvasRect.top) / Math.max(1, canvasRect.height)) * 2 + 1;
    pointerDirty = true;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  function fadeScrollHint() {
    if (hasScrolledTrack) return;
    hasScrolledTrack = true;
    gsap.to(scrollHint, { opacity: 0, duration: 0.45, ease: 'power2.out' });
  }

  host.addEventListener('wheel', (e) => {
    if (isEduGameOpen()) return;
    e.preventDefault();
    fadeScrollHint();
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    targetTrackPx += delta;
    pointerDirty = true;
  }, { passive: false });

  host.addEventListener('touchstart', (e) => {
    if (isEduGameOpen() || e.touches.length !== 1) return;
    isTouchDown = true;
    touchLastX = e.touches[0].clientX;
    touchLastY = e.touches[0].clientY;
    touchMoved = 0;
    trackVel = 0;
  }, { passive: true });

  host.addEventListener('touchmove', (e) => {
    if (!isTouchDown || isEduGameOpen() || e.touches.length !== 1) return;
    const x = e.touches[0].clientX;
    const y = e.touches[0].clientY;
    const dx = touchLastX - x;
    const dy = touchLastY - y;
    touchLastX = x;
    touchLastY = y;
    const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    touchMoved += Math.abs(delta);
    if (touchMoved > 4) fadeScrollHint();
    trackVel = delta;
    targetTrackPx += delta;
  }, { passive: true });

  host.addEventListener('touchend', () => {
    isTouchDown = false;
  });

  host.addEventListener('click', (e) => {
    if (isEduGameOpen() || touchMoved > 10) return;
    pointerNdc.x = ((e.clientX - canvasRect.left) / Math.max(1, canvasRect.width)) * 2 - 1;
    pointerNdc.y = -((e.clientY - canvasRect.top) / Math.max(1, canvasRect.height)) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);

    const botHits = raycaster.intersectObject(botRoot, true);
    if (botHits.length) {
      fireLensAndBotReaction();
      window.dispatchEvent(new CustomEvent('alif:robot-click', { detail: { x: e.clientX, y: e.clientY } }));
      return;
    }
    const linkHits = raycaster.intersectObjects(interactiveMeshes, false);
    if (linkHits.length) {
      const act = linkHits[0].object.userData.action;
      if (act === 'alphabet') {
        void openEduGameLazy(EDU_ITEMS[4]);
      } else if (act === 'projects') {
        window.location.hash = '#projects';
      }
    }
  });

  let aboutVisited = false;
  let revealTween = null;

  function startAboutEntrance() {
    const firstVisit = !aboutVisited;
    aboutVisited = true;
    lastActivityTime = performance.now();

    if (reducedMotion) {
      botUniforms.uReveal.value = 1;
      gsap.set(scrollHint, { opacity: 1, x: 0 });
    } else {
      if (revealTween) revealTween.kill();
      botUniforms.uReveal.value = 0;
      revealTween = gsap.to(botUniforms.uReveal, {
        value: 1,
        duration: 3.85,
        delay: firstVisit ? 1.0 : 0.45,
        ease: 'power2.out'
      });

      if (!hasScrolledTrack) {
        gsap.fromTo(scrollHint, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.9, delay: 1.6, ease: 'expo.out' });
        gsap.killTweensOf(scrollArrow);
        gsap.to(scrollArrow, { x: 5, duration: 0.8, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      }
    }
    scheduleBlink();
  }

  const _discWorld = new THREE.Vector3();

  const driver = makeLoopDriver(renderer, (dt, elapsed) => {
    const frameScale = dt * 60;
    const motion = getMotionParallax();
    botUniforms.uTime.value = elapsed;

    camera.position.x = motion.x * 0.55;
    camera.position.y = -motion.y * 0.36;
    camera.lookAt(0, 0, -1);

    aboutCrystal.update(elapsed, motion.x, motion.y);

    if (!touch && !isSleeping && performance.now() - lastActivityTime > 30000) {
      sleepBot();
    }

    if (motion.hasGyro && !isSleeping && !isClickFrozen) {
      botTargetRot.x = THREE.MathUtils.clamp(motion.y * 0.58, -0.62, 0.62);
      botTargetRot.y = THREE.MathUtils.clamp(motion.x * 0.58, -0.59, 0.59);
      botTargetRot.z = 0.2 * motion.x;
    }

    const rotEase = 1 - Math.pow(1 - 0.08, 60 * dt);
    if (!isClickFrozen) {
      botCurrRot.x += (botTargetRot.x - botCurrRot.x) * rotEase;
      botCurrRot.y += (botTargetRot.y - botCurrRot.y) * rotEase;
      botCurrRot.z += (botTargetRot.z - botCurrRot.z) * rotEase;
    }
    botRoot.rotation.set(
      botCurrRot.x + clickAnimRot.x,
      botCurrRot.y + clickAnimRot.y,
      botCurrRot.z + clickAnimRot.z
    );

    let floatY = 0;
    if (!reducedMotion) {
      floatState.phase += dt * 1.5 * floatState.speed;
      const targetFloat = Math.sin(floatState.phase) * 0.2 * floatState.amplitude * botUniforms.uReveal.value;
      floatY = botRoot.position.y + (targetFloat - botRoot.position.y) * rotEase;
    }
    botRoot.position.y = floatY + shakeState.y;
    botUniforms.uBotCenter.value.copy(botRoot.position);

    haloMesh.rotation.z += 0.35 * dt;

    if (pointerDirty) {
      pointerDirty = false;
      raycaster.setFromCamera(pointerNdc, camera);
      const botHits = raycaster.intersectObject(botRoot, true);
      if (botHits.length && botUniforms.uReveal.value >= 0.8) {
        hoverActive = true;
        botUniforms.uHoverPos.value.copy(botHits[0].point);
      } else {
        hoverActive = false;
      }

      const linkHits = raycaster.intersectObjects(interactiveMeshes, false);
      const nextLink = linkHits.length ? linkHits[0].object : null;
      if (nextLink !== hoveredInteractive) {
        if (hoveredInteractive?.userData.onHover) hoveredInteractive.userData.onHover(false);
        hoveredInteractive = nextLink;
        if (hoveredInteractive?.userData.onHover) hoveredInteractive.userData.onHover(true);
      }
      host.style.cursor = (hoverActive || Boolean(nextLink)) ? 'pointer' : 'default';
    }

    const hTarget = hoverActive ? 1 : 0;
    const hRate = hoverActive ? 0.1 : 0.05;
    botUniforms.uHover.value += (hTarget - botUniforms.uHover.value) * (1 - Math.pow(1 - hRate, frameScale));

    if (!isTouchDown && Math.abs(trackVel) > 0.05) {
      trackVel *= Math.pow(0.95, frameScale);
      targetTrackPx += trackVel * frameScale;
    }
    const trackEase = 1 - Math.pow(1 - 0.12, frameScale);
    currentTrackPx += (targetTrackPx - currentTrackPx) * trackEase;

    const wrapPx = (rawX) => {
      const L = trackLengthPx;
      return (((rawX + L / 2) % L) + L) % L - L / 2;
    };

    headlineMeshes.forEach((hm) => {
      hm.mesh.position.x = px8(wrapPx(hm.baseXPx - currentTrackPx));
    });

    const isPhone = window.innerWidth <= 640;
    const ovalScale = isPhone ? 0.7875 : 1;
    const Rx = 3.4 * ovalScale;
    const Ry = 4.0543 * ovalScale;
    const pad = 0.35;

    for (const block of trackBlocks) {
      let prevShift = 0;
      const lines = block.lines;
      for (let k = 0; k < lines.length; k++) {
        const ln = lines[k];
        const wx = px8(wrapPx(ln.baseCenterXPx - currentTrackPx));
        ln.mesh.position.x = wx;

        const left = wx - ln.halfWWorld;
        const right = wx + ln.halfWWorld;
        const d = (0 >= left && 0 <= right) ? 0 : Math.min(Math.abs(left), Math.abs(right));

        let need = 0;
        if (d < Rx) {
          const h = Ry * Math.sqrt(Math.max(0, 1 - (d / Rx) * (d / Rx))) + pad;
          if (block.side === 'top') {
            const baseBottom = ln.baseY - ln.halfHWorld;
            need = Math.max(0, h - baseBottom);
          } else {
            const baseTop = ln.baseY + ln.halfHWorld;
            need = Math.max(0, baseTop + h);
          }
        }
        if (k > 0) {
          need = Math.max(need, prevShift);
        }
        const factor = Math.max(0.1, 0.14 - 0.012 * k);
        const stepFactor = 1 - Math.pow(1 - factor, frameScale);
        ln.shift += (need - ln.shift) * stepFactor;
        prevShift = ln.shift;
        ln.mesh.position.y = ln.baseY + (block.side === 'top' ? ln.shift : -ln.shift);
      }
    }

    if (lensActive) {
      _discWorld.copy(lensDisc.position).project(camera);
      lensMat.uniforms.uDiscCenter.value.set(_discWorld.x * 0.5 + 0.5, _discWorld.y * 0.5 + 0.5);

      botRoot.visible = false;
      lensDisc.visible = false;
      renderer.setRenderTarget(bgTarget);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      botRoot.visible = true;
      lensDisc.visible = true;
    }

    renderer.render(scene, camera);
  });

  function onResize() {
    const dpr = getDpr();
    camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    canvasRect = renderer.domElement.getBoundingClientRect();
    makeBgTarget();
    lensMat.uniforms.tBg.value = bgTarget.texture;
    lensMat.uniforms.uResolution.value.set(window.innerWidth * dpr, Math.max(1, window.innerHeight) * dpr);
    syncBotScale();
    buildTextWorld();
  }
  const debouncedResize = debounce(onResize, 150);
  window.addEventListener('resize', debouncedResize);
  window.addEventListener('orientationchange', debouncedResize);

  const onQualityChange = (e) => {
    const nextTier = e?.detail?.tier;
    if (!nextTier || nextTier === qualityTier) return;
    qualityTier = nextTier;
    aboutCrystal.setQuality(nextTier);
    if (getCurrentRoute() === 'about') onResize();
  };
  window.addEventListener('alif:quality', onQualityChange);

  let disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    driver.stop();
    clearTimeout(blinkTimer);
    unsubTheme();
    actEvents.forEach((ev) => window.removeEventListener(ev, onUserActivity));
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', debouncedResize);
    window.removeEventListener('orientationchange', debouncedResize);
    window.removeEventListener('alif:quality', onQualityChange);
    aboutCrystal.dispose();
    if (bgTarget) bgTarget.dispose();
    envRT.dispose();
    lensMat.dispose();
    lensDisc.geometry.dispose();
    botInner.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
    });
    chromeMat.dispose();
    visorMat.dispose();
    eyeMat.dispose();
    while (textGroup.children.length) {
      const ch = textGroup.children[0];
      textGroup.remove(ch);
      if (ch.material?.map) ch.material.map.dispose();
      if (ch.material) ch.material.dispose();
      if (ch.geometry) ch.geometry.dispose();
    }
    renderer.dispose();
  }
  window.addEventListener('pagehide', dispose, { once: true });

  return {
    el: section,
    enter() {
      onResize();
      startAboutEntrance();
      setActiveViewDriver(driver);
      if (!isEduGameOpen()) driver.start();
    },
    leave() {
      setActiveViewDriver(null, driver);
      driver.stop();
      clearTimeout(blinkTimer);
    },
    dispose
  };
}
