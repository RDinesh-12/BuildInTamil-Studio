import * as THREE from 'three';
import { StageBiome } from '../types';
import { addInkOutline, addSketchEdges, createGhibliToonMaterial } from '../art/GhibliMaterials';
import { getWatercolorWashTexture, getWoodTimberTexture } from '../art/ProceduralTextures';

interface Spectator {
  group: THREE.Group;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  baseY: number;
  phase: number;
}

interface Balloon {
  group: THREE.Group;
  baseX: number;
  baseY: number;
  phase: number;
}

interface AmbientDrift {
  mesh: THREE.Mesh;
  baseX: number;
  baseY: number;
  baseZ: number;
  speedY: number;
  swayPhase: number;
}

interface ConfettiPiece {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  rotSpeed: THREE.Vector3;
  life: number;
}

const SPECTATOR_COLORS = [0x5ca96c, 0xe9b44c, 0xd96b70, 0x457b9d, 0xd97724, 0x8d6aa8];
const CONFETTI_COLORS = [0xf4c44e, 0x62a87c, 0xd96b70, 0x4ea8a8, 0xfff8e7, 0xd97724];

interface BiomeSceneryPalette {
  hillBase: string;
  hillWash: string;
  treeCanopy: number;
  treeAlt: number;
  driftHex: number;
  isStarlight: boolean;
}

function resolveSceneryPalette(biome: StageBiome): BiomeSceneryPalette {
  const n = biome.name.toLowerCase();
  if (n.includes('sakura') || n.includes('blossom')) {
    return {
      hillBase: '#87b079',
      hillWash: '#b6d49f',
      treeCanopy: 0xf4a0b9,
      treeAlt: 0xfad2df,
      driftHex: 0xfbcfe8,
      isStarlight: false
    };
  }
  if (n.includes('autumn') || n.includes('amber')) {
    return {
      hillBase: '#c28749',
      hillWash: '#e5b265',
      treeCanopy: 0xdf7b33,
      treeAlt: 0xf1b448,
      driftHex: 0xfbbf24,
      isStarlight: false
    };
  }
  if (n.includes('starlight') || n.includes('lantern')) {
    return {
      hillBase: '#4c5f6e',
      hillWash: '#6b8091',
      treeCanopy: 0x3b6e6c,
      treeAlt: 0x52887d,
      driftHex: 0xfde047,
      isStarlight: true
    };
  }
  return {
    hillBase: '#75aa66',
    hillWash: '#a2ce82',
    treeCanopy: 0x56965d,
    treeAlt: 0x7cb86e,
    driftHex: 0xfff7dc,
    isStarlight: false
  };
}

/**
 * Animated Ghibli-inspired storybook environment:
 * Rolling painted meadow hills, swaying hilltop windmills, instanced foliage,
 * cumulus clouds, festival bunting stands with cheering villagers, hot-air balloons,
 * drifting blossom petals/dandelions/fireflies, and confetti bursts.
 */
export class CheerEnvironment {
  public readonly group = new THREE.Group();
  private readonly spectators: Spectator[] = [];
  private readonly balloons: Balloon[] = [];
  private readonly pinwheels: THREE.Group[] = [];
  private readonly windmillSails: THREE.Group[] = [];
  private readonly clouds: Array<{ group: THREE.Group; baseX: number; phase: number }> = [];
  private readonly buntingFlags: THREE.Mesh[] = [];
  private readonly ambientDrifts: AmbientDrift[] = [];
  private readonly confetti: ConfettiPiece[] = [];
  private readonly disposables: Array<{ dispose: () => void }> = [];
  private cheerBoostTimer = 0;

  private readonly specGeo = new THREE.CapsuleGeometry(0.22, 0.34, 4, 8);
  private readonly armGeo = new THREE.CapsuleGeometry(0.055, 0.24, 4, 6);
  private readonly hatGeo = new THREE.ConeGeometry(0.32, 0.14, 10);
  private readonly confettiGeo = new THREE.PlaneGeometry(0.28, 0.16);
  private readonly woodMat: THREE.MeshToonMaterial;
  private readonly creamMat: THREE.MeshToonMaterial;

  constructor(
    private readonly scene: THREE.Scene,
    trackLength: number,
    rampEndZ: number,
    biome: StageBiome
  ) {
    const pal = resolveSceneryPalette(biome);
    this.woodMat = this.track(
      createGhibliToonMaterial({
        color: 0xa67449,
        map: getWoodTimberTexture('#9c683d', '#5c381a'),
        hatchStrength: 0.16,
        rimStrength: 0.24
      })
    );
    this.creamMat = this.track(
      createGhibliToonMaterial({
        color: 0xf7f1e1,
        hatchStrength: 0.1,
        rimStrength: 0.35
      })
    );

    this.buildValleyHills(trackLength, rampEndZ, pal);
    this.buildInstancedTrees(trackLength, rampEndZ, pal);
    this.buildWindmills(trackLength, pal);
    this.buildCumulusClouds(trackLength);
    this.buildTrackStands(trackLength);
    this.buildArenaStands(rampEndZ);
    this.buildSkyBalloons(trackLength);
    this.buildRampPinwheels(rampEndZ);
    this.buildAmbientDrifts(trackLength, pal);

    this.scene.add(this.group);
  }

  private track<T extends { dispose: () => void }>(res: T): T {
    this.disposables.push(res);
    return res;
  }

  private buildValleyHills(trackLength: number, rampEndZ: number, pal: BiomeSceneryPalette): void {
    const totalSpan = trackLength + 120;
    const midZ = (rampEndZ - 55) * 0.5 + 10;

    // Wide painted valley floor under bridge piers + lush distant horizon floor
    const floorGeo = this.track(new THREE.PlaneGeometry(240, totalSpan + 90, 28, 36));
    floorGeo.rotateX(-Math.PI / 2);

    const posAttr = floorGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i) + midZ;
      const absX = Math.abs(x);

      // Keep valley basin depressed under track & courtyard plaza so ground never intersects play surface!
      if (absX < 20) {
        posAttr.setY(i, -6.5);
      } else {
        const rise = Math.min(1, (absX - 20) / 30);
        const hillWave =
          Math.sin(z * 0.055 + (x > 0 ? 0.8 : 2.1)) * 3.8 +
          Math.cos(absX * 0.12) * 2.4 +
          rise * 8.5;
        posAttr.setY(i, -6.5 + rise * (4.8 + hillWave));
      }
    }
    floorGeo.computeVertexNormals();

    const hillMat = this.track(
      createGhibliToonMaterial({
        color: 0xffffff,
        map: getWatercolorWashTexture(pal.hillBase, pal.hillWash, 8, 12),
        hatchStrength: 0.16,
        hatchScale: 0.25,
        rimStrength: 0.18,
        worldLock: true
      })
    );
    const valleyMesh = new THREE.Mesh(floorGeo, hillMat);
    valleyMesh.position.set(0, 0, midZ);
    valleyMesh.receiveShadow = true;
    this.group.add(valleyMesh);
  }

  private buildInstancedTrees(trackLength: number, rampEndZ: number, pal: BiomeSceneryPalette): void {
    const spots: Array<{ x: number; y: number; z: number; s: number; alt: boolean }> = [];
    for (let z = 6; z > rampEndZ - 55; z -= 11.5) {
      [-1, 1].forEach((side, sIdx) => {
        const idx = Math.abs(Math.round(z)) + sIdx * 7;
        const dist = 22.5 + (idx % 5) * 3.8;
        const x = side * dist;
        const rise = Math.min(1, (dist - 20) / 30);
        const y = -6.5 + rise * (4.8 + Math.sin(z * 0.055 + (x > 0 ? 0.8 : 2.1)) * 3.8 + Math.cos(dist * 0.12) * 2.4 + rise * 8.5) - 0.5;
        spots.push({
          x,
          y,
          z: z + ((idx % 3) - 1) * 2.2,
          s: 0.9 + (idx % 4) * 0.28,
          alt: idx % 2 === 0
        });
      });
    }

    const trunkGeo = this.track(new THREE.CylinderGeometry(0.32, 0.48, 2.8, 7));
    const canopyGeo = this.track(new THREE.IcosahedronGeometry(1.75, 1));
    const crownTopGeo = this.track(new THREE.IcosahedronGeometry(1.3, 1));

    const trunkMat = this.track(
      createGhibliToonMaterial({ color: 0x7c5032, hatchStrength: 0.18, rimStrength: 0.2 })
    );
    const canopyMatA = this.track(
      createGhibliToonMaterial({ color: pal.treeCanopy, hatchStrength: 0.15, rimStrength: 0.35 })
    );
    const canopyMatB = this.track(
      createGhibliToonMaterial({ color: pal.treeAlt, hatchStrength: 0.15, rimStrength: 0.35 })
    );

    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, spots.length);
    const listA = spots.filter((s) => !s.alt);
    const listB = spots.filter((s) => s.alt);
    const crownsA = new THREE.InstancedMesh(canopyGeo, canopyMatA, Math.max(1, listA.length));
    const crownsB = new THREE.InstancedMesh(crownTopGeo, canopyMatB, Math.max(1, listB.length));

    const dummy = new THREE.Object3D();
    spots.forEach((sp, i) => {
      dummy.position.set(sp.x, sp.y + 1.3 * sp.s, sp.z);
      dummy.scale.setScalar(sp.s);
      dummy.rotation.y = (i * 1.1) % (Math.PI * 2);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);
    });

    listA.forEach((sp, i) => {
      dummy.position.set(sp.x, sp.y + 3.4 * sp.s, sp.z);
      dummy.scale.set(sp.s * 1.15, sp.s * 0.95, sp.s * 1.15);
      dummy.rotation.y = i * 0.8;
      dummy.updateMatrix();
      crownsA.setMatrixAt(i, dummy.matrix);
    });

    listB.forEach((sp, i) => {
      dummy.position.set(sp.x, sp.y + 3.2 * sp.s, sp.z);
      dummy.scale.set(sp.s * 1.25, sp.s * 1.0, sp.s * 1.25);
      dummy.rotation.y = i * 1.2;
      dummy.updateMatrix();
      crownsB.setMatrixAt(i, dummy.matrix);
    });

    this.group.add(trunks, crownsA, crownsB);
    void trackLength;
  }

  private buildWindmills(trackLength: number, pal: BiomeSceneryPalette): void {
    const roofMat = this.track(
      createGhibliToonMaterial({
        color: pal.isStarlight ? 0x45588c : 0xc9523b,
        hatchStrength: 0.16,
        rimStrength: 0.35
      })
    );

    const towerGeo = this.track(new THREE.CylinderGeometry(1.15, 1.55, 6.2, 10));
    const roofGeo = this.track(new THREE.ConeGeometry(1.65, 2.2, 10));
    const sailGeo = this.track(new THREE.BoxGeometry(0.62, 3.2, 0.08));

    for (let i = 0; i < 3; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const wx = side * (25 + (i % 2) * 5);
      const wz = -24 - i * Math.max(24, trackLength / 3.4);
      const wy = -2.2;

      const wm = new THREE.Group();
      wm.position.set(wx, wy, wz);
      wm.rotation.y = side * -0.35;

      const body = new THREE.Mesh(towerGeo, this.creamMat);
      body.position.y = 3.1;
      addInkOutline(body, 0.045);

      const roof = new THREE.Mesh(roofGeo, roofMat);
      roof.position.y = 7.2;
      addInkOutline(roof, 0.04);

      const sails = new THREE.Group();
      sails.position.set(0, 5.4, 1.32);
      for (let b = 0; b < 4; b++) {
        const ang = (b * Math.PI) / 2;
        const blade = new THREE.Mesh(sailGeo, this.creamMat);
        blade.position.set(Math.cos(ang) * 1.75, Math.sin(ang) * 1.75, 0);
        blade.rotation.z = ang + Math.PI / 2;
        addSketchEdges(blade);
        sails.add(blade);
      }

      wm.add(body, roof, sails);
      this.group.add(wm);
      this.windmillSails.push(sails);
    }
  }

  private buildCumulusClouds(trackLength: number): void {
    const cloudMat = this.track(
      createGhibliToonMaterial({
        color: 0xfffef8,
        shadowTint: 0xc8c4e8,
        hatchStrength: 0.08,
        rimStrength: 0.45
      })
    );
    const puffGeo = this.track(new THREE.SphereGeometry(1, 12, 10));

    for (let i = 0; i < 12; i++) {
      const cg = new THREE.Group();
      const side = i % 2 === 0 ? -1 : 1;
      const bx = side * (18 + (i % 4) * 7.5);
      const by = 11 + (i % 3) * 4.2;
      const bz = -6 - i * ((trackLength + 45) / 11);

      const layout = [
        [0, 0.35, 0, 2.7],
        [-2.0, -0.1, 0.2, 2.05],
        [2.05, -0.05, -0.15, 2.15],
        [-0.9, -0.45, 0.9, 1.55]
      ];
      layout.forEach(([px, py, pz, s]) => {
        const puff = new THREE.Mesh(puffGeo, cloudMat);
        puff.position.set(px, py, pz);
        puff.scale.set(s * 1.15, s * 0.85, s);
        addInkOutline(puff, 0.025, 0x736b7c);
        cg.add(puff);
      });

      cg.position.set(bx, by, bz);
      this.group.add(cg);
      this.clouds.push({ group: cg, baseX: bx, phase: i * 0.9 });
    }
  }

  private createSpectator(x: number, y: number, z: number, faceTowardCenter: number, idx: number): void {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = faceTowardCenter > 0 ? Math.PI / 2 : -Math.PI / 2;

    const col = SPECTATOR_COLORS[idx % SPECTATOR_COLORS.length];
    const mat = this.track(createGhibliToonMaterial({ color: col, hatchStrength: 0.14, rimStrength: 0.35 }));
    const headMat = this.track(createGhibliToonMaterial({ color: 0xf9edd4, hatchStrength: 0.08, rimStrength: 0.35 }));
    const hatMat = this.track(createGhibliToonMaterial({ color: 0xe6c373, hatchStrength: 0.12 }));

    const body = new THREE.Mesh(this.specGeo, mat);
    body.position.y = 0.4;
    addInkOutline(body, 0.018);
    g.add(body);

    const head = new THREE.Mesh(this.track(new THREE.SphereGeometry(0.21, 10, 8)), headMat);
    head.position.y = 0.84;
    addInkOutline(head, 0.016);
    g.add(head);

    if (idx % 2 === 0) {
      const hat = new THREE.Mesh(this.hatGeo, hatMat);
      hat.position.y = 1.02;
      addInkOutline(hat, 0.014);
      g.add(hat);
    }

    const leftArm = new THREE.Mesh(this.armGeo, mat);
    leftArm.position.set(-0.28, 0.65, 0);
    const rightArm = new THREE.Mesh(this.armGeo, mat);
    rightArm.position.set(0.28, 0.65, 0);
    g.add(leftArm, rightArm);

    this.group.add(g);
    this.spectators.push({
      group: g,
      leftArm,
      rightArm,
      baseY: y,
      phase: idx * 0.75
    });
  }

  private addBuntingLine(x: number, y: number, zStart: number, zEnd: number): void {
    const flagGeo = this.track(new THREE.ConeGeometry(0.28, 0.46, 3));
    const count = Math.max(4, Math.floor(Math.abs(zEnd - zStart) / 2.2));
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const fz = THREE.MathUtils.lerp(zStart, zEnd, t);
      const col = SPECTATOR_COLORS[i % SPECTATOR_COLORS.length];
      const mat = this.track(createGhibliToonMaterial({ color: col, rimStrength: 0.4 }));
      const flag = new THREE.Mesh(flagGeo, mat);
      flag.rotation.z = Math.PI;
      flag.position.set(x, y - Math.sin(t * Math.PI) * 0.35, fz);
      this.group.add(flag);
      this.buntingFlags.push(flag);
    }
  }

  private buildTrackStands(trackLength: number): void {
    const standGeo = this.track(new THREE.BoxGeometry(2.8, 1.4, 14));
    const railGeo = this.track(new THREE.BoxGeometry(2.95, 0.22, 14.3));

    for (let z = -22; z > -trackLength + 16; z -= 34) {
      [-7.4, 7.4].forEach((sx, sideIdx) => {
        const stand = new THREE.Mesh(standGeo, this.woodMat);
        stand.position.set(sx, 0.2, z);
        addSketchEdges(stand);
        this.group.add(stand);

        const trim = new THREE.Mesh(railGeo, this.creamMat);
        trim.position.set(sx, 0.96, z);
        addSketchEdges(trim);
        this.group.add(trim);

        this.addBuntingLine(sx + (sx < 0 ? 1.2 : -1.2), 2.35, z - 6.5, z + 6.5);

        for (let i = 0; i < 6; i++) {
          const sz = z - 5 + i * 2.0;
          this.createSpectator(sx + (sx < 0 ? 0.3 : -0.3), 1.06, sz, -sx, i + sideIdx * 3);
        }
      });
    }
  }

  private buildArenaStands(rampEndZ: number): void {
    const standGeo = this.track(new THREE.BoxGeometry(3.2, 1.8, 38));
    const trimGeo = this.track(new THREE.BoxGeometry(3.35, 0.28, 38.3));

    [-11.8, 11.8].forEach((sx, sideIdx) => {
      const stand = new THREE.Mesh(standGeo, this.woodMat);
      stand.position.set(sx, 0.4, rampEndZ - 22);
      addSketchEdges(stand);
      this.group.add(stand);

      const trim = new THREE.Mesh(trimGeo, this.creamMat);
      trim.position.set(sx, 1.36, rampEndZ - 22);
      addSketchEdges(trim);
      this.group.add(trim);

      this.addBuntingLine(sx + (sx < 0 ? 1.3 : -1.3), 2.85, rampEndZ - 40, rampEndZ - 4);

      for (let i = 0; i < 12; i++) {
        const sz = rampEndZ - 6 - i * 2.9;
        this.createSpectator(sx + (sx < 0 ? 0.4 : -0.4), 1.5, sz, -sx, i + sideIdx * 5);
      }
    });
  }

  private buildSkyBalloons(trackLength: number): void {
    const colors = [0xd96b70, 0x4ea8a8, 0xf4c44e, 0x62a87c];
    const domeGeo = this.track(new THREE.SphereGeometry(2.2, 14, 12));
    const bandGeo = this.track(new THREE.TorusGeometry(2.22, 0.14, 6, 18));
    const basketGeo = this.track(new THREE.BoxGeometry(0.95, 0.72, 0.95));

    for (let i = 0; i < 5; i++) {
      const bg = new THREE.Group();
      const bx = (i % 2 === 0 ? -1 : 1) * (15 + (i % 3) * 4.5);
      const by = 11 + (i % 3) * 3.5;
      const bz = -15 - i * (trackLength / 4.5);

      const domeMat = this.track(
        createGhibliToonMaterial({ color: colors[i % colors.length], hatchStrength: 0.14, rimStrength: 0.42 })
      );
      const dome = new THREE.Mesh(domeGeo, domeMat);
      dome.scale.set(1, 1.22, 1);
      addInkOutline(dome, 0.045);
      bg.add(dome);

      const band = new THREE.Mesh(bandGeo, this.creamMat);
      band.rotation.x = Math.PI / 2;
      bg.add(band);

      const basket = new THREE.Mesh(basketGeo, this.woodMat);
      basket.position.y = -3.15;
      addSketchEdges(basket);
      bg.add(basket);

      bg.position.set(bx, by, bz);
      this.group.add(bg);
      this.balloons.push({ group: bg, baseX: bx, baseY: by, phase: i * 1.4 });
    }
  }

  private buildRampPinwheels(rampEndZ: number): void {
    const poleGeo = this.track(new THREE.CylinderGeometry(0.22, 0.28, 5.5, 10));
    const bladeGeo = this.track(new THREE.BoxGeometry(0.45, 1.65, 0.12));
    const bladeColors = [0xf4c44e, 0x4ea8a8, 0xd96b70, 0x62a87c];

    [-5.4, 5.4].forEach((px) => {
      const pole = new THREE.Mesh(poleGeo, this.woodMat);
      pole.position.set(px, 2.75, rampEndZ);
      addSketchEdges(pole);
      this.group.add(pole);

      const wheel = new THREE.Group();
      wheel.position.set(px, 5.5, rampEndZ);
      for (let b = 0; b < 4; b++) {
        const mat = this.track(createGhibliToonMaterial({ color: bladeColors[b], rimStrength: 0.45 }));
        const blade = new THREE.Mesh(bladeGeo, mat);
        const angle = (b * Math.PI) / 2;
        blade.position.set(Math.cos(angle) * 0.85, Math.sin(angle) * 0.85, 0);
        blade.rotation.z = angle + Math.PI / 2;
        addSketchEdges(blade);
        wheel.add(blade);
      }
      this.group.add(wheel);
      this.pinwheels.push(wheel);
    });
  }

  private buildAmbientDrifts(trackLength: number, pal: BiomeSceneryPalette): void {
    const geo = this.track(new THREE.CircleGeometry(pal.isStarlight ? 0.14 : 0.12, 6));
    const mat = this.track(
      new THREE.MeshBasicMaterial({
        color: pal.driftHex,
        transparent: true,
        opacity: pal.isStarlight ? 0.85 : 0.72,
        side: THREE.DoubleSide
      })
    );

    for (let i = 0; i < 42; i++) {
      const mesh = new THREE.Mesh(geo, mat);
      const bx = (Math.random() - 0.5) * 26;
      const by = 0.8 + Math.random() * 8.5;
      const bz = -Math.random() * (trackLength + 30);
      mesh.position.set(bx, by, bz);
      mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      this.group.add(mesh);
      this.ambientDrifts.push({
        mesh,
        baseX: bx,
        baseY: by,
        baseZ: bz,
        speedY: pal.isStarlight ? 0.4 : 0.75,
        swayPhase: i * 0.65
      });
    }
  }

  public triggerCheer(duration = 2.0): void {
    this.cheerBoostTimer = Math.max(this.cheerBoostTimer, duration);
  }

  public spawnConfettiBurst(origin: THREE.Vector3, count = 36): void {
    for (let i = 0; i < count; i++) {
      const col = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      const mat = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(this.confettiGeo, mat);
      mesh.position.copy(origin).add(new THREE.Vector3((Math.random() - 0.5) * 3, Math.random() * 1.5, (Math.random() - 0.5) * 2));
      this.group.add(mesh);

      this.confetti.push({
        mesh,
        vel: new THREE.Vector3((Math.random() - 0.5) * 14, 7 + Math.random() * 11, (Math.random() - 0.5) * 12),
        rotSpeed: new THREE.Vector3(Math.random() * 12, Math.random() * 12, Math.random() * 12),
        life: 1.8 + Math.random() * 0.6
      });
    }
  }

  public update(time: number, dt: number): void {
    if (this.cheerBoostTimer > 0) {
      this.cheerBoostTimer -= dt;
    }
    const excited = this.cheerBoostTimer > 0;
    const freq = excited ? 11.5 : 4.2;
    const amp = excited ? 0.52 : 0.14;

    for (const s of this.spectators) {
      const wave = Math.abs(Math.sin(time * freq + s.phase));
      s.group.position.y = s.baseY + wave * amp;
      const armWave = Math.sin(time * freq * 1.2 + s.phase) * (excited ? 0.65 : 0.22);
      s.leftArm.rotation.z = (excited ? 2.4 : 1.7) + armWave;
      s.rightArm.rotation.z = -(excited ? 2.4 : 1.7) - armWave;
    }

    for (const b of this.balloons) {
      b.group.position.y = b.baseY + Math.sin(time * 0.9 + b.phase) * 0.9;
      b.group.position.x = b.baseX + Math.cos(time * 0.45 + b.phase) * 0.8;
      b.group.rotation.y = Math.sin(time * 0.4 + b.phase) * 0.25;
    }

    for (const pw of this.pinwheels) {
      pw.rotation.z += (excited ? 6.5 : 2.2) * dt;
    }

    for (const wm of this.windmillSails) {
      wm.rotation.z += 0.85 * dt;
    }

    for (const cl of this.clouds) {
      cl.group.position.x = cl.baseX + Math.sin(time * 0.16 + cl.phase) * 1.8;
    }

    for (let i = 0; i < this.buntingFlags.length; i++) {
      this.buntingFlags[i].rotation.x = Math.sin(time * (excited ? 9.0 : 3.2) + i * 0.5) * 0.28;
    }

    for (const d of this.ambientDrifts) {
      const t = time * d.speedY + d.swayPhase;
      d.mesh.position.x = d.baseX + Math.sin(t * 1.2) * 1.6;
      d.mesh.position.y = d.baseY + Math.cos(t * 0.9) * 0.9;
      d.mesh.rotation.z += 1.4 * dt;
      d.mesh.rotation.x += 0.9 * dt;
    }

    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.life -= dt;
      c.vel.y -= 13 * dt;
      c.vel.x *= Math.pow(0.55, dt);
      c.mesh.position.addScaledVector(c.vel, dt);
      c.mesh.rotation.x += c.rotSpeed.x * dt;
      c.mesh.rotation.y += c.rotSpeed.y * dt;
      c.mesh.rotation.z += c.rotSpeed.z * dt;
      if (c.life <= 0) {
        this.group.remove(c.mesh);
        (c.mesh.material as THREE.Material).dispose();
        this.confetti.splice(i, 1);
      }
    }
  }

  public dispose(): void {
    this.scene.remove(this.group);
    this.confetti.forEach((c) => (c.mesh.material as THREE.Material).dispose());
    this.disposables.forEach((d) => d.dispose());
    this.specGeo.dispose();
    this.armGeo.dispose();
    this.hatGeo.dispose();
    this.confettiGeo.dispose();
  }
}
