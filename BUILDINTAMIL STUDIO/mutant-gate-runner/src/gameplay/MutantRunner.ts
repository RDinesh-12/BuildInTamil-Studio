import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { SkinId, SquadTraits } from '../types';
import { addInkOutline, createGhibliToonMaterial } from '../art/GhibliMaterials';
import { getSoftShadowTexture } from '../art/ProceduralTextures';

export interface RunnerPalette {
  body: number;
  head: number;
  limb: number;
  accent: number;
  cloth: number;
}

const SKIN_PALETTES: Record<SkinId, RunnerPalette> = {
  jelly: { body: 0x62a87c, head: 0xf7efe0, limb: 0x3b6e52, accent: 0xebd07a, cloth: 0x3f8f63 },
  banana: { body: 0xe9b44c, head: 0xfbe8c4, limb: 0x6f4e37, accent: 0xd95d39, cloth: 0xc94a38 },
  astro: { body: 0x3d7a8a, head: 0xf4ece1, limb: 0x2a4d5c, accent: 0xf6c453, cloth: 0x5694a4 },
  bot: { body: 0xb97d56, head: 0xc9936b, limb: 0x5f5449, accent: 0x7db36b, cloth: 0xe6b655 },
  ninja: { body: 0x3b486b, head: 0xf5ebdc, limb: 0x262d42, accent: 0xd64933, cloth: 0xd64933 }
};

function createCloakLatheGeo(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.01, -0.42),
    new THREE.Vector2(0.34, -0.40),
    new THREE.Vector2(0.32, -0.18),
    new THREE.Vector2(0.28, 0.08),
    new THREE.Vector2(0.25, 0.28),
    new THREE.Vector2(0.14, 0.36),
    new THREE.Vector2(0.01, 0.37)
  ];
  return new THREE.LatheGeometry(pts, 14);
}

const sharedCloakGeo = createCloakLatheGeo();
const sharedSphereGeo = new THREE.SphereGeometry(0.32, 16, 12);
const sharedArmGeo = new THREE.CapsuleGeometry(0.085, 0.24, 5, 8);
const sharedLegGeo = new THREE.CylinderGeometry(0.10, 0.115, 0.38, 10);
const sharedBootGeo = new THREE.SphereGeometry(0.125, 10, 8);
const sharedScarfTailGeo = new THREE.BoxGeometry(0.16, 0.44, 0.045);
const sharedShadowGeo = new THREE.CircleGeometry(0.42, 14);
const sharedShieldBubbleGeo = new THREE.SphereGeometry(0.85, 14, 12);

export class MutantRunner {
  public readonly root = new THREE.Group();
  public readonly visualGroup = new THREE.Group();
  public readonly headGroup = new THREE.Group();
  public readonly torsoGroup = new THREE.Group();
  public readonly leftArm = new THREE.Group();
  public readonly rightArm = new THREE.Group();
  public readonly leftLeg = new THREE.Group();
  public readonly rightLeg = new THREE.Group();

  private readonly shadowBlob: THREE.Mesh;
  private readonly shieldBubble: THREE.Mesh;
  private readonly rearSwayNodes: THREE.Object3D[] = [];
  private windKeyNode: THREE.Object3D | null = null;
  private leftEyeMesh!: THREE.Mesh;
  private rightEyeMesh!: THREE.Mesh;
  private mouthMesh!: THREE.Mesh;

  private bodyMat: THREE.MeshToonMaterial;
  private headMat: THREE.MeshToonMaterial;
  private limbMat: THREE.MeshToonMaterial;
  private accentMat: THREE.MeshToonMaterial;
  private clothMat: THREE.MeshToonMaterial;
  private eyeMat: THREE.MeshBasicMaterial;
  private blushMat: THREE.MeshBasicMaterial;
  private shadowMat: THREE.MeshBasicMaterial;
  private shieldMat: THREE.MeshBasicMaterial;

  public mode: 'running' | 'ragdoll' | 'dead' = 'running';
  public body: CANNON.Body | null = null;
  public headBody: CANNON.Body | null = null;
  public readonly localOffset = new THREE.Vector2();
  private neckConstraint: CANNON.PointToPointConstraint | null = null;
  private currentTraits: SquadTraits;
  private phaseOffset: number;
  private squashAmt = 0;
  private squashVel = 0;
  private lastTargetY = 0;
  private blinkTimer: number;

  constructor(
    public readonly skin: SkinId,
    index: number,
    traits: SquadTraits
  ) {
    this.currentTraits = { ...traits };
    this.phaseOffset = index * 0.72;
    this.blinkTimer = 1.4 + (index % 5) * 0.65;

    const pal = SKIN_PALETTES[skin];
    this.bodyMat = createGhibliToonMaterial({ color: pal.body, hatchStrength: 0.16, rimStrength: 0.38 });
    this.headMat = createGhibliToonMaterial({ color: pal.head, hatchStrength: 0.11, rimStrength: 0.42 });
    this.limbMat = createGhibliToonMaterial({ color: pal.limb, hatchStrength: 0.12, rimStrength: 0.25 });
    this.accentMat = createGhibliToonMaterial({ color: pal.accent, hatchStrength: 0.08, rimStrength: 0.45 });
    this.clothMat = createGhibliToonMaterial({ color: pal.cloth, hatchStrength: 0.13, rimStrength: 0.4 });
    this.eyeMat = new THREE.MeshBasicMaterial({ color: 0x241b17 });
    this.blushMat = new THREE.MeshBasicMaterial({ color: 0xf48c84, transparent: true, opacity: 0.72 });
    this.shadowMat = new THREE.MeshBasicMaterial({
      map: getSoftShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.72
    });
    this.shieldMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.24,
      depthWrite: false
    });

    this.shadowBlob = new THREE.Mesh(sharedShadowGeo, this.shadowMat);
    this.shadowBlob.rotation.x = -Math.PI / 2;
    this.shadowBlob.position.y = 0.03;
    this.root.add(this.shadowBlob);

    this.shieldBubble = new THREE.Mesh(sharedShieldBubbleGeo, this.shieldMat);
    this.shieldBubble.position.y = 0.92;
    this.shieldBubble.visible = false;
    this.visualGroup.add(this.shieldBubble);

    this.root.add(this.visualGroup);

    // Sculpted Tunic / Cloak Torso with charcoal ink contour
    const torsoMesh = new THREE.Mesh(sharedCloakGeo, this.bodyMat);
    torsoMesh.castShadow = true;
    addInkOutline(torsoMesh, 0.022);
    this.torsoGroup.add(torsoMesh);

    // Shoulder Collar Ring
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.065, 8, 14), this.clothMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.30;
    this.torsoGroup.add(collar);

    // Arms with rounded mitten hands
    const buildArm = (holder: THREE.Group, isLeft: boolean): void => {
      const sleeve = new THREE.Mesh(sharedArmGeo, this.bodyMat);
      sleeve.position.y = -0.14;
      addInkOutline(sleeve, 0.018);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), this.headMat);
      hand.position.y = -0.30;
      addInkOutline(hand, 0.015);
      holder.add(sleeve, hand);
      holder.position.set(isLeft ? -0.32 : 0.32, 0.22, 0);
    };
    buildArm(this.leftArm, true);
    buildArm(this.rightArm, false);

    // Legs with storybook boots
    const buildLeg = (holder: THREE.Group, isLeft: boolean): void => {
      const legMesh = new THREE.Mesh(sharedLegGeo, this.limbMat);
      legMesh.position.y = -0.16;
      const boot = new THREE.Mesh(sharedBootGeo, this.limbMat);
      boot.scale.set(1.0, 0.78, 1.32);
      boot.position.set(0, -0.34, -0.04);
      addInkOutline(boot, 0.016);
      holder.add(legMesh, boot);
      holder.position.set(isLeft ? -0.13 : 0.13, -0.34, 0);
    };
    buildLeg(this.leftLeg, true);
    buildLeg(this.rightLeg, false);

    this.torsoGroup.add(this.leftArm, this.rightArm, this.leftLeg, this.rightLeg);
    this.visualGroup.add(this.torsoGroup);

    // Expressive Head with Ink Outline, Blinking Eyes, Blush Cheeks & Smile
    const headMesh = new THREE.Mesh(sharedSphereGeo, this.headMat);
    headMesh.castShadow = true;
    addInkOutline(headMesh, 0.025);
    this.headGroup.add(headMesh);

    const eyeGeo = new THREE.SphereGeometry(0.055, 8, 8);
    this.leftEyeMesh = new THREE.Mesh(eyeGeo, this.eyeMat);
    this.leftEyeMesh.position.set(-0.13, 0.04, -0.27);
    this.rightEyeMesh = new THREE.Mesh(eyeGeo, this.eyeMat);
    this.rightEyeMesh.position.set(0.13, 0.04, -0.27);

    // Rosy cheek blushes tilted toward sides so peeking corners stay visible
    const blushGeo = new THREE.SphereGeometry(0.062, 8, 6);
    const leftBlush = new THREE.Mesh(blushGeo, this.blushMat);
    leftBlush.scale.set(1.25, 0.65, 0.5);
    leftBlush.position.set(-0.24, -0.04, -0.16);
    const rightBlush = new THREE.Mesh(blushGeo, this.blushMat);
    rightBlush.scale.set(1.25, 0.65, 0.5);
    rightBlush.position.set(0.24, -0.04, -0.16);

    const mouthGeo = new THREE.SphereGeometry(0.06, 8, 8);
    this.mouthMesh = new THREE.Mesh(mouthGeo, this.eyeMat);
    this.mouthMesh.position.set(0, -0.11, -0.29);
    this.mouthMesh.scale.set(1.1, 0.48, 0.45);

    this.headGroup.add(this.leftEyeMesh, this.rightEyeMesh, leftBlush, rightBlush, this.mouthMesh);
    this.applySkinSilhouette(skin);
    this.visualGroup.add(this.headGroup);

    this.applyTraits(traits);
  }

  /**
   * Equips each character skin with a Ghibli rear-readable silhouette:
   * scarves, oak knapsacks, swinging lantern charms, spinning brass wind-up keys, or leaf sprouts.
   */
  private applySkinSilhouette(skin: SkinId): void {
    if (skin === 'jelly') {
      // Moss Kodama Spirit: sprouting clover leaves + acorn satchel + fluttering sage scarf
      const leafGeo = new THREE.SphereGeometry(0.11, 8, 6);
      const leafL = new THREE.Mesh(leafGeo, this.bodyMat);
      leafL.scale.set(0.7, 1.35, 0.38);
      leafL.position.set(-0.08, 0.37, 0);
      leafL.rotation.z = 0.45;
      addInkOutline(leafL, 0.015);
      const leafR = new THREE.Mesh(leafGeo, this.bodyMat);
      leafR.scale.set(0.65, 1.25, 0.35);
      leafR.position.set(0.08, 0.36, 0);
      leafR.rotation.z = -0.45;
      addInkOutline(leafR, 0.015);
      this.headGroup.add(leafL, leafR);

      const satchel = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), this.accentMat);
      satchel.scale.set(1.1, 1.15, 0.72);
      satchel.position.set(0, 0.02, 0.29);
      addInkOutline(satchel, 0.016);
      this.torsoGroup.add(satchel);

      this.addTrailingScarf(0.18, this.clothMat);
    } else if (skin === 'banana') {
      // Sky Aviator: pilot cap + rear goggles rim + flowing red scarf
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.335, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), this.limbMat);
      cap.position.y = 0.03;
      addInkOutline(cap, 0.02);
      const goggles = new THREE.Mesh(new THREE.TorusGeometry(0.325, 0.04, 6, 16), this.accentMat);
      goggles.rotation.x = Math.PI / 2;
      goggles.position.y = 0.08;
      this.headGroup.add(cap, goggles);

      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.16), this.limbMat);
      pack.position.set(0, 0.05, 0.29);
      addInkOutline(pack, 0.014);
      this.torsoGroup.add(pack);
      this.addTrailingScarf(0.24, this.clothMat);
    } else if (skin === 'astro') {
      // Stargazer Traveler: pointy explorer hood + swinging glowing amber lantern on back
      const hood = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.48, 12), this.bodyMat);
      hood.position.set(0, 0.34, 0.08);
      hood.rotation.x = 0.42;
      addInkOutline(hood, 0.018);
      this.headGroup.add(hood);

      const lanternPivot = new THREE.Group();
      lanternPivot.position.set(0.12, 0.16, 0.32);
      const lanternBody = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.18, 8), this.accentMat);
      lanternBody.position.y = -0.14;
      addInkOutline(lanternBody, 0.014);
      lanternPivot.add(lanternBody);
      this.torsoGroup.add(lanternPivot);
      this.rearSwayNodes.push(lanternPivot);
      this.addTrailingScarf(0.20, this.clothMat);
    } else if (skin === 'bot') {
      // Laputa Garden Automaton: mossy shoulder foliage + glowing eye visor + spinning brass wind-up key!
      const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.335, 0.11, 14), this.clothMat);
      visor.position.y = 0.04;
      const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 6), this.limbMat);
      antenna.position.set(-0.08, 0.38, 0.05);
      const mossBud = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), this.accentMat);
      mossBud.position.set(-0.22, 0.30, 0.04);
      addInkOutline(mossBud, 0.015);
      this.headGroup.add(visor, antenna);
      this.torsoGroup.add(mossBud);

      const keyGroup = new THREE.Group();
      keyGroup.position.set(0, 0.06, 0.34);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.18, 6), this.clothMat);
      stem.rotation.x = Math.PI / 2;
      const ringL = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.025, 6, 12), this.clothMat);
      ringL.position.set(-0.08, 0, 0.08);
      const ringR = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.025, 6, 12), this.clothMat);
      ringR.position.set(0.08, 0, 0.08);
      keyGroup.add(stem, ringL, ringR);
      this.torsoGroup.add(keyGroup);
      this.windKeyNode = keyGroup;
    } else if (skin === 'ninja') {
      // Wind Valley Courier: straw kasa travel hat + twin fluttering wind ribbons + scroll pack
      const kasaHat = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.22, 14), this.headMat);
      kasaHat.position.set(0, 0.30, 0.02);
      addInkOutline(kasaHat, 0.018);
      this.headGroup.add(kasaHat);

      const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.56, 8), this.headMat);
      scroll.position.set(0, 0.08, 0.29);
      scroll.rotation.z = 0.68;
      addInkOutline(scroll, 0.014);
      this.torsoGroup.add(scroll);
      this.addTrailingScarf(0.24, this.clothMat);
    }
  }

  private addTrailingScarf(offsetY: number, mat: THREE.Material): void {
    const scarfPivot = new THREE.Group();
    scarfPivot.position.set(0, offsetY, 0.25);
    const tail = new THREE.Mesh(sharedScarfTailGeo, mat);
    tail.position.set(0, -0.20, 0.04);
    tail.rotation.x = 0.45;
    addInkOutline(tail, 0.013);
    scarfPivot.add(tail);
    this.torsoGroup.add(scarfPivot);
    this.rearSwayNodes.push(scarfPivot);
  }

  public triggerSquash(impulse = -0.32): void {
    this.squashVel += impulse * 12;
  }

  public applyTraits(traits: SquadTraits): void {
    const mutated = traits.appliedMutations.length !== this.currentTraits.appliedMutations.length;
    this.currentTraits = { ...traits };
    this.visualGroup.scale.setScalar(traits.overallScale);
    if (mutated) {
      this.triggerSquash(-0.36);
    }

    this.headGroup.scale.setScalar(traits.headScale);
    this.torsoGroup.scale.set(traits.torsoScale, 1, traits.torsoScale);

    const legR = Math.min(1.6, traits.torsoScale * 0.85 + 0.15);
    const legH = traits.legScale;
    this.leftLeg.scale.set(legR, legH, legR);
    this.rightLeg.scale.set(legR, legH, legR);
    this.leftLeg.position.set(-0.13 * traits.torsoScale, -0.34, 0);
    this.rightLeg.position.set(0.13 * traits.torsoScale, -0.34, 0);

    const hipHeight = 0.34 + 0.38 * legH;
    this.torsoGroup.position.y = hipHeight;
    this.headGroup.position.y = hipHeight + 0.38 + 0.24 * traits.headScale;

    if (traits.rocketBoots) {
      this.leftLeg.traverse((o) => {
        if (o instanceof THREE.Mesh && o.geometry !== sharedLegGeo && o.material !== this.accentMat && o.material === this.limbMat) {
          o.material = this.accentMat;
        }
      });
      this.rightLeg.traverse((o) => {
        if (o instanceof THREE.Mesh && o.geometry !== sharedLegGeo && o.material !== this.accentMat && o.material === this.limbMat) {
          o.material = this.accentMat;
        }
      });
    }
    this.setFeverGlow(traits.humanMeteor);
  }

  public setFeverGlow(active: boolean): void {
    const col = active ? 0xfbbf24 : 0x000000;
    const intensity = active ? 0.55 : 0;
    this.bodyMat.emissive.setHex(col);
    this.bodyMat.emissiveIntensity = intensity;
    this.headMat.emissive.setHex(col);
    this.headMat.emissiveIntensity = intensity * 0.78;
    const rim = active ? 0.85 : 0.38;
    if (this.bodyMat.userData.ghibliUniforms) {
      this.bodyMat.userData.ghibliUniforms.uRimStrength.value = rim;
    }
    this.shieldBubble.visible = active;
  }

  private updateSquashAndBlink(dt: number): void {
    // Spring-damper squash & stretch
    const force = -165 * this.squashAmt - 14 * this.squashVel;
    this.squashVel += force * dt;
    this.squashAmt = THREE.MathUtils.clamp(this.squashAmt + this.squashVel * dt, -0.36, 0.38);

    const baseS = this.currentTraits.overallScale;
    const sy = Math.max(0.68, 1 + this.squashAmt);
    const sxz = 1 / Math.sqrt(sy);
    this.visualGroup.scale.set(baseS * sxz, baseS * sy, baseS * sxz);

    // Periodic cute eye blink
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      if (this.blinkTimer > -0.11) {
        this.leftEyeMesh.scale.y = 0.14;
        this.rightEyeMesh.scale.y = 0.14;
      } else {
        this.leftEyeMesh.scale.y = 1;
        this.rightEyeMesh.scale.y = 1;
        this.blinkTimer = 2.4 + Math.random() * 2.8;
      }
    }
  }

  private updateGroundShadow(): void {
    this.shadowBlob.visible = true;
    const h = Math.max(0, this.root.position.y);
    this.shadowBlob.position.y = 0.03 - this.root.position.y;
    const shadowScale = Math.max(0.32, (1 - h * 0.12) * this.currentTraits.overallScale * this.currentTraits.torsoScale);
    this.shadowBlob.scale.setScalar(shadowScale);
    this.shadowMat.opacity = THREE.MathUtils.clamp(0.72 - h * 0.09, 0.14, 0.72);
  }

  public updateIdleWave(time: number, dt: number, targetWorldPos: THREE.Vector3): void {
    if (this.mode !== 'running') return;
    const phase = time * 4.2 + this.phaseOffset;
    this.root.position.x = THREE.MathUtils.lerp(this.root.position.x, targetWorldPos.x, Math.min(1, 8 * dt));
    this.root.position.z = THREE.MathUtils.lerp(this.root.position.z, targetWorldPos.z, Math.min(1, 8 * dt));
    this.root.position.y = THREE.MathUtils.lerp(this.root.position.y, targetWorldPos.y + Math.abs(Math.sin(phase)) * 0.09, Math.min(1, 10 * dt));
    this.root.rotation.x = THREE.MathUtils.lerp(this.root.rotation.x, 0, Math.min(1, 8 * dt));
    this.root.rotation.z = THREE.MathUtils.lerp(this.root.rotation.z, 0, Math.min(1, 8 * dt));

    this.leftLeg.rotation.x = 0;
    this.rightLeg.rotation.x = 0;
    this.leftArm.rotation.z = 1.7 + Math.sin(phase * 1.4) * 0.42;
    this.rightArm.rotation.z = -1.7 - Math.sin(phase * 1.4) * 0.42;
    this.headGroup.rotation.z = Math.sin(phase * 0.7) * 0.1;

    for (const n of this.rearSwayNodes) {
      n.rotation.z = Math.sin(phase * 0.9) * 0.18;
      n.rotation.x = 0.15 + Math.cos(phase) * 0.08;
    }
    if (this.windKeyNode) {
      this.windKeyNode.rotation.z += 2.2 * dt;
    }

    this.updateSquashAndBlink(dt);
    this.updateGroundShadow();
  }

  public updateRunning(time: number, dt: number, targetWorldPos: THREE.Vector3, leanX: number, slopeTiltX = 0, bounceWeight = 1): void {
    if (this.mode !== 'running') return;
    if (this.lastTargetY > 0.35 && targetWorldPos.y <= 0.08) {
      this.triggerSquash(-0.34);
    }
    this.lastTargetY = targetWorldPos.y;

    const strideFreq = 13.5 * this.currentTraits.speedMult;
    const phase = time * strideFreq + this.phaseOffset;

    const lerpRate = this.currentTraits.slippery ? 3.2 : 11.5;
    this.root.position.x = THREE.MathUtils.lerp(this.root.position.x, targetWorldPos.x, Math.min(1, lerpRate * dt));
    this.root.position.z = THREE.MathUtils.lerp(this.root.position.z, targetWorldPos.z, Math.min(1, 16 * dt));

    const bounce = Math.abs(Math.sin(phase)) * 0.14 * this.currentTraits.legScale * bounceWeight;
    this.root.position.y = THREE.MathUtils.lerp(this.root.position.y, targetWorldPos.y + bounce, Math.min(1, 18 * dt));

    const legSwing = Math.sin(phase) * 0.76;
    this.leftLeg.rotation.x = legSwing;
    this.rightLeg.rotation.x = -legSwing;
    this.leftArm.rotation.z = 0;
    this.rightArm.rotation.z = 0;
    this.leftArm.rotation.x = -legSwing * 0.9;
    this.rightArm.rotation.x = legSwing * 0.9;

    // Flutter scarves, ribbons & lantern packs behind shoulders
    for (const n of this.rearSwayNodes) {
      n.rotation.x = 0.42 + Math.sin(phase * 1.4) * 0.24 * bounceWeight;
      n.rotation.z = -leanX * 0.35 + Math.cos(phase * 1.1) * 0.22;
    }
    if (this.windKeyNode) {
      this.windKeyNode.rotation.z += (5.2 * this.currentTraits.speedMult) * dt;
    }

    const headWobble = Math.sin(phase * 0.5) * 0.12 * this.currentTraits.headScale;
    this.headGroup.rotation.z = headWobble - leanX * 0.26;
    this.headGroup.rotation.x = Math.cos(phase) * 0.08 * this.currentTraits.headScale;
    this.root.rotation.z = THREE.MathUtils.lerp(this.root.rotation.z, -leanX * 0.22, Math.min(1, 10 * dt));
    this.root.rotation.x = THREE.MathUtils.lerp(this.root.rotation.x, slopeTiltX, Math.min(1, 10 * dt));

    this.updateSquashAndBlink(dt);
    this.updateGroundShadow();
  }

  public convertToRagdoll(
    world: CANNON.World,
    physicsMaterial: CANNON.Material,
    initialVel: CANNON.Vec3,
    useJointedHead: boolean
  ): void {
    if (this.mode !== 'running') return;
    this.mode = 'ragdoll';
    this.shadowBlob.visible = false;
    this.shieldBubble.visible = false;
    this.visualGroup.scale.setScalar(this.currentTraits.overallScale);
    this.mouthMesh.scale.set(1.65, 1.55, 0.9);

    const s = this.currentTraits.overallScale;
    const mass = 2.4 * this.currentTraits.massMult * s;
    const pos = this.root.position;
    const torsoWorldY = pos.y + this.torsoGroup.position.y * s;

    const body = new CANNON.Body({
      mass,
      material: physicsMaterial,
      position: new CANNON.Vec3(pos.x, Math.max(0.75, torsoWorldY), pos.z),
      linearDamping: 0.05,
      angularDamping: 0.08
    });

    const torsoHalf = new CANNON.Vec3(0.24 * this.currentTraits.torsoScale * s, 0.42 * s, 0.2 * this.currentTraits.torsoScale * s);
    body.addShape(new CANNON.Box(torsoHalf));

    if (!useJointedHead) {
      const headRadius = 0.32 * this.currentTraits.headScale * s;
      body.addShape(new CANNON.Sphere(headRadius), new CANNON.Vec3(0, 0.55 * s + headRadius * 0.5, 0));
    }

    body.velocity.copy(initialVel);
    body.angularVelocity.set((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 10);
    world.addBody(body);
    this.body = body;

    if (useJointedHead) {
      const headRadius = 0.32 * this.currentTraits.headScale * s;
      const headWorldY = pos.y + this.headGroup.position.y * s;
      const headBody = new CANNON.Body({
        mass: 1.0 * this.currentTraits.headScale * s,
        material: physicsMaterial,
        position: new CANNON.Vec3(pos.x, Math.max(1.2, headWorldY), pos.z),
        linearDamping: 0.05,
        angularDamping: 0.1
      });
      headBody.addShape(new CANNON.Sphere(headRadius));
      headBody.velocity.set(initialVel.x + (Math.random() - 0.5) * 2, initialVel.y + 1.5, initialVel.z);
      world.addBody(headBody);
      this.headBody = headBody;

      const neck = new CANNON.PointToPointConstraint(
        body,
        new CANNON.Vec3(0, 0.48 * s, 0),
        headBody,
        new CANNON.Vec3(0, -headRadius * 0.85, 0),
        1e5
      );
      world.addConstraint(neck);
      this.neckConstraint = neck;
    }
  }

  public syncFromRagdoll(time: number): void {
    if (this.mode !== 'ragdoll' || !this.body) return;

    this.root.position.set(this.body.position.x, this.body.position.y, this.body.position.z);
    this.root.quaternion.set(this.body.quaternion.x, this.body.quaternion.y, this.body.quaternion.z, this.body.quaternion.w);
    this.torsoGroup.position.set(0, 0, 0);

    if (this.headBody) {
      const worldHeadPos = new THREE.Vector3(this.headBody.position.x, this.headBody.position.y, this.headBody.position.z);
      this.root.worldToLocal(worldHeadPos);
      this.headGroup.position.copy(worldHeadPos);

      const invRootQ = this.root.quaternion.clone().invert();
      const headWorldQ = new THREE.Quaternion(this.headBody.quaternion.x, this.headBody.quaternion.y, this.headBody.quaternion.z, this.headBody.quaternion.w);
      this.headGroup.quaternion.copy(invRootQ.multiply(headWorldQ));
    } else {
      this.headGroup.position.set(0, 0.65, 0);
    }

    const flail = Math.sin(time * 24 + this.phaseOffset) * 1.15;
    this.leftArm.rotation.z = 1.2 + flail;
    this.rightArm.rotation.z = -1.2 - flail;
    this.leftLeg.rotation.x = flail * 0.9;
    this.rightLeg.rotation.x = -flail * 0.9;
    if (this.windKeyNode) {
      this.windKeyNode.rotation.z += 0.25;
    }
  }

  public disposeFromWorld(world: CANNON.World, scene: THREE.Scene): void {
    this.mode = 'dead';
    scene.remove(this.root);
    if (this.neckConstraint) {
      world.removeConstraint(this.neckConstraint);
      this.neckConstraint = null;
    }
    if (this.headBody) {
      world.removeBody(this.headBody);
      this.headBody = null;
    }
    if (this.body) {
      world.removeBody(this.body);
      this.body = null;
    }
    this.bodyMat.dispose();
    this.headMat.dispose();
    this.limbMat.dispose();
    this.accentMat.dispose();
    this.clothMat.dispose();
    this.eyeMat.dispose();
    this.blushMat.dispose();
    this.shadowMat.dispose();
    this.shieldMat.dispose();
  }
}
