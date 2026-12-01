import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { StageSpec } from '../types';
import { addInkOutline, addSketchEdges, createGhibliToonMaterial } from '../art/GhibliMaterials';
import {
  createArenaCourtyardTexture,
  createMultiplierBannerTexture,
  getStoneMasonryTexture,
  getWoodTimberTexture
} from '../art/ProceduralTextures';

export interface DestructibleProp {
  kind: 'block' | 'pin' | 'barrel' | 'glass';
  body: CANNON.Body;
  mesh: THREE.Mesh;
  scored: boolean;
  exploded: boolean;
  startPos: THREE.Vector3;
  value: number;
}

export interface MultiplierBucket {
  zMin: number;
  zMax: number;
  multiplier: number;
}

interface BurstParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
}

function createKokeshiPinGeo(sx: number, sy: number): THREE.LatheGeometry {
  const r = sx * 0.48;
  const h = sy;
  const pts = [
    new THREE.Vector2(0.01, -h * 0.5),
    new THREE.Vector2(r * 0.85, -h * 0.5),
    new THREE.Vector2(r * 1.0, -h * 0.12),
    new THREE.Vector2(r * 0.62, h * 0.15),
    new THREE.Vector2(r * 0.78, h * 0.36),
    new THREE.Vector2(r * 0.42, h * 0.48),
    new THREE.Vector2(0.01, h * 0.5)
  ];
  return new THREE.LatheGeometry(pts, 12);
}

export class TowerArena {
  public readonly group = new THREE.Group();
  public readonly props: DestructibleProp[] = [];
  public readonly buckets: MultiplierBucket[] = [];
  private readonly groundBodies: CANNON.Body[] = [];
  private readonly particles: BurstParticle[] = [];
  private readonly arenaGeos: THREE.BufferGeometry[] = [];
  private readonly arenaMats: THREE.Material[] = [];
  private readonly particleGeo = new THREE.SphereGeometry(0.35, 10, 8);

  public totalPossibleScore = 1;
  public currentTowerPoints = 0;
  public readonly isBossStage: boolean;
  public bossDefeated = false;

  private bossTorsoBody: CANNON.Body | null = null;
  private bossHeadBody: CANNON.Body | null = null;
  private bossNeckConstraint: CANNON.PointToPointConstraint | null = null;
  private bossTorsoGroup: THREE.Group | null = null;
  private bossHeadGroup: THREE.Group | null = null;
  private bossStartPos = new THREE.Vector3();

  constructor(
    private readonly scene: THREE.Scene,
    private readonly world: CANNON.World,
    private readonly propMaterial: CANNON.Material,
    rampEndZ: number,
    stage: StageSpec
  ) {
    this.isBossStage = stage.stageNumber % 3 === 0;
    this.buildArenaFloor(rampEndZ);
    this.buildTower(rampEndZ, stage);
    if (this.isBossStage) {
      this.buildBoss(rampEndZ);
    }
    this.scene.add(this.group);
  }

  private trackGeo<T extends THREE.BufferGeometry>(g: T): T {
    this.arenaGeos.push(g);
    return g;
  }

  private trackMat<T extends THREE.Material>(m: T): T {
    this.arenaMats.push(m);
    return m;
  }

  private buildArenaFloor(rampEndZ: number): void {
    const landingZ = rampEndZ - 26;

    // Wide physics landing floor
    const floorShape = new CANNON.Box(new CANNON.Vec3(18, 0.5, 36));
    const floorBody = new CANNON.Body({ mass: 0, material: this.propMaterial });
    floorBody.addShape(floorShape);
    floorBody.position.set(0, -0.5, landingZ);
    this.world.addBody(floorBody);
    this.groundBodies.push(floorBody);

    const floorGeo = this.trackGeo(new THREE.BoxGeometry(36, 1, 72));
    const floorMat = this.trackMat(
      createGhibliToonMaterial({
        color: 0xf4ecd8,
        map: createArenaCourtyardTexture(),
        hatchStrength: 0.12,
        hatchScale: 0.45,
        rimStrength: 0.14,
        worldLock: true
      })
    );
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.set(0, -0.5, landingZ);
    floorMesh.receiveShadow = true;
    addSketchEdges(floorMesh, 25);
    this.group.add(floorMesh);

    // Warm stone wall curb border around the courtyard plaza
    const rimGeo = this.trackGeo(new THREE.BoxGeometry(1.1, 0.8, 72));
    const rimMat = this.trackMat(
      createGhibliToonMaterial({
        color: 0xd6cbb4,
        map: getStoneMasonryTexture('#dfd5be', '#6fa166', 1, 12),
        hatchStrength: 0.16,
        rimStrength: 0.25
      })
    );
    [-17.6, 17.6].forEach((rx) => {
      const curb = new THREE.Mesh(rimGeo, rimMat);
      curb.position.set(rx, 0.35, landingZ);
      curb.receiveShadow = true;
      addSketchEdges(curb);
      this.group.add(curb);

      // Physics side retaining walls so rebounding ragdolls stay inside courtyard
      const sideBody = new CANNON.Body({ mass: 0, material: this.propMaterial });
      sideBody.addShape(new CANNON.Box(new CANNON.Vec3(0.55, 4.0, 36)));
      sideBody.position.set(rx, 4.0, landingZ);
      this.world.addBody(sideBody);
      this.groundBodies.push(sideBody);
    });

    // End-of-Courtyard Stone Garden Backstop Wall (prevents overshooting into void!)
    const backWallZ = rampEndZ - 57.5;
    const backWallBody = new CANNON.Body({ mass: 0, material: this.propMaterial });
    backWallBody.addShape(new CANNON.Box(new CANNON.Vec3(18, 4.5, 0.8)));
    backWallBody.position.set(0, 4.5, backWallZ);
    this.world.addBody(backWallBody);
    this.groundBodies.push(backWallBody);

    const backWallGeo = this.trackGeo(new THREE.BoxGeometry(36.3, 4.2, 1.5));
    const backWallMesh = new THREE.Mesh(backWallGeo, rimMat);
    backWallMesh.position.set(0, 2.1, backWallZ);
    backWallMesh.receiveShadow = true;
    addSketchEdges(backWallMesh);
    this.group.add(backWallMesh);

    // Painted Distance Bonus Strips + Paper-Lantern Timber Posts
    const zoneConfigs = [
      { mult: 1, color: '#457b9d' },
      { mult: 2, color: '#52946b' },
      { mult: 3, color: '#d97724' },
      { mult: 5, color: '#c94a38' }
    ];

    const postGeo = this.trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 1.0, 8));
    const postMat = this.trackMat(
      createGhibliToonMaterial({
        color: 0xa67449,
        map: getWoodTimberTexture('#9c683d', '#5c381a'),
        hatchStrength: 0.18
      })
    );
    const lanternGeo = this.trackGeo(new THREE.SphereGeometry(0.46, 10, 8));

    zoneConfigs.forEach((zCfg, i) => {
      const zCenter = rampEndZ - 9 - i * 11;
      const zMin = zCenter - 5.2;
      const zMax = zCenter + 5.2;
      this.buckets.push({ zMin, zMax, multiplier: zCfg.mult });

      const stripMat = this.trackMat(
        new THREE.MeshBasicMaterial({ map: createMultiplierBannerTexture(zCfg.mult, zCfg.color) })
      );
      const stripGeo = this.trackGeo(new THREE.PlaneGeometry(16, 10.0));
      const strip = new THREE.Mesh(stripGeo, stripMat);
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(0, 0.03, zCenter);
      this.group.add(strip);

      const lanternMat = this.trackMat(
        createGhibliToonMaterial({
          color: new THREE.Color(zCfg.color).getHex(),
          emissive: new THREE.Color(zCfg.color).getHex(),
          emissiveIntensity: 0.42,
          rimStrength: 0.55
        })
      );

      [-8.6, 8.6].forEach((px) => {
        const postH = 2.0 + i * 0.48;
        const post = new THREE.Mesh(postGeo, postMat);
        post.scale.set(1, postH, 1);
        post.position.set(px, postH / 2, zCenter);
        this.group.add(post);

        const lantern = new THREE.Mesh(lanternGeo, lanternMat);
        lantern.scale.set(1, 1.25, 1);
        lantern.position.set(px, postH + 0.45, zCenter);
        addInkOutline(lantern, 0.022);
        this.group.add(lantern);
      });
    });
  }

  private addBlock(x: number, y: number, z: number, sx: number, sy: number, sz: number, color: number, kind: DestructibleProp['kind'], value: number): void {
    const mass = kind === 'glass' ? 0.6 : kind === 'barrel' ? 1.8 : 1.1;
    const body = new CANNON.Body({
      mass,
      material: this.propMaterial,
      position: new CANNON.Vec3(x, y, z),
      allowSleep: true,
      sleepSpeedLimit: 0.2,
      sleepTimeLimit: 0.5
    });

    if (kind === 'pin' || kind === 'barrel') {
      body.addShape(new CANNON.Cylinder(sx * 0.5, sx * 0.5, sy, 10));
    } else {
      body.addShape(new CANNON.Box(new CANNON.Vec3(sx / 2, sy / 2, sz / 2)));
    }
    body.sleep();
    this.world.addBody(body);

    const geo =
      kind === 'pin'
        ? createKokeshiPinGeo(sx, sy)
        : kind === 'barrel'
          ? new THREE.CylinderGeometry(sx * 0.46, sx * 0.5, sy, 12)
          : new THREE.BoxGeometry(sx, sy, sz);

    const mapTex =
      kind === 'barrel'
        ? getWoodTimberTexture('#b84a39', '#4a1d13')
        : kind === 'block'
          ? getStoneMasonryTexture('#e4d5b7', '#6c9c5c', 1, 1)
          : undefined;

    const mat = createGhibliToonMaterial({
      color,
      map: mapTex,
      transparent: kind === 'glass',
      opacity: kind === 'glass' ? 0.72 : 1.0,
      emissive: kind === 'barrel' ? 0x7c2d12 : 0x000000,
      emissiveIntensity: kind === 'barrel' ? 0.22 : 0,
      hatchStrength: kind === 'glass' ? 0.06 : 0.17,
      rimStrength: kind === 'glass' ? 0.62 : 0.32
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;

    if (kind === 'pin' || kind === 'barrel') {
      addInkOutline(mesh, 0.024);
    } else {
      addSketchEdges(mesh, 22);
    }
    this.group.add(mesh);

    this.props.push({
      kind,
      body,
      mesh,
      scored: false,
      exploded: false,
      startPos: new THREE.Vector3(x, y, z),
      value
    });
    this.totalPossibleScore += value;
  }

  private buildTower(rampEndZ: number, stage: StageSpec): void {
    const towerZ = rampEndZ - 16;
    const style = stage.towerStyle;

    // Carved painted Kokeshi wooden pins at the courtyard entrance
    for (let row = 0; row < 3; row++) {
      for (let col = -row; col <= row; col++) {
        this.addBlock(col * 1.15, 1.1, towerZ + 5.5 - row * 1.25, 0.72, 2.1, 0.72, 0xf7efe0, 'pin', 25);
      }
    }

    // Storybook Timber & Stone Castle Fort
    const levels = this.isBossStage ? 2 : Math.min(7, 4 + Math.floor(stage.stageNumber / 3));
    for (let lv = 0; lv < levels; lv++) {
      const y = 0.75 + lv * 1.5;
      if (style === 'barrel_fort' && lv % 2 === 1) {
        this.addBlock(-1.6, y, towerZ - 2.5, 1.0, 1.4, 1.0, 0xd9534f, 'barrel', 60);
        this.addBlock(1.6, y, towerZ - 2.5, 1.0, 1.4, 1.0, 0xd9534f, 'barrel', 60);
        this.addBlock(0, y, towerZ - 2.5, 1.6, 1.4, 1.0, 0xe2b36b, 'block', 30);
      } else if (style === 'glass_pyramid') {
        const span = Math.max(1, 3 - Math.floor(lv / 2));
        for (let c = -span; c <= span; c += 2) {
          this.addBlock(c * 1.05, y, towerZ - 2.5, 1.4, 1.4, 1.1, 0x7fd1e8, 'glass', 35);
        }
      } else {
        this.addBlock(-1.6, y, towerZ - 2.5, 1.35, 1.4, 1.2, 0xd4a36a, 'block', 25);
        this.addBlock(
          0,
          y,
          towerZ - 2.5,
          1.1,
          1.4,
          1.1,
          lv === 1 ? 0xd9534f : 0xe9c484,
          lv === 1 ? 'barrel' : 'block',
          lv === 1 ? 65 : 25
        );
        this.addBlock(1.6, y, towerZ - 2.5, 1.35, 1.4, 1.2, 0xd4a36a, 'block', 25);
      }
    }
  }

  /**
   * Every 3rd stage crowns the courtyard with the Ancient Moss & Stone Guardian Colossus.
   */
  private buildBoss(rampEndZ: number): void {
    const bx = 0;
    const by = 4.6;
    const bz = rampEndZ - 18.5;
    this.bossStartPos.set(bx, by, bz);

    const bossTorso = new CANNON.Body({
      mass: 6.5,
      material: this.propMaterial,
      position: new CANNON.Vec3(bx, by, bz),
      linearDamping: 0.08,
      angularDamping: 0.1
    });
    bossTorso.addShape(new CANNON.Box(new CANNON.Vec3(1.15, 1.4, 0.85)));
    this.world.addBody(bossTorso);
    this.bossTorsoBody = bossTorso;

    const torsoGroup = new THREE.Group();
    const stoneMat = this.trackMat(
      createGhibliToonMaterial({
        color: 0x7b8b72,
        map: getStoneMasonryTexture('#8d9c82', '#4c8048', 1, 1),
        hatchStrength: 0.2,
        rimStrength: 0.35
      })
    );
    const goldMat = this.trackMat(
      createGhibliToonMaterial({
        color: 0xf4c44e,
        emissive: 0xb45309,
        emissiveIntensity: 0.18,
        rimStrength: 0.5
      })
    );
    const clothMat = this.trackMat(
      createGhibliToonMaterial({
        color: 0xc94a38,
        hatchStrength: 0.16,
        rimStrength: 0.35
      })
    );

    const chest = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(1.15, 1.0, 2.65, 10)), stoneMat);
    chest.castShadow = true;
    addInkOutline(chest, 0.045);

    const runeRing = new THREE.Mesh(this.trackGeo(new THREE.TorusGeometry(0.46, 0.11, 8, 16)), goldMat);
    runeRing.position.set(0, 0.25, 0.96);
    const runeCore = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.28, 10, 8)), goldMat);
    runeCore.position.set(0, 0.25, 0.96);

    // Mossy stone shoulder pauldrons & flowing festival banner cape
    const pauldronGeo = this.trackGeo(new THREE.SphereGeometry(0.65, 10, 8));
    [-1.18, 1.18].forEach((sx) => {
      const p = new THREE.Mesh(pauldronGeo, stoneMat);
      p.scale.set(1.0, 0.78, 1.05);
      p.position.set(sx, 0.95, 0);
      addInkOutline(p, 0.04);
      torsoGroup.add(p);
    });

    const sash = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(1.06, 1.12, 0.45, 10)), clothMat);
    sash.position.y = -0.82;
    const cape = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(2.1, 2.5, 0.18)), clothMat);
    cape.position.set(0, -0.1, -0.96);
    addSketchEdges(cape);

    torsoGroup.add(chest, runeRing, runeCore, sash, cape);
    this.group.add(torsoGroup);
    this.bossTorsoGroup = torsoGroup;

    const bossHead = new CANNON.Body({
      mass: 2.5,
      material: this.propMaterial,
      position: new CANNON.Vec3(bx, by + 2.35, bz),
      linearDamping: 0.08,
      angularDamping: 0.1
    });
    bossHead.addShape(new CANNON.Sphere(1.05));
    this.world.addBody(bossHead);
    this.bossHeadBody = bossHead;

    const neck = new CANNON.PointToPointConstraint(
      bossTorso,
      new CANNON.Vec3(0, 1.45, 0),
      bossHead,
      new CANNON.Vec3(0, -0.95, 0),
      1e5
    );
    this.world.addConstraint(neck);
    this.bossNeckConstraint = neck;

    const headGroup = new THREE.Group();
    const skullMat = this.trackMat(
      createGhibliToonMaterial({
        color: 0xd2c4aa,
        map: getStoneMasonryTexture('#d8cbb2', '#648f5a', 1, 1),
        hatchStrength: 0.18
      })
    );
    const skull = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(1.05, 14, 12)), skullMat);
    skull.castShadow = true;
    addInkOutline(skull, 0.045);

    const crownBase = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.92, 0.72, 0.65, 8)), goldMat);
    crownBase.position.y = 1.05;
    addSketchEdges(crownBase);

    // Carved stone brow + glowing amber spirit eyes
    const brow = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.45, 0.24, 0.35)), stoneMat);
    brow.position.set(0, 0.44, 0.92);
    addSketchEdges(brow);

    const glowEyeMat = this.trackMat(new THREE.MeshBasicMaterial({ color: 0xfde047 }));
    const eyeRingMat = this.trackMat(new THREE.MeshBasicMaterial({ color: 0x2b211b }));
    const ewGeo = this.trackGeo(new THREE.SphereGeometry(0.24, 10, 8));
    const epGeo = this.trackGeo(new THREE.SphereGeometry(0.14, 8, 8));
    [-0.36, 0.36].forEach((ex) => {
      const ring = new THREE.Mesh(ewGeo, eyeRingMat);
      ring.position.set(ex, 0.15, 0.9);
      const glow = new THREE.Mesh(epGeo, glowEyeMat);
      glow.position.set(ex, 0.15, 1.06);
      headGroup.add(ring, glow);
    });
    headGroup.add(skull, crownBase, brow);
    this.group.add(headGroup);
    this.bossHeadGroup = headGroup;
    this.totalPossibleScore += 180;
  }

  public spawnExplosion(pos: THREE.Vector3, onBoom: () => void): void {
    onBoom();
    const radius = 8.5;
    const blastCenter = new CANNON.Vec3(pos.x, pos.y, pos.z);

    for (const p of this.props) {
      const d = p.body.position.distanceTo(blastCenter);
      if (d < radius && d > 0.05) {
        p.body.wakeUp();
        const dir = p.body.position.vsub(blastCenter);
        dir.normalize();
        const force = (1 - d / radius) * 28;
        p.body.applyImpulse(new CANNON.Vec3(dir.x * force, (dir.y + 0.85) * force, dir.z * force));
      }
    }

    const colors = [0xfff5d6, 0xf59e0b, 0xd9534f];
    for (let i = 0; i < 16; i++) {
      const mat = createGhibliToonMaterial({
        color: colors[i % colors.length],
        emissive: i === 0 ? 0x000000 : colors[i % colors.length],
        emissiveIntensity: i % 3 === 0 ? 0.1 : 0.4
      });
      const m = new THREE.Mesh(this.particleGeo, mat);
      m.position.copy(pos);
      addInkOutline(m, 0.02);
      this.group.add(m);
      this.particles.push({
        mesh: m,
        vel: new THREE.Vector3((Math.random() - 0.5) * 14, 4 + Math.random() * 10, (Math.random() - 0.5) * 14),
        life: 0.65
      });
    }
  }

  public update(dt: number, onSmashSound: (intensity: number) => void, onBoom: () => void, onBossKO?: () => void): number {
    let newlyScored = 0;

    if (this.bossTorsoBody && this.bossTorsoGroup) {
      this.bossTorsoGroup.position.set(this.bossTorsoBody.position.x, this.bossTorsoBody.position.y, this.bossTorsoBody.position.z);
      this.bossTorsoGroup.quaternion.set(this.bossTorsoBody.quaternion.x, this.bossTorsoBody.quaternion.y, this.bossTorsoBody.quaternion.z, this.bossTorsoBody.quaternion.w);
      if (this.bossHeadBody && this.bossHeadGroup) {
        this.bossHeadGroup.position.set(this.bossHeadBody.position.x, this.bossHeadBody.position.y, this.bossHeadBody.position.z);
        this.bossHeadGroup.quaternion.set(this.bossHeadBody.quaternion.x, this.bossHeadBody.quaternion.y, this.bossHeadBody.quaternion.z, this.bossHeadBody.quaternion.w);
      }
      if (!this.bossDefeated) {
        const movedBoss = this.bossTorsoGroup.position.distanceTo(this.bossStartPos);
        if (movedBoss > 1.35 || this.bossTorsoBody.velocity.length() > 3.0) {
          this.bossDefeated = true;
          newlyScored += 180;
          this.currentTowerPoints += 180;
          onBossKO?.();
          this.spawnExplosion(this.bossTorsoGroup.position.clone(), onBoom);
        }
      }
    }

    for (const p of this.props) {
      p.mesh.position.set(p.body.position.x, p.body.position.y, p.body.position.z);
      p.mesh.quaternion.set(p.body.quaternion.x, p.body.quaternion.y, p.body.quaternion.z, p.body.quaternion.w);

      const moved = p.mesh.position.distanceTo(p.startPos);
      if (!p.scored && (moved > 0.65 || p.body.velocity.length() > 2.2)) {
        p.scored = true;
        newlyScored += p.value;
        this.currentTowerPoints += p.value;
        onSmashSound(p.kind === 'glass' ? 1.4 : 1.0);

        if (p.kind === 'barrel' && !p.exploded) {
          p.exploded = true;
          this.spawnExplosion(p.mesh.position.clone(), onBoom);
        }
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.vel.y -= 18 * dt;
      pt.mesh.position.addScaledVector(pt.vel, dt);
      pt.mesh.scale.setScalar(Math.max(0.01, pt.life * 1.8));
      if (pt.life <= 0) {
        this.group.remove(pt.mesh);
        (pt.mesh.material as THREE.Material).dispose();
        this.particles.splice(i, 1);
      }
    }
    return newlyScored;
  }

  public getDestructionPercent(): number {
    const propHits = this.props.filter((p) => p.scored).length;
    const total = this.props.length + (this.isBossStage ? 3 : 0);
    const hits = propHits + (this.bossDefeated ? 3 : 0);
    return Math.min(100, Math.round((hits / Math.max(1, total)) * 100));
  }

  public dispose(): void {
    this.scene.remove(this.group);
    if (this.bossNeckConstraint) this.world.removeConstraint(this.bossNeckConstraint);
    if (this.bossTorsoBody) this.world.removeBody(this.bossTorsoBody);
    if (this.bossHeadBody) this.world.removeBody(this.bossHeadBody);
    this.props.forEach((p) => {
      this.world.removeBody(p.body);
      p.mesh.geometry.dispose();
      (p.mesh.material as THREE.Material).dispose();
    });
    this.groundBodies.forEach((b) => this.world.removeBody(b));
    this.particles.forEach((pt) => (pt.mesh.material as THREE.Material).dispose());
    this.arenaGeos.forEach((g) => g.dispose());
    this.arenaMats.forEach((m) => m.dispose());
    this.particleGeo.dispose();
  }
}
