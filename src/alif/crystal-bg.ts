// Minimal Atmospheric Depth Particles behind 3D Magic Sphere (Restrained Editorial Depth)

import * as THREE from 'three';
import type { AlifTheme } from './theme.ts';

export interface CrystalFieldHandle {
  group: THREE.Group;
  update: (elapsed: number, parallaxX?: number, parallaxY?: number) => void;
  setTheme: (theme: AlifTheme) => void;
  setQuality: (tier: 'high' | 'medium' | 'low') => void;
  dispose: () => void;
}

export function createCrystalField(options: {
  renderer?: THREE.WebGLRenderer;
  scale?: number;
  shardCount?: number;
  spreadX?: number;
  spreadY?: number;
  spreadZ?: number;
  opacity?: number;
  includeFlanks?: boolean;
  theme?: AlifTheme;
} = {}): CrystalFieldHandle {
  const {
    scale = 1,
    spreadX = 11,
    spreadY = 6.5,
    opacity = 0.24,
    theme: initialTheme = 'dark'
  } = options;

  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  // Sparse, fine ambient depth specks — restrained so typography & sphere lead cleanly
  const dustCount = 96;
  const dustPos = new Float32Array(dustCount * 3);
  const dustSizes = new Float32Array(dustCount);
  const dustSeeds = new Float32Array(dustCount);
  const dustTints = new Float32Array(dustCount);

  for (let i = 0; i < dustCount; i++) {
    const layer = i % 3;
    const golden = i * 2.3999632;
    const rad = Math.sqrt((i + 0.5) / dustCount);
    const xSpread = spreadX * (layer === 0 ? 0.65 : layer === 1 ? 0.78 : 0.96);
    const ySpread = spreadY * (layer === 0 ? 0.65 : layer === 1 ? 0.78 : 0.96);

    dustPos[i * 3] = Math.cos(golden) * xSpread * (0.28 + 0.72 * rad);
    dustPos[i * 3 + 1] = Math.sin(golden * 1.618) * ySpread * 0.68;
    dustPos[i * 3 + 2] =
      layer === 0
        ? scale * (1.1 + ((i * 13) % 20) * 0.09)
        : layer === 1
          ? scale * (-0.9 + ((i * 17) % 24) * 0.08)
          : -scale * (2.0 + ((i * 23) % 30) * 0.1);

    dustSizes[i] =
      layer === 0
        ? (0.09 + ((i * 7) % 10) * 0.01) * scale
        : (0.06 + ((i * 5) % 8) * 0.008) * scale;

    dustSeeds[i] = (i * 1.37) % 100;
    dustTints[i] = (i % 3) / 2;
  }

  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('aSize', new THREE.BufferAttribute(dustSizes, 1));
  dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(dustSeeds, 1));
  dustGeo.setAttribute('aTint', new THREE.BufferAttribute(dustTints, 1));

  const dustMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: opacity },
      uDayMix: { value: initialTheme === 'light' ? 1 : 0 },
      uParallax: { value: new THREE.Vector2(0, 0) },
      uScale: { value: scale }
    },
    vertexShader: `
      attribute float aSize;
      attribute float aSeed;
      attribute float aTint;
      uniform float uTime;
      uniform vec2 uParallax;
      uniform float uScale;
      varying float vTwinkle;
      varying float vTint;
      varying float vDepthAlpha;

      void main() {
        vec3 p = position;
        p.x += sin(uTime * 0.18 + aSeed) * 0.14 * uScale;
        p.y += cos(uTime * 0.15 + aSeed * 1.3) * 0.12 * uScale;

        float depthFactor = clamp((p.z / max(uScale, 0.001) + 4.0) / 7.0, 0.25, 1.5);
        p.x -= uParallax.x * 0.42 * depthFactor * uScale;
        p.y += uParallax.y * 0.30 * depthFactor * uScale;

        vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPos;

        float dist = max(1.0, -mvPos.z);
        gl_PointSize = clamp((aSize * 460.0) / dist, 1.5, 14.0);

        vTwinkle = 0.55 + 0.45 * sin(uTime * 0.8 + aSeed * 3.1);
        vTint = aTint;
        vDepthAlpha = clamp(depthFactor * 0.65, 0.2, 0.8);
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      uniform float uDayMix;
      varying float vTwinkle;
      varying float vTint;
      varying float vDepthAlpha;

      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float r = length(c);
        if (r > 0.5) discard;

        float core = smoothstep(0.32, 0.0, r);
        float alpha = core * vTwinkle * vDepthAlpha * uOpacity;

        vec3 nightCol = mix(vec3(0.65, 0.55, 0.98), vec3(0.20, 0.83, 0.60), vTint);
        vec3 dayCol = mix(vec3(0.43, 0.36, 0.91), vec3(0.15, 0.39, 0.92), vTint);
        vec3 col = mix(nightCol, dayCol, uDayMix);

        if (alpha < 0.008) discard;
        gl_FragColor = vec4(col, alpha * mix(0.55, 0.25, uDayMix));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: initialTheme === 'light' ? THREE.NormalBlending : THREE.AdditiveBlending
  });

  const dustPoints = new THREE.Points(dustGeo, dustMat);
  group.add(dustPoints);
  disposables.push(dustGeo, dustMat);

  function applyTheme(theme: AlifTheme): void {
    const isDay = theme === 'light';
    dustMat.uniforms.uDayMix.value = isDay ? 1 : 0;
    dustMat.blending = isDay ? THREE.NormalBlending : THREE.AdditiveBlending;
    dustMat.needsUpdate = true;
  }

  applyTheme(initialTheme);

  let smoothPX = 0;
  let smoothPY = 0;

  return {
    group,
    setTheme: applyTheme,
    setQuality(tier: 'high' | 'medium' | 'low') {
      const count = tier === 'high' ? dustCount : tier === 'medium' ? 52 : 28;
      dustGeo.setDrawRange(0, count);
    },
    update(elapsed: number, parallaxX = 0, parallaxY = 0) {
      smoothPX += (parallaxX - smoothPX) * 0.06;
      smoothPY += (parallaxY - smoothPY) * 0.06;

      dustMat.uniforms.uTime.value = elapsed;
      dustMat.uniforms.uParallax.value.set(smoothPX, smoothPY);
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
    }
  };
}
