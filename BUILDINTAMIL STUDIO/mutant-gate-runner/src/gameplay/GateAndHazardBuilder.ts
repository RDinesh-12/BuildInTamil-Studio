import * as THREE from 'three';
import { GateOptionSpec, HazardType, StageSpec } from '../types';
import { addInkOutline, addSketchEdges, createGhibliToonMaterial } from '../art/GhibliMaterials';
import {
  createSketchGateBannerTexture,
  createWindRampTexture,
  getCobblestoneTrackTexture,
  getStoneMasonryTexture,
  getWoodTimberTexture
} from '../art/ProceduralTextures';

export interface ActiveGatePair {
  z: number;
  triggered: boolean;
  leftSpec: GateOptionSpec;
  rightSpec: GateOptionSpec;
  group: THREE.Group;
}

export interface ActiveHazard {
  z: number;
  type: HazardType;
  x: number;
  speed: number;
  width: number;
  variant?: 'glass' | 'brick';
  mesh: THREE.Group;
  spinnerPivot?: THREE.Group;
  barTipA?: THREE.Object3D;
  barTipB?: THREE.Object3D;
  pendulumBall?: THREE.Mesh;
  crusherBox?: THREE.Group;
  bonusRing?: THREE.Mesh;
  triggered?: boolean;
}

export interface ActiveCoin {
  mesh: THREE.Mesh;
  collected: boolean;
  baseY: number;
  phase: number;
}

function buildSingleGateMesh(
  spec: GateOptionSpec,
  xCenter: number,
  woodMat: THREE.Material,
  leafMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(xCenter, 0, 0);

  // Carved Torii-inspired garden timber posts
  const postGeo = new THREE.CylinderGeometry(0.14, 0.17, 3.25, 8);
  const leftPost = new THREE.Mesh(postGeo, woodMat);
  leftPost.position.set(-2.0, 1.6, 0);
  addSketchEdges(leftPost, 26);

  const rightPost = new THREE.Mesh(postGeo, woodMat);
  rightPost.position.set(2.0, 1.6, 0);
  addSketchEdges(rightPost, 26);

  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.28, 0.34), woodMat);
  topBeam.position.set(0, 3.22, 0);
  addSketchEdges(topBeam);

  const upperEave = new THREE.Mesh(new THREE.BoxGeometry(4.95, 0.16, 0.44), woodMat);
  upperEave.position.set(0, 3.44, 0);
  addSketchEdges(upperEave);

  // Small painted ivy / moss sprigs on corners
  const leafGeo = new THREE.SphereGeometry(0.24, 8, 6);
  [-2.05, 2.05].forEach((lx) => {
    const tuft = new THREE.Mesh(leafGeo, leafMat);
    tuft.position.set(lx, 3.55, 0.12);
    addInkOutline(tuft, 0.018);
    g.add(tuft);
  });

  // Hand-lettered watercolor parchment gate banner
  const panelTex = createSketchGateBannerTexture(spec.label, spec.sublabel, spec.colorHex, spec.kind);
  const panelMat = new THREE.MeshBasicMaterial({
    map: panelTex,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(3.75, 2.7), panelMat);
  panel.position.set(0, 1.68, 0);

  g.add(leftPost, rightPost, topBeam, upperEave, panel);
  return g;
}

export function buildStageTrackAndProps(
  scene: THREE.Scene,
  stage: StageSpec
): {
  trackGroup: THREE.Group;
  gates: ActiveGatePair[];
  hazards: ActiveHazard[];
  coins: ActiveCoin[];
  rampStartZ: number;
  rampEndZ: number;
  rampTopY: number;
} {
  const trackGroup = new THREE.Group();
  const trackWidth = 9.2;
  const totalLen = stage.length;

  const woodTex = getWoodTimberTexture('#9f6b41', '#5a3619');
  const woodMat = createGhibliToonMaterial({ color: 0xc28e5c, map: woodTex, hatchStrength: 0.16, rimStrength: 0.28 });
  const stoneTex = getStoneMasonryTexture('#dfd3ba', '#6fa166', 2, 1);
  const stoneMat = createGhibliToonMaterial({ color: 0xe6dac2, map: stoneTex, hatchStrength: 0.17, rimStrength: 0.22 });
  const trimCol = new THREE.Color(stage.biome.trimColor).getHex();
  const leafMat = createGhibliToonMaterial({ color: trimCol, hatchStrength: 0.12, rimStrength: 0.35 });

  // Main Hand-Inked Cobblestone Viaduct Deck
  const trackTex = getCobblestoneTrackTexture(
    stage.biome.trackColor,
    stage.biome.stripeColor,
    stage.biome.trimColor,
    totalLen
  );
  const deckMat = createGhibliToonMaterial({
    color: 0xffffff,
    map: trackTex,
    hatchStrength: 0.11,
    hatchScale: 0.45,
    rimStrength: 0.12,
    worldLock: true
  });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(trackWidth, 1.0, totalLen + 10), deckMat);
  deck.position.set(0, -0.5, -totalLen / 2 + 4);
  deck.receiveShadow = true;
  addSketchEdges(deck, 26);
  trackGroup.add(deck);

  // Stone Viaduct Side Curbs & Under-Bridge Pillars
  const curbGeo = new THREE.BoxGeometry(0.56, 0.52, totalLen + 10);
  [-trackWidth / 2 - 0.25, trackWidth / 2 + 0.25].forEach((sx) => {
    const curb = new THREE.Mesh(curbGeo, stoneMat);
    curb.position.set(sx, 0.14, -totalLen / 2 + 4);
    curb.receiveShadow = true;
    addSketchEdges(curb);
    trackGroup.add(curb);
  });

  // Supporting Viaduct Stone Piers beneath bridge
  const pierGeo = new THREE.BoxGeometry(2.0, 9.0, 2.6);
  for (let pz = -10; pz > -totalLen; pz -= 26) {
    [-3.4, 3.4].forEach((px) => {
      const pier = new THREE.Mesh(pierGeo, stoneMat);
      pier.position.set(px, -5.0, pz);
      addSketchEdges(pier);
      trackGroup.add(pier);
    });
  }

  // Painted Wind-Carved Launch Ramp
  const rampStartZ = -totalLen;
  const rampLen = 12;
  const rampEndZ = rampStartZ - rampLen;
  const rampTopY = 4.6;
  const rampGroup = new THREE.Group();
  const hyp = Math.hypot(rampLen, rampTopY);
  const slopeAngle = Math.atan2(rampTopY, rampLen);

  const rampDeckMat = createGhibliToonMaterial({
    color: 0xffffff,
    map: createWindRampTexture(),
    emissive: 0x2a454d,
    emissiveIntensity: 0.16,
    hatchStrength: 0.08,
    rimStrength: 0.35
  });
  const rampDeck = new THREE.Mesh(new THREE.BoxGeometry(trackWidth, 0.44, hyp), rampDeckMat);
  rampDeck.position.set(0, rampTopY / 2 - 0.1, rampStartZ - rampLen / 2);
  rampDeck.rotation.x = slopeAngle;
  addSketchEdges(rampDeck);
  rampGroup.add(rampDeck);

  // Carved timber & honey-gold side rails along the ramp
  const railMat = createGhibliToonMaterial({
    color: 0xf4c44e,
    map: woodTex,
    emissive: 0xd97706,
    emissiveIntensity: 0.2,
    rimStrength: 0.4
  });
  [-trackWidth / 2 - 0.24, trackWidth / 2 + 0.24].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.7, hyp), railMat);
    rail.position.set(rx, rampTopY / 2 + 0.16, rampStartZ - rampLen / 2);
    rail.rotation.x = slopeAngle;
    addSketchEdges(rail);
    rampGroup.add(rail);
  });
  trackGroup.add(rampGroup);

  // Gate Pairs
  const gates: ActiveGatePair[] = [];
  for (const pairSpec of stage.gates) {
    const pairGroup = new THREE.Group();
    pairGroup.position.set(0, 0, pairSpec.z);
    pairGroup.add(buildSingleGateMesh(pairSpec.left, -2.25, woodMat, leafMat));
    pairGroup.add(buildSingleGateMesh(pairSpec.right, 2.25, woodMat, leafMat));
    trackGroup.add(pairGroup);
    gates.push({
      z: pairSpec.z,
      triggered: false,
      leftSpec: pairSpec.left,
      rightSpec: pairSpec.right,
      group: pairGroup
    });
  }

  // Hand-Inked Interactive Obstacles
  const hazards: ActiveHazard[] = [];
  const warningRedMat = createGhibliToonMaterial({ color: 0xd64933, hatchStrength: 0.14, rimStrength: 0.35 });
  const goldAccentMat = createGhibliToonMaterial({ color: 0xf4c44e, hatchStrength: 0.1, rimStrength: 0.45 });

  for (const h of stage.hazards) {
    const hg = new THREE.Group();
    hg.position.set(h.x, 0, h.z);

    let spinnerPivot: THREE.Group | undefined;
    let barTipA: THREE.Object3D | undefined;
    let barTipB: THREE.Object3D | undefined;
    let pendulumBall: THREE.Mesh | undefined;
    let crusherBox: THREE.Group | undefined;
    let bonusRing: THREE.Mesh | undefined;

    if (h.type === 'sweeper') {
      const barWidth = h.width ?? 3.5;
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 1.35, 10), woodMat);
      hub.position.y = 0.68;
      addInkOutline(hub, 0.022);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), goldAccentMat);
      cap.position.y = 1.35;
      addInkOutline(cap, 0.02);
      hg.add(hub, cap);

      spinnerPivot = new THREE.Group();
      spinnerPivot.position.y = 0.92;
      spinnerPivot.name = 'spinner';

      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, barWidth, 10), warningRedMat);
      bar.rotation.z = Math.PI / 2;
      addInkOutline(bar, 0.022);
      spinnerPivot.add(bar);

      // Painted mallet bumper ends on tips
      [-barWidth / 2, barWidth / 2].forEach((tx) => {
        const bumper = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), goldAccentMat);
        bumper.position.set(tx, 0, 0);
        addInkOutline(bumper, 0.02);
        spinnerPivot!.add(bumper);
      });

      barTipA = new THREE.Object3D();
      barTipA.position.set(-barWidth / 2, 0, 0);
      barTipB = new THREE.Object3D();
      barTipB.position.set(barWidth / 2, 0, 0);
      spinnerPivot.add(barTipA, barTipB);
      hg.add(spinnerPivot);
    } else if (h.type === 'pendulum') {
      // Wide overhead timber archway anchored at track curbs so runners never ghost through a center pole
      const leftCol = new THREE.Mesh(new THREE.BoxGeometry(0.36, 4.85, 0.36), woodMat);
      leftCol.position.set(-4.7 - h.x, 2.42, 0);
      addSketchEdges(leftCol);
      const rightCol = new THREE.Mesh(new THREE.BoxGeometry(0.36, 4.85, 0.36), woodMat);
      rightCol.position.set(4.7 - h.x, 2.42, 0);
      addSketchEdges(rightCol);
      const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.36, 0.42), woodMat);
      crossBeam.position.set(-h.x, 4.72, 0);
      addSketchEdges(crossBeam);
      hg.add(leftCol, rightCol, crossBeam);

      const arm = new THREE.Group();
      arm.position.y = 4.6;
      arm.name = 'pendulumArm';
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.4, 8), goldAccentMat);
      rope.position.y = -1.7;
      pendulumBall = new THREE.Mesh(new THREE.SphereGeometry(0.75, 14, 12), warningRedMat);
      pendulumBall.position.y = -3.68;
      addInkOutline(pendulumBall, 0.032);
      arm.add(rope, pendulumBall);
      hg.add(arm);
    } else if (h.type === 'boost_pad') {
      const padMat = createGhibliToonMaterial({
        color: 0x4ea8a8,
        emissive: 0x2b7a78,
        emissiveIntensity: 0.45,
        rimStrength: 0.55
      });
      const pad = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 3.0), padMat);
      pad.position.y = 0.07;
      addSketchEdges(pad);
      hg.add(pad);
    } else if (h.type === 'spring_jump') {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.5, 0.25, 14), woodMat);
      base.position.y = 0.12;
      addInkOutline(base, 0.022);

      const cushion = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.2, 14), goldAccentMat);
      cushion.position.y = 0.32;
      addInkOutline(cushion, 0.022);
      hg.add(base, cushion);

      const ringMat = createGhibliToonMaterial({
        color: 0x6abf75,
        emissive: 0x3b8c47,
        emissiveIntensity: 0.35,
        rimStrength: 0.5
      });
      bonusRing = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.18, 10, 22), ringMat);
      bonusRing.position.set(0, 2.9, -4.6);
      addInkOutline(bonusRing, 0.022);
      hg.add(bonusRing);
    } else if (h.type === 'sliding_crusher') {
      crusherBox = new THREE.Group();
      const bodyMat = createGhibliToonMaterial({
        color: 0xe6a145,
        map: woodTex,
        hatchStrength: 0.18,
        rimStrength: 0.3
      });
      const body = new THREE.Mesh(new THREE.BoxGeometry(h.width ?? 2.5, 1.85, 1.1), bodyMat);
      body.position.y = 0.95;
      addSketchEdges(body, 20);

      const stripe = new THREE.Mesh(new THREE.BoxGeometry((h.width ?? 2.5) + 0.06, 0.38, 1.16), warningRedMat);
      stripe.position.y = 0.95;
      addSketchEdges(stripe);

      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfffef6 });
      const pupilMat = new THREE.MeshBasicMaterial({ color: 0x2b211b });
      [-0.45, 0.45].forEach((ex) => {
        const ew = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), eyeMat);
        ew.position.set(ex, 1.45, 0.52);
        const ep = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), pupilMat);
        ep.position.set(ex, 1.45, 0.72);
        crusherBox!.add(ew, ep);
      });
      crusherBox.add(body, stripe);
      hg.add(crusherBox);
    } else if (h.type === 'smash_wall') {
      const isGlass = h.variant !== 'brick';
      const w = h.width ?? 3.8;
      const wallMat = createGhibliToonMaterial({
        color: isGlass ? 0x7fd1e8 : 0xc97b52,
        map: isGlass ? undefined : stoneTex,
        transparent: isGlass,
        opacity: isGlass ? 0.65 : 1.0,
        hatchStrength: isGlass ? 0.05 : 0.18,
        rimStrength: isGlass ? 0.55 : 0.25
      });
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, 2.3, 0.35), wallMat);
      wall.position.y = 1.15;
      addSketchEdges(wall);
      hg.add(wall);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.26, 0.44), isGlass ? woodMat : goldAccentMat);
      cap.position.y = 2.36;
      addSketchEdges(cap);
      hg.add(cap);
    } else if (h.type === 'low_laser') {
      const w = h.width ?? 3.8;
      [-w / 2, w / 2].forEach((px) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 2.0, 10), woodMat);
        post.position.set(px, 1.0, 0);
        addInkOutline(post, 0.02);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 6), warningRedMat);
        cap.position.set(px, 2.04, 0);
        addInkOutline(cap, 0.018);
        hg.add(post, cap);
      });
      const beamMat = createGhibliToonMaterial({
        color: 0xe64833,
        emissive: 0xd9534f,
        emissiveIntensity: 0.75,
        rimStrength: 0.4
      });
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, w, 10), beamMat);
      beam.rotation.z = Math.PI / 2;
      beam.position.y = 1.38;
      hg.add(beam);
    } else if (h.type === 'barrel_cluster') {
      const barrelMat = createGhibliToonMaterial({
        color: 0xd9534f,
        map: getWoodTimberTexture('#b84a39', '#4a1d13'),
        hatchStrength: 0.16,
        rimStrength: 0.32
      });
      [
        [-0.75, 0],
        [0.75, 0],
        [0, -0.9]
      ].forEach(([bx, bz]) => {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.35, 12), barrelMat);
        b.position.set(bx, 0.68, bz);
        addInkOutline(b, 0.022);
        const r = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.16, 12), goldAccentMat);
        r.position.set(bx, 0.95, bz);
        hg.add(b, r);
      });
    }

    trackGroup.add(hg);
    hazards.push({
      z: h.z,
      type: h.type,
      x: h.x,
      speed: h.speed,
      width: h.width ?? 3.5,
      variant: h.variant,
      mesh: hg,
      spinnerPivot,
      barTipA,
      barTipB,
      pendulumBall,
      crusherBox,
      bonusRing
    });
  }

  // Hand-Inked Golden Spirit Coins
  const coins: ActiveCoin[] = [];
  const coinGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.14, 14);
  const coinMat = createGhibliToonMaterial({
    color: 0xf7c948,
    emissive: 0xb45309,
    emissiveIntensity: 0.22,
    rimStrength: 0.55,
    hatchStrength: 0.06
  });

  for (const arc of stage.coinArcs) {
    for (let i = 0; i < arc.count; i++) {
      const t = arc.count <= 1 ? 0.5 : i / (arc.count - 1);
      const cx = THREE.MathUtils.lerp(arc.xStart, arc.xEnd, t);
      const cz = THREE.MathUtils.lerp(arc.zStart, arc.zEnd, t);
      const mesh = new THREE.Mesh(coinGeo, coinMat);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(cx, 0.72, cz);
      addInkOutline(mesh, 0.022);
      trackGroup.add(mesh);
      coins.push({ mesh, collected: false, baseY: 0.72, phase: i * 0.6 });
    }
  }

  scene.add(trackGroup);
  return { trackGroup, gates, hazards, coins, rampStartZ, rampEndZ, rampTopY };
}
