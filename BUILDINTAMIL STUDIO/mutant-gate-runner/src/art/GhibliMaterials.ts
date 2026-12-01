import * as THREE from 'three';

export interface GhibliToonOptions {
  color: number;
  map?: THREE.Texture;
  emissive?: number;
  emissiveIntensity?: number;
  shadowTint?: number;
  rimColor?: number;
  rimStrength?: number;
  hatchStrength?: number;
  hatchScale?: number;
  worldLock?: boolean;
  steps?: 3 | 4;
  transparent?: boolean;
  opacity?: number;
  side?: THREE.Side;
}

const gradientCache = new Map<number, THREE.DataTexture>();
const inkMatCache = new Map<string, THREE.ShaderMaterial>();
let sharedSketchLineMat: THREE.LineBasicMaterial | null = null;

/**
 * Generates a crisp 3- or 4-band stepped gradient map for Studio Ghibli cel-shading.
 * Uses warm highlight plateaus and vibrant mid-tones without muddy linear falloff.
 */
export function getCelGradientMap(steps: 3 | 4 = 3): THREE.DataTexture {
  const hit = gradientCache.get(steps);
  if (hit) return hit;

  const palette = steps === 4 ? [82, 146, 212, 255] : [96, 178, 255];
  const data = new Uint8Array(palette.length * 4);
  for (let i = 0; i < palette.length; i++) {
    const v = palette[i];
    data[i * 4 + 0] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }

  const tex = new THREE.DataTexture(data, palette.length, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  gradientCache.set(steps, tex);
  return tex;
}

/**
 * Builds a Ghibli-inspired toon material with:
 * - Stepped watercolor cel-shading
 * - Chromatic shadow tint (cool lavender/plum instead of muddy grey)
 * - 2B graphite pencil cross-hatching inside shadow zones
 * - Golden-hour backlit Fresnel rim glow
 */
export function createGhibliToonMaterial(opts: GhibliToonOptions): THREE.MeshToonMaterial {
  const mat = new THREE.MeshToonMaterial({
    color: opts.color,
    gradientMap: getCelGradientMap(opts.steps ?? 3),
    map: opts.map ?? null,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 1,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide
  });

  const shadowTint = new THREE.Color(opts.shadowTint ?? 0xb8b2d8);
  const rimColor = new THREE.Color(opts.rimColor ?? 0xfff5cc);
  const rimStrength = opts.rimStrength ?? 0.34;
  const hatchStrength = opts.hatchStrength ?? 0.17;
  const hatchScale = opts.hatchScale ?? 5.5;
  const worldLock = opts.worldLock ? 1.0 : 0.0;

  mat.customProgramCacheKey = () => 'ghibli-toon-pencil-v2';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uShadowTint = { value: shadowTint };
    shader.uniforms.uRimColor = { value: rimColor };
    shader.uniforms.uRimStrength = { value: rimStrength };
    shader.uniforms.uHatchStrength = { value: hatchStrength };
    shader.uniforms.uHatchScale = { value: hatchScale };
    shader.uniforms.uWorldLock = { value: worldLock };
    mat.userData.ghibliUniforms = shader.uniforms;

    shader.vertexShader = shader.vertexShader
      .replace(
        'void main() {',
        `varying vec3 vSketchLocalPos;
varying vec3 vSketchWorldPos;
void main() {`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
vSketchLocalPos = transformed;
vec4 ghibliWp = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  ghibliWp = instanceMatrix * ghibliWp;
#endif
ghibliWp = modelMatrix * ghibliWp;
vSketchWorldPos = ghibliWp.xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <fog_pars_fragment>',
        `#include <fog_pars_fragment>
varying vec3 vSketchLocalPos;
varying vec3 vSketchWorldPos;
uniform vec3 uShadowTint;
uniform vec3 uRimColor;
uniform float uRimStrength;
uniform float uHatchStrength;
uniform float uHatchScale;
uniform float uWorldLock;`
      )
      .replace(
        'vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;',
        `float albedoLum = max( dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) ), 0.06 );
float sunFactor = dot( reflectedLight.directDiffuse, vec3( 0.299, 0.587, 0.114 ) ) / albedoLum;
float ghibliShadowZone = smoothstep( 0.28, 0.04, sunFactor );

vec3 ghibliLit = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
vec3 ghibliShadow = (reflectedLight.indirectDiffuse * 0.92 + diffuseColor.rgb * 0.18) * uShadowTint;
vec3 shadowedBase = mix( ghibliLit, ghibliShadow, ghibliShadowZone * 0.58 );

vec3 sketchP = (uWorldLock > 0.5 ? vSketchWorldPos : vSketchLocalPos) * uHatchScale;
float hatchA = smoothstep( 0.56, 0.90, sin( (sketchP.x + sketchP.y + sketchP.z * 0.55) * 6.2831 ) );
float hatchB = smoothstep( 0.64, 0.94, sin( (sketchP.x - sketchP.y + sketchP.z * 0.55) * 6.2831 ) );
float coreDark = smoothstep( 0.12, 0.01, sunFactor );
float pencilMask = max( hatchA * ghibliShadowZone, hatchB * coreDark * 0.8 );
shadowedBase *= (1.0 - pencilMask * uHatchStrength);

vec3 ghibliViewDir = normalize( vViewPosition );
float ghibliRim = pow( clamp( 1.0 - abs( dot( normal, ghibliViewDir ) ), 0.0, 1.0 ), 3.2 );
float rimMask = ghibliRim * smoothstep( 0.03, 0.32, sunFactor + 0.1 );
vec3 rimGlow = uRimColor * rimMask * uRimStrength;

vec3 outgoingLight = shadowedBase + rimGlow + totalEmissiveRadiance;`
      );
  };

  return mat;
}

/**
 * Inverted-hull warm charcoal ink outline shader with subtle hand-drawn nib variation
 * and full Three.js exponential horizon fog integration.
 */
export function getInkOutlineMaterial(thickness = 0.026, inkHex = 0x2a211b): THREE.ShaderMaterial {
  const key = `${thickness.toFixed(4)}:${inkHex}`;
  const hit = inkMatCache.get(key);
  if (hit) return hit;

  const mat = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uInkColor: { value: new THREE.Color(inkHex) },
        uThickness: { value: thickness }
      }
    ]),
    vertexShader: `
      uniform float uThickness;
      #include <fog_pars_vertex>
      void main() {
        float nib = 1.0 + 0.18 * sin(position.x * 17.0 + position.y * 23.0 + position.z * 19.0);
        vec3 extruded = position + normalize(normal) * (uThickness * nib);
        vec4 mvPosition = vec4(extruded, 1.0);
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
        #endif
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }
    `,
    fragmentShader: `
      uniform vec3 uInkColor;
      #include <fog_pars_fragment>
      void main() {
        gl_FragColor = vec4(uInkColor, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `,
    side: THREE.BackSide,
    fog: true,
    depthWrite: true
  });

  inkMatCache.set(key, mat);
  return mat;
}

/**
 * Adds a seamless inverted-hull charcoal ink shell around an organic mesh (characters, clouds, trees).
 */
export function addInkOutline(mesh: THREE.Mesh, thickness = 0.024, inkHex = 0x2a211b): THREE.Mesh {
  const outline = new THREE.Mesh(mesh.geometry, getInkOutlineMaterial(thickness, inkHex));
  outline.castShadow = false;
  outline.receiveShadow = false;
  outline.renderOrder = -1;
  mesh.add(outline);
  return outline;
}

export function getSketchEdgeLineMaterial(): THREE.LineBasicMaterial {
  if (!sharedSketchLineMat) {
    sharedSketchLineMat = new THREE.LineBasicMaterial({
      color: 0x2b211b,
      transparent: true,
      opacity: 0.65
    });
  }
  return sharedSketchLineMat;
}

/**
 * Adds crisp hand-inked architectural creases around hard-edged wood or stone geometry.
 */
export function addSketchEdges(mesh: THREE.Mesh, thresholdAngle = 24): THREE.LineSegments {
  const edges = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle);
  const lines = new THREE.LineSegments(edges, getSketchEdgeLineMaterial());
  lines.scale.setScalar(1.003);
  mesh.add(lines);
  return lines;
}
