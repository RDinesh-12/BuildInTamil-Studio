import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { InputController } from './InputController';
import { SoundSynth } from './SoundSynth';
import {
  computeLaunchVelocity,
  getRunnerCollider,
  runnerHitsBox,
  runnerHitsHorizontalBar,
  runnerHitsSphere,
  runnerHitsVerticalCylinder
} from './CollisionHelpers';
import { buildStageTrackAndProps, ActiveCoin, ActiveGatePair, ActiveHazard } from '../gameplay/GateAndHazardBuilder';
import { MutantRunner } from '../gameplay/MutantRunner';
import { applyGateToCount, applyMutationToTraits, createDefaultTraits } from '../gameplay/MutationSystem';
import { buildStageSpec } from '../gameplay/StageData';
import { CheerEnvironment } from '../gameplay/CheerEnvironment';
import { TowerArena } from '../gameplay/TowerBuilder';
import { PlatformBridge } from '../platform/PlatformBridge';
import { GamePhase, MutationId, PlayerSave, SKIN_CATALOG, SkinId, SquadTraits, StageSpec } from '../types';
import { getUpgradeCost, HudOverlay } from '../ui/HudOverlay';
import { getPaperOverlayDataUrl, getSkyGouacheTexture } from '../art/ProceduralTextures';

const MAX_VISIBLE_RUNNERS = 34;

export class GameManager {
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(56, 1, 0.1, 480);
  private readonly renderer: THREE.WebGLRenderer;
  private readonly world = new CANNON.World();

  private readonly runnerPhysMat = new CANNON.Material('runner');
  private readonly propPhysMat = new CANNON.Material('prop');
  private contactMat: CANNON.ContactMaterial;

  private readonly input: InputController;
  private readonly sound = new SoundSynth();
  private readonly bridge = new PlatformBridge();
  private readonly hud: HudOverlay;

  private save!: PlayerSave;
  private phase: GamePhase = 'ready';
  private pausedByPlatform = false;
  private adInProgress = false;
  private boostAdUsed = false;
  private doubleCoinsUsed = false;
  private reviveAdUsed = false;
  private wipeoutShown = false;

  private stageSpec!: StageSpec;
  private trackGroup: THREE.Group | null = null;
  private gates: ActiveGatePair[] = [];
  private hazards: ActiveHazard[] = [];
  private coins: ActiveCoin[] = [];
  private towerArena: TowerArena | null = null;
  private cheerEnv: CheerEnvironment | null = null;
  private currentSpeed = 13.5;
  private readonly tmpVecA = new THREE.Vector3();
  private readonly tmpVecB = new THREE.Vector3();

  private rampStartZ = -100;
  private rampEndZ = -112;
  private rampTopY = 4.6;

  private runners: MutantRunner[] = [];
  private logicalSquadCount = 1;
  private traits: SquadTraits = createDefaultTraits();
  private squadLeadPos = new THREE.Vector3(0, 0, 0);
  private runCoinsEarned = 0;
  private squadJumpY = 0;
  private squadJumpVelY = 0;
  private feverCharge = 0;
  private feverTimer = 0;
  private maxAirtimeSec = 0;
  private lastSpeechAt = 0;
  private lastShieldDeflectAt = 0;
  private towerTimer = 0;
  private wipeoutTimer = 0;
  private hazardInvulnTimer = 0;
  private slowMoTimer = 0;
  private cameraShake = 0;
  private bestBucketMult = 1;
  private totalTime = 0;
  private lastFrameMs = performance.now();
  private skyMesh: THREE.Mesh | null = null;

  constructor(private readonly container: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.container.appendChild(this.renderer.domElement);

    // Subtle full-frame cold-press watercolor paper tooth overlay
    const paperOverlay = document.createElement('div');
    paperOverlay.style.cssText = `position:absolute;inset:0;pointer-events:none;z-index:1;opacity:0.065;mix-blend-mode:multiply;background-image:url("${getPaperOverlayDataUrl()}");background-repeat:repeat;background-size:160px 160px;`;
    this.container.appendChild(paperOverlay);

    this.world.gravity.set(0, -24, 0);
    this.world.allowSleep = true;
    this.contactMat = new CANNON.ContactMaterial(this.runnerPhysMat, this.propPhysMat, {
      friction: 0.35,
      restitution: 0.45
    });
    this.world.addContactMaterial(this.contactMat);

    this.input = new InputController(this.renderer.domElement, 3.8);
    this.hud = new HudOverlay(this.container, {
      onPlayGame: () => this.beginRun(),
      onStartBoostAd: () => void this.handleStartBoostAd(),
      onOpenCrate: () => this.handleOpenCrate(),
      onUpgradeSquad: () => this.handleUpgrade('squad'),
      onUpgradeLaunch: () => this.handleUpgrade('launch'),
      onUpgradeCoins: () => this.handleUpgrade('coins'),
      onSelectSkin: (skin) => this.handleSkinSelect(skin),
      onJumpToStage: (stageNum) => this.handleJumpToStage(stageNum),
      onToggleMute: () => this.toggleMute(),
      onClaimDoubleCoins: () => void this.handleDoubleCoinsAd(),
      onReviveAd: () => void this.handleReviveAd(),
      onNextStage: () => void this.advanceStage(),
      onRetryStage: () => this.loadStage(this.save.stage)
    });

    this.setupLights();
    window.addEventListener('resize', () => this.handleResize());
    window.addEventListener('orientationchange', () => setTimeout(() => this.handleResize(), 60));
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => this.handleResize()).observe(this.container);
    }
    this.renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
    window.addEventListener('keydown', (e) => {
      if (this.phase === 'ready' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        this.beginRun();
      }
    });
    this.handleResize();
  }

  public async start(): Promise<void> {
    await this.bridge.init({
      onPauseChange: (paused) => {
        this.pausedByPlatform = paused;
        this.sound.setPlatformMuted(paused);
      },
      onPlatformAudio: (enabled) => {
        this.sound.setPlatformMuted(!enabled);
      }
    });

    this.save = await this.bridge.loadSave();
    this.sound.setUserMuted(this.save.muted);
    this.loadStage(this.save.stage);

    this.renderer.render(this.scene, this.camera);
    this.bridge.notifyFirstFrame();
    this.bridge.notifyGameReady();

    this.lastFrameMs = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  private setupLights(): void {
    const hemi = new THREE.HemisphereLight(0xfff9e6, 0x9ab086, 1.24);
    this.scene.add(hemi);

    const dir = new THREE.DirectionalLight(0xfff0c8, 1.85);
    dir.position.set(16, 26, 18);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.near = 2;
    dir.shadow.camera.far = 96;
    const d = 28;
    dir.shadow.camera.left = -d;
    dir.shadow.camera.right = d;
    dir.shadow.camera.top = d;
    dir.shadow.camera.bottom = -d;
    dir.shadow.bias = -0.0008;
    this.scene.add(dir);
  }

  private updateSkyBackdrop(topHex: string, midHex: string, bottomHex: string): void {
    if (this.skyMesh) {
      this.scene.remove(this.skyMesh);
      this.skyMesh.geometry.dispose();
      (this.skyMesh.material as THREE.Material).dispose();
    }
    this.scene.background = getSkyGouacheTexture(topHex, midHex, bottomHex);
    this.scene.fog = new THREE.FogExp2(bottomHex, 0.0036);
  }

  private handleResize(): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / Math.max(1, h);

    // Responsive FOV across 9:16 portrait mobile, 1:1 square embeds, and 16:9+ landscape displays
    this.camera.fov = this.camera.aspect < 0.72 ? 68 : this.camera.aspect < 1.0 ? 60 : 54;
    this.camera.updateProjectionMatrix();
    this.hud.setViewportMode(w, h);
  }

  private clearStageObjects(): void {
    this.runners.forEach((r) => r.disposeFromWorld(this.world, this.scene));
    this.runners = [];
    if (this.trackGroup) {
      this.scene.remove(this.trackGroup);
      this.trackGroup = null;
    }
    if (this.towerArena) {
      this.towerArena.dispose();
      this.towerArena = null;
    }
    if (this.cheerEnv) {
      this.cheerEnv.dispose();
      this.cheerEnv = null;
    }
  }

  private loadStage(stageNum: number): void {
    this.clearStageObjects();
    this.stageSpec = buildStageSpec(stageNum);
    this.updateSkyBackdrop(this.stageSpec.biome.skyTop, this.stageSpec.biome.trimColor, this.stageSpec.biome.skyBottom);

    const built = buildStageTrackAndProps(this.scene, this.stageSpec);
    this.trackGroup = built.trackGroup;
    this.gates = built.gates;
    this.hazards = built.hazards;
    this.coins = built.coins;
    this.rampStartZ = built.rampStartZ;
    this.rampEndZ = built.rampEndZ;
    this.rampTopY = built.rampTopY;

    this.towerArena = new TowerArena(this.scene, this.world, this.propPhysMat, this.rampEndZ, this.stageSpec);
    this.cheerEnv = new CheerEnvironment(this.scene, this.stageSpec.length, this.rampEndZ, this.stageSpec.biome);

    this.traits = createDefaultTraits();
    this.contactMat.restitution = this.traits.restitution;
    this.squadLeadPos.set(0, 0, 0);
    this.currentSpeed = 13.5;
    this.input.resetCenter();
    this.input.setEnabled(false);
    this.runCoinsEarned = 0;
    this.squadJumpY = 0;
    this.squadJumpVelY = 0;
    this.feverCharge = 0;
    this.feverTimer = 0;
    this.maxAirtimeSec = 0;
    this.sound.setPitchScale(1.0);
    this.boostAdUsed = false;
    this.doubleCoinsUsed = false;
    this.reviveAdUsed = false;
    this.wipeoutShown = false;
    this.bestBucketMult = 1;
    this.towerTimer = 0;
    this.wipeoutTimer = 0;
    this.hazardInvulnTimer = 0;
    this.slowMoTimer = 0;
    this.cameraShake = 0;

    this.logicalSquadCount = this.save.startSquadLevel;
    this.syncVisibleRunners();

    this.phase = 'ready';
    this.hud.setPhaseView('ready', false);
    this.hud.updateFever(0, false);
    this.hud.syncSave(this.save, this.logicalSquadCount, this.traits.activeLabels, this.stageSpec.biome.name);
    this.updateCamera(1);
  }

  private updateAudioPitch(): void {
    let p = 1.0;
    if (this.traits.overallScale < 0.72) p = 1.45;
    else if (this.traits.torsoScale > 1.35) p = 0.68;
    if (this.feverTimer > 0) p *= 1.15;
    this.sound.setPitchScale(p);
  }

  private addFeverCharge(amount: number): void {
    if (this.feverTimer > 0) return;
    this.feverCharge = Math.min(100, this.feverCharge + amount);
    if (this.feverCharge >= 100) {
      this.feverTimer = 4.5;
      this.sound.playMutate(true);
      this.hud.showToast('🔥 FEVER! GOLDEN SHIELD + 2X COINS!', true);
      this.cheerEnv?.triggerCheer(4.5);
      this.runners.forEach((r) => r.setFeverGlow(true));
      this.updateAudioPitch();
    }
    this.hud.updateFever(this.feverCharge, this.feverTimer > 0);
  }

  private hasShieldActive(): boolean {
    return this.feverTimer > 0 || this.traits.humanMeteor;
  }

  private spawnWorldBubble(worldPos: THREE.Vector3, options: string[]): void {
    const now = performance.now();
    if (now - this.lastSpeechAt < 340) return;
    this.lastSpeechAt = now;
    const p = worldPos.clone().project(this.camera);
    if (p.z > 1) return;
    const xNorm = (p.x + 1) * 0.5;
    const yNorm = (1 - p.y) * 0.5;
    const word = options[Math.floor(Math.random() * options.length)];
    this.hud.spawnSpeechBubble(xNorm, yNorm, word);
  }

  private handleOpenCrate(): void {
    if ((this.save.crateProgress ?? 0) < 3) {
      this.hud.spawnPopup(0.5, 0.45, `COMPLETE ${3 - (this.save.crateProgress ?? 0)} MORE STAGES!`, '#bae6fd');
      return;
    }
    this.sound.unlock();
    this.save.crateProgress = 0;
    const locked = SKIN_CATALOG.map((s) => s.id).filter((s) => !this.save.unlockedSkins.includes(s));
    if (locked.length > 0 && Math.random() > 0.45) {
      const gift = locked[0];
      const giftLabel = SKIN_CATALOG.find((s) => s.id === gift)?.label ?? gift;
      this.save.unlockedSkins.push(gift);
      this.save.selectedSkin = gift;
      this.sound.playWin();
      this.cheerEnv?.spawnConfettiBurst(new THREE.Vector3(0, 2, 0), 32);
      this.hud.spawnPopup(0.5, 0.38, `🎁 UNLOCKED ${giftLabel.toUpperCase()}!`, '#92400e');
      void this.bridge.writeSave(this.save);
      this.loadStage(this.save.stage);
      return;
    }
    const coinBonus = 150 + this.save.stage * 25;
    this.save.coins += coinBonus;
    this.sound.playWin();
    this.cheerEnv?.spawnConfettiBurst(new THREE.Vector3(0, 2, 0), 32);
    this.hud.spawnPopup(0.5, 0.38, `🎁 CRATE BONUS: +${coinBonus} COINS!`, '#fde047');
    void this.bridge.writeSave(this.save);
    this.hud.syncSave(this.save, this.logicalSquadCount, this.traits.activeLabels, this.stageSpec.biome.name);
  }

  private beginRun(): void {
    if (this.phase !== 'ready') return;
    this.sound.unlock();
    this.sound.playClonePop();
    this.phase = 'running';
    this.input.resetCenter();
    this.input.setEnabled(true);
    this.hud.setPhaseView('running');
    this.cheerEnv?.triggerCheer(1.6);
    this.hud.spawnPopup(0.5, 0.25, 'LET\'S GO!!', '#4ade80');
    this.bridge.notifyGameplayStart();
  }

  private syncVisibleRunners(): void {
    const desiredVisible = Math.min(MAX_VISIBLE_RUNNERS, Math.max(1, this.logicalSquadCount));
    const runningList = this.runners.filter((r) => r.mode === 'running');

    while (runningList.length < desiredVisible) {
      const idx = runningList.length;
      const r = new MutantRunner(this.save.selectedSkin, idx, this.traits);
      const angle = idx * 2.39996;
      const radius = idx === 0 ? 0 : Math.min(2.2, 0.42 * Math.sqrt(idx));
      r.localOffset.set(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.85);
      r.root.position.set(this.squadLeadPos.x + r.localOffset.x, this.squadLeadPos.y, this.squadLeadPos.z + r.localOffset.y);
      this.scene.add(r.root);
      this.runners.push(r);
      runningList.push(r);
    }

    while (runningList.length > desiredVisible) {
      const victim = runningList.pop()!;
      const idx = this.runners.indexOf(victim);
      if (idx >= 0) this.runners.splice(idx, 1);
      victim.disposeFromWorld(this.world, this.scene);
    }

    // Recompute compact spiral offsets
    runningList.forEach((r, idx) => {
      const angle = idx * 2.39996;
      const radius = idx === 0 ? 0 : Math.min(2.3, 0.44 * Math.sqrt(idx));
      r.localOffset.set(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.8);
      r.applyTraits(this.traits);
    });
  }

  private async handleStartBoostAd(): Promise<void> {
    if (this.phase !== 'ready' || this.boostAdUsed || this.adInProgress) return;
    this.adInProgress = true;
    this.sound.unlock();
    try {
      const ok = await this.bridge.showRewardedAd(
        (active) => {
          this.pausedByPlatform = active;
          this.sound.setPlatformMuted(active);
        },
        'start_x3'
      );
      if (ok) {
        this.boostAdUsed = true;
        this.logicalSquadCount *= 3;
        this.syncVisibleRunners();
        this.sound.playClonePop();
        this.cheerEnv?.triggerCheer(1.4);
        this.hud.spawnPopup(0.5, 0.36, 'x3 START SQUAD!', '#15803d');
        this.hud.syncSave(this.save, this.logicalSquadCount, this.traits.activeLabels, this.stageSpec.biome.name);
        this.hud.setPhaseView('ready', true);
      } else {
        this.hud.spawnPopup(0.5, 0.42, 'FINISH AD TO UNLOCK x3!', '#b45309');
      }
    } finally {
      this.adInProgress = false;
    }
  }

  private handleUpgrade(type: 'squad' | 'launch' | 'coins'): void {
    this.sound.unlock();
    if (type === 'squad') {
      const cost = getUpgradeCost(50, this.save.startSquadLevel);
      if (this.save.coins < cost) return;
      this.save.coins -= cost;
      this.save.startSquadLevel++;
      this.logicalSquadCount = this.save.startSquadLevel;
      this.syncVisibleRunners();
    } else if (type === 'launch') {
      const cost = getUpgradeCost(60, this.save.launchPowerLevel);
      if (this.save.coins < cost) return;
      this.save.coins -= cost;
      this.save.launchPowerLevel++;
    } else {
      const cost = getUpgradeCost(75, this.save.coinMultLevel);
      if (this.save.coins < cost) return;
      this.save.coins -= cost;
      this.save.coinMultLevel++;
    }
    this.sound.playCoin();
    void this.bridge.writeSave(this.save);
    this.hud.syncSave(this.save, this.logicalSquadCount, this.traits.activeLabels, this.stageSpec.biome.name);
  }

  private handleSkinSelect(skin: SkinId): void {
    this.sound.unlock();
    const spec = SKIN_CATALOG.find((s) => s.id === skin);
    const cost = spec?.cost ?? 0;
    if (!this.save.unlockedSkins.includes(skin)) {
      if (this.save.coins < cost) {
        this.hud.spawnPopup(0.5, 0.65, `NEED ${cost} COINS!`, '#b91c1c');
        return;
      }
      this.save.coins -= cost;
      this.save.unlockedSkins.push(skin);
    }
    this.save.selectedSkin = skin;
    this.sound.playClonePop();
    void this.bridge.writeSave(this.save);
    this.loadStage(this.save.stage);
  }

  private handleJumpToStage(stageNum: number): void {
    this.sound.unlock();
    this.sound.playClonePop();
    this.save.stage = Math.max(1, stageNum);
    void this.bridge.writeSave(this.save);
    this.loadStage(this.save.stage);
  }

  private toggleMute(): void {
    this.save.muted = !this.save.muted;
    this.sound.setUserMuted(this.save.muted);
    void this.bridge.writeSave(this.save);
    this.hud.syncSave(this.save, this.logicalSquadCount, this.traits.activeLabels, this.stageSpec.biome.name);
  }

  private async handleDoubleCoinsAd(): Promise<void> {
    if (this.doubleCoinsUsed || this.adInProgress) return;
    this.adInProgress = true;
    try {
      const ok = await this.bridge.showRewardedAd(
        (active) => {
          this.pausedByPlatform = active;
          this.sound.setPlatformMuted(active);
        },
        'double_coins'
      );
      if (ok) {
        this.doubleCoinsUsed = true;
        this.save.coins += this.runCoinsEarned;
        this.runCoinsEarned *= 2;
        this.sound.playWin();
        void this.bridge.writeSave(this.save);
        this.hud.syncSave(this.save, this.logicalSquadCount, this.traits.activeLabels, this.stageSpec.biome.name);
        this.hud.spawnPopup(0.5, 0.25, `+${Math.round(this.runCoinsEarned / 2)} BONUS COINS!`, '#b45309');
        this.hud.showResults({
          stage: this.save.stage,
          destructionPct: this.towerArena?.getDestructionPercent() ?? 0,
          bucketMult: this.bestBucketMult,
          earnedCoins: this.runCoinsEarned,
          doubleUsed: true,
          stars: this.save.stageStars?.[this.save.stage] ?? 1,
          maxAirtimeSec: this.maxAirtimeSec,
          bossDefeated: Boolean(this.towerArena?.bossDefeated)
        });
      } else {
        this.hud.spawnPopup(0.5, 0.32, 'WATCH FULL AD FOR 2X COINS!', '#b45309');
      }
    } finally {
      this.adInProgress = false;
    }
  }

  private async handleReviveAd(): Promise<void> {
    if (this.phase !== 'wipeout' || this.reviveAdUsed || this.adInProgress) return;
    this.adInProgress = true;
    this.sound.unlock();
    try {
      const ok = await this.bridge.showRewardedAd(
        (active) => {
          this.pausedByPlatform = active;
          this.sound.setPlatformMuted(active);
        },
        'revive_squad'
      );
      if (ok) {
        this.reviveAdUsed = true;
        this.logicalSquadCount = 3;
        this.squadJumpY = 0;
        this.squadJumpVelY = 0;
        this.hazardInvulnTimer = 1.4;
        this.wipeoutTimer = 0;
        this.wipeoutShown = false;
        this.syncVisibleRunners();
        this.phase = 'running';
        this.input.setEnabled(true);
        this.sound.playClonePop();
        this.hud.setPhaseView('running');
        this.hud.showToast('REVIVED +3 CLONES!', true);
        this.hud.syncSave(this.save, this.logicalSquadCount, this.traits.activeLabels, this.stageSpec.biome.name);
      } else {
        this.hud.spawnPopup(0.5, 0.32, 'WATCH FULL AD TO REVIVE!', '#b45309');
      }
    } finally {
      this.adInProgress = false;
    }
  }

  private triggerWipeout(): void {
    if (this.phase === 'wipeout') return;
    this.phase = 'wipeout';
    this.wipeoutTimer = 0;
    this.wipeoutShown = false;
    this.slowMoTimer = 0.65;
    this.input.setEnabled(false);
    this.hud.showToast('WIPED OUT!!', false);
    this.bridge.notifyGameplayStop();
  }

  private async advanceStage(): Promise<void> {
    if (this.adInProgress) return;
    this.adInProgress = true;
    try {
      this.save.stage++;
      this.save.runsCompleted++;
      this.save.crateProgress = Math.min(3, (this.save.crateProgress ?? 0) + 1);
      void this.bridge.writeSave(this.save);
      await this.bridge.showInterstitial(
        (active) => {
          this.pausedByPlatform = active;
          this.sound.setPlatformMuted(active);
        },
        'stage_clear'
      );
      this.loadStage(this.save.stage);
    } finally {
      this.adInProgress = false;
    }
  }

  private loop(nowMs: number): void {
    const rawDt = Math.min(0.05, Math.max(0.001, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;

    if (!this.pausedByPlatform) {
      let dt = rawDt;
      if (this.slowMoTimer > 0) {
        this.slowMoTimer -= rawDt;
        dt *= 0.48;
      }
      this.totalTime += dt;
      this.stepSimulation(dt);
      this.hud.tick(rawDt);
    }

    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame((t) => this.loop(t));
  }

  private stepHazardsAndCoinsVisuals(dt: number, simTime: number): void {
    for (const h of this.hazards) {
      if (h.type === 'sweeper' && h.spinnerPivot) {
        h.spinnerPivot.rotation.y += h.speed * dt;
        h.mesh.updateWorldMatrix(true, true);
      } else if (h.type === 'pendulum') {
        const arm = h.mesh.getObjectByName('pendulumArm');
        if (arm) arm.rotation.z = Math.sin(simTime * h.speed) * 0.85;
        h.mesh.updateWorldMatrix(true, true);
      } else if (h.type === 'sliding_crusher' && h.crusherBox) {
        h.crusherBox.position.x = Math.sin(simTime * h.speed) * 2.75;
        h.mesh.updateWorldMatrix(true, true);
      } else if (h.type === 'spring_jump' && h.bonusRing) {
        h.bonusRing.rotation.y += 2.6 * dt;
      }
    }
    for (const c of this.coins) {
      if (!c.collected) {
        c.mesh.rotation.z += 3.2 * dt;
        c.mesh.position.y = c.baseY + Math.sin(simTime * 3.8 + c.phase) * 0.14;
      }
    }
  }

  private stepSimulation(dt: number): void {
    this.input.update(dt);
    if (this.feverTimer > 0) {
      this.feverTimer -= dt;
      this.feverCharge = Math.max(0, (this.feverTimer / 4.5) * 100);
      this.hud.updateFever(this.feverCharge, this.feverTimer > 0);
      if (this.feverTimer <= 0) {
        this.feverTimer = 0;
        this.feverCharge = 0;
        this.runners.forEach((r) => r.setFeverGlow(this.traits.humanMeteor));
        this.updateAudioPitch();
        this.hud.updateFever(0, false);
      }
    }
    this.cheerEnv?.update(this.totalTime, dt);

    if (this.phase === 'ready') {
      if (this.hazardInvulnTimer > 0) this.hazardInvulnTimer = Math.max(0, this.hazardInvulnTimer - dt);
      this.stepHazardsAndCoinsVisuals(dt, this.totalTime);
      for (const r of this.runners) {
        r.updateIdleWave(this.totalTime, dt, new THREE.Vector3(r.localOffset.x, 0, r.localOffset.y));
      }
      this.updateCamera(dt);
      return;
    }

    if (this.phase === 'running' || this.phase === 'ramp') {
      // Distance-locked substepping guarantees zero frame tunneling even at 22 m/s Rocket Boots + mobile 30fps
      const maxMove = Math.max(13.5, this.currentSpeed) * dt;
      const substeps = Math.min(5, Math.max(1, Math.ceil(maxMove / 0.24)));
      const subDt = dt / substeps;
      let stepTime = this.totalTime - dt;

      const rampLen = Math.max(1, this.rampStartZ - this.rampEndZ);
      const rampSlope = Math.atan2(this.rampTopY, rampLen);
      const getRampY = (z: number): number => {
        if (z >= this.rampStartZ) return 0;
        const t = THREE.MathUtils.clamp((this.rampStartZ - z) / rampLen, 0, 1);
        return t * this.rampTopY;
      };

      for (let step = 0; step < substeps; step++) {
        if (this.phase !== 'running' && this.phase !== 'ramp') break;
        stepTime += subDt;
        if (this.hazardInvulnTimer > 0) {
          this.hazardInvulnTimer = Math.max(0, this.hazardInvulnTimer - subDt);
        }

        this.stepHazardsAndCoinsVisuals(subDt, stepTime);

        const targetSpeed = this.phase === 'ramp' ? Math.max(15.5, 13.5 * this.traits.speedMult) : 13.5 * this.traits.speedMult;
        this.currentSpeed = THREE.MathUtils.lerp(this.currentSpeed, targetSpeed, Math.min(1, 6.5 * subDt));
        const prevX = this.squadLeadPos.x;
        this.squadLeadPos.z -= this.currentSpeed * subDt;

        const steerRate = this.traits.slippery ? 3.5 : 12.0;
        this.squadLeadPos.x = THREE.MathUtils.lerp(this.squadLeadPos.x, this.input.getTargetX(), Math.min(1, steerRate * subDt));
        this.squadLeadPos.x = Math.max(-3.9, Math.min(3.9, this.squadLeadPos.x));
        const leanX = THREE.MathUtils.clamp((this.squadLeadPos.x - prevX) / Math.max(0.001, subDt * 8), -1, 1);

        if (this.squadJumpY > 0 || this.squadJumpVelY > 0) {
          this.squadJumpY += this.squadJumpVelY * subDt;
          this.squadJumpVelY -= 28 * subDt;
          if (this.squadJumpY <= 0) {
            this.squadJumpY = 0;
            this.squadJumpVelY = 0;
          }
        }

        if (this.squadLeadPos.z <= this.rampStartZ && this.phase === 'running') {
          this.phase = 'ramp';
          this.squadJumpY = 0;
          this.squadJumpVelY = 0;
          this.sound.playLaunch();
          this.cheerEnv?.triggerCheer(2.6);
        }
        if (this.phase === 'ramp') {
          const tRamp = THREE.MathUtils.clamp((this.rampStartZ - this.squadLeadPos.z) / rampLen, 0, 1);
          this.squadLeadPos.y = tRamp * this.rampTopY;
          if (tRamp >= 1) {
            this.launchSquadIntoTower();
            return;
          }
        }

        const isAirborne = this.squadJumpY > 0.15;
        for (const r of this.runners) {
          if (r.mode === 'running') {
            const desiredZ = this.squadLeadPos.z + r.localOffset.y;
            const onRamp = desiredZ < this.rampStartZ;
            const desired = new THREE.Vector3(
              THREE.MathUtils.clamp(this.squadLeadPos.x + r.localOffset.x, -4.3, 4.3),
              getRampY(desiredZ) + this.squadJumpY,
              desiredZ
            );
            const tilt = onRamp ? rampSlope * 0.45 : isAirborne ? -0.22 : 0;
            const bounceW = onRamp || isAirborne ? 0.12 : 1.0;
            r.updateRunning(stepTime, subDt, desired, leanX, tilt, bounceW);
          }
        }

        if (this.phase === 'running') {
          this.checkGateCrossings();
          this.checkHazardsAndCoins();
        }
      }
    } else {
      if (this.hazardInvulnTimer > 0) this.hazardInvulnTimer = Math.max(0, this.hazardInvulnTimer - dt);
      this.stepHazardsAndCoinsVisuals(dt, this.totalTime);
    }

    // Step Cannon.js physics with higher substeps so fast catapult launches never tunnel tower props
    this.world.step(1 / 60, dt, 5);
    for (const r of this.runners) {
      if (r.mode === 'ragdoll') {
        r.syncFromRagdoll(this.totalTime);
      }
    }

    if (this.phase === 'tower' && this.towerArena) {
      const gained = this.towerArena.update(
        dt,
        (intensity) => {
          this.sound.playSmash(intensity);
          this.cameraShake = Math.max(this.cameraShake, 0.14 * intensity);
        },
        () => {
          this.sound.playBoom();
          this.cameraShake = 0.42;
          this.hud.spawnPopup(0.5, 0.35, 'KABOOM!!', '#fb923c');
        },
        () => {
          this.runCoinsEarned += 150;
          this.sound.playWin();
          this.cheerEnv?.triggerCheer(4.0);
          this.hud.spawnPopup(0.5, 0.2, '👑 BOSS KO!! +150 COINS!', '#fde047');
          this.bridge.notifyHappyTime();
        }
      );

      if (gained > 0) {
        const mult = 1 + (this.save.coinMultLevel - 1) * 0.2;
        this.runCoinsEarned += Math.round((gained / 6) * mult);
      }

      // Track deepest landing bucket and airtime of flying ragdolls
      let anyAirborne = false;
      for (const r of this.runners) {
        if (r.mode === 'ragdoll' && r.body) {
          if (r.body.position.y > 1.35) anyAirborne = true;
          for (const b of this.towerArena.buckets) {
            if (r.body.position.z >= b.zMin && r.body.position.z <= b.zMax && r.body.position.y < 3.4) {
              if (b.multiplier > this.bestBucketMult) {
                this.bestBucketMult = b.multiplier;
                this.hud.spawnPopup(
                  0.5,
                  0.24,
                  b.multiplier >= 5 ? 'x5 JACKPOT!!' : `DISTANCE x${b.multiplier}!`,
                  '#4ade80'
                );
                if (b.multiplier >= 5) this.bridge.notifyHappyTime();
              }
            }
          }
        }
      }
      if (anyAirborne) {
        this.maxAirtimeSec += dt;
      }

      this.hud.updateDestruction(this.towerArena.getDestructionPercent());
      this.towerTimer += dt;
      if (this.towerTimer > 4.2) {
        this.finishStage();
      }
    }

    if (this.phase === 'wipeout') {
      this.wipeoutTimer += dt;
      if (this.wipeoutTimer >= 1.05 && !this.wipeoutShown) {
        this.wipeoutShown = true;
        this.hud.showWipeout(this.save.stage, this.reviveAdUsed);
      }
    }

    this.updateCamera(dt);
  }

  private applyMutateAndCheckSynergy(mutation: MutationId): void {
    const res = applyMutationToTraits(this.traits, mutation);
    this.contactMat.restitution = this.traits.restitution;
    this.sound.playMutate(true);
    this.updateAudioPitch();
    this.addFeverCharge(14);
    this.cheerEnv?.triggerCheer(1.8);
    this.cheerEnv?.spawnConfettiBurst(this.squadLeadPos.clone().add(new THREE.Vector3(0, 1.5, 0)), 18);

    if (res.unlockedSynergy) {
      const syn = res.unlockedSynergy;
      if (!this.save.discoveredSynergies.includes(syn.id)) {
        this.save.discoveredSynergies.push(syn.id);
        void this.bridge.writeSave(this.save);
      }
      this.hud.showToast(`SYNERGY: ${syn.title}`, true);
      this.hud.spawnPopup(0.5, 0.22, `★ NEW COMBO: ${syn.title}`, '#fde047');
    } else {
      this.hud.showToast(res.message, true);
    }
  }

  private checkGateCrossings(): void {
    for (const g of this.gates) {
      if (!g.triggered && this.squadLeadPos.z <= g.z) {
        g.triggered = true;
        const chosen = this.squadLeadPos.x < 0 ? g.leftSpec : g.rightSpec;
        if (chosen.kind === 'count') {
          this.logicalSquadCount = applyGateToCount(this.logicalSquadCount, chosen);
          this.sound.playClonePop();
          this.hud.showToast(chosen.label, true);
          this.addFeverCharge(10);
          this.cheerEnv?.triggerCheer(1.6);
        } else if (chosen.kind === 'mutate' && chosen.mutation) {
          this.applyMutateAndCheckSynergy(chosen.mutation);
        } else if (chosen.kind === 'mystery') {
          const roll = Math.random();
          if (roll < 0.3) {
            this.logicalSquadCount *= 4;
            this.sound.playWin();
            this.hud.showToast('MYSTERY: x4 CLONES!!', true);
            this.cheerEnv?.triggerCheer(2.2);
          } else if (roll < 0.6) {
            const pool: MutationId[] = ['giant_head', 'noodle_legs', 'mega_sumo', 'rubber_bones', 'rocket_boots'];
            const m1 = pool[Math.floor(Math.random() * pool.length)];
            const m2 = pool[(pool.indexOf(m1) + 2) % pool.length];
            this.applyMutateAndCheckSynergy(m1);
            this.applyMutateAndCheckSynergy(m2);
          } else if (roll < 0.85) {
            this.addFeverCharge(100);
          } else {
            this.logicalSquadCount = Math.max(1, this.logicalSquadCount - 2);
            this.sound.playMutate(false);
            this.hud.showToast('MYSTERY PRANK: -2!', false);
          }
        } else if (chosen.kind === 'trap') {
          if (chosen.trapType === 'slippery') {
            this.traits.slippery = true;
            this.traits.activeLabels.push('SLIPPERY');
          } else {
            this.logicalSquadCount = applyGateToCount(this.logicalSquadCount, chosen);
          }
          this.sound.playMutate(false);
          this.hud.showToast(chosen.label, false);
        }
        this.syncVisibleRunners();
        this.hud.syncSave(this.save, this.logicalSquadCount, this.traits.activeLabels);
        g.group.visible = false;
      }
    }
  }

  private triggerShieldDeflect(worldPos: THREE.Vector3): void {
    const now = performance.now();
    if (now - this.lastShieldDeflectAt < 220) return;
    this.lastShieldDeflectAt = now;
    this.sound.playShieldDeflect();
    this.cameraShake = Math.max(this.cameraShake, 0.14);
    this.cheerEnv?.spawnConfettiBurst(worldPos, 10);
    this.spawnWorldBubble(worldPos, ['SHIELD!!', 'CLANG!', 'NOPE!']);
  }

  private knockRunnerOut(r: MutantRunner, kickDir: CANNON.Vec3): boolean {
    this.spawnWorldBubble(r.root.position, ['BONK!', 'MY SPINE!', 'WHEEE!', 'OOF!']);
    r.convertToRagdoll(this.world, this.runnerPhysMat, kickDir, false);
    this.logicalSquadCount = Math.max(0, this.logicalSquadCount - 1);
    this.sound.playBonk();
    this.cameraShake = Math.max(this.cameraShake, 0.22);
    this.hud.syncSave(this.save, this.logicalSquadCount, this.traits.activeLabels);
    if (this.logicalSquadCount <= 0) {
      this.triggerWipeout();
      return true;
    }
    return false;
  }

  private checkHazardsAndCoins(): void {
    const collider = getRunnerCollider(this.traits);
    const runningList = this.runners.filter((r) => r.mode === 'running');
    const magnetRadius = this.traits.magnetic ? 5.2 : 1.75;

    for (const c of this.coins) {
      if (c.collected) continue;
      const distLead = c.mesh.position.distanceTo(this.squadLeadPos);
      const directHit =
        distLead < (this.traits.magnetic ? 1.35 : 1.75) ||
        runningList.some((r) => Math.hypot(r.root.position.x - c.mesh.position.x, r.root.position.z - c.mesh.position.z) < 0.85 + collider.bodyRadius);

      if (this.traits.magnetic && distLead < magnetRadius && !directHit) {
        c.mesh.position.lerp(this.squadLeadPos, 0.16);
      } else if (directHit) {
        c.collected = true;
        c.mesh.visible = false;
        const mult = (1 + (this.save.coinMultLevel - 1) * 0.2) * (this.feverTimer > 0 ? 2 : 1);
        this.runCoinsEarned += Math.round(5 * mult);
        this.sound.playCoin();
        this.addFeverCharge(5);
        this.hud.syncSave(this.save, this.logicalSquadCount, this.traits.activeLabels, this.stageSpec.biome.name);
      }
    }

    const shielded = this.hasShieldActive();
    const barrelOffsets: ReadonlyArray<readonly [number, number]> = [
      [-0.75, 0],
      [0.75, 0],
      [0, -0.9]
    ];

    for (const h of this.hazards) {
      const runningSnapshot = this.runners.filter((r) => r.mode === 'running');
      if (runningSnapshot.length === 0) break;

      if (h.type === 'boost_pad') {
        if (
          !h.triggered &&
          runningSnapshot.some((r) =>
            runnerHitsBox(r.root.position.x, r.root.position.y, r.root.position.z, collider, h.x, 0, 0.45, h.z, 1.35, 1.65)
          )
        ) {
          h.triggered = true;
          this.traits.speedMult = Math.min(1.65, this.traits.speedMult + 0.22);
          this.sound.playMutate(true);
          this.hud.showToast('SPEED BOOST!', true);
          this.cheerEnv?.triggerCheer(1.6);
        }
      } else if (h.type === 'spring_jump') {
        if (
          !h.triggered &&
          runningSnapshot.some((r) =>
            runnerHitsVerticalCylinder(r.root.position.x, r.root.position.y, r.root.position.z, collider, h.x, 0, 0.52, h.z, 1.45)
          )
        ) {
          h.triggered = true;
          this.squadJumpY = 0.05;
          this.squadJumpVelY = 12.6 * (1 + (this.traits.legScale - 1) * 0.2);
          this.sound.playMutate(true);
          this.hud.showToast('MEGA JUMP!!', true);
          this.cheerEnv?.triggerCheer(1.8);
        } else if (
          h.triggered &&
          h.bonusRing &&
          h.bonusRing.visible &&
          runningSnapshot.some(
            (r) =>
              Math.abs(r.root.position.z - (h.z - 4.6)) < 1.15 &&
              Math.abs(r.root.position.x - h.x) <= 1.85 + collider.bodyRadius &&
              r.root.position.y + collider.topLocalY >= 1.55
          )
        ) {
          h.bonusRing.visible = false;
          this.runCoinsEarned += 25;
          this.sound.playCoin();
          this.addFeverCharge(16);
          this.hud.spawnPopup(0.5, 0.26, 'AIR RING +25!', '#15803d');
          this.cheerEnv?.spawnConfettiBurst(new THREE.Vector3(h.x, 3.0, h.z - 4.6), 20);
          this.hud.syncSave(this.save, this.logicalSquadCount, this.traits.activeLabels, this.stageSpec.biome.name);
        }
      } else if (h.type === 'smash_wall' && !h.triggered) {
        const halfW = (h.width ?? 3.8) / 2;
        const wallHits = runningSnapshot.filter((r) =>
          runnerHitsBox(r.root.position.x, r.root.position.y, r.root.position.z, collider, h.x, 0, 2.48, h.z, halfW, 0.22)
        );
        if (wallHits.length > 0) {
          h.triggered = true;
          h.mesh.visible = false;
          const canCrushBrick = shielded || this.traits.torsoScale > 1.35 || this.traits.headScale > 1.8 || this.logicalSquadCount >= 6;
          if (h.variant === 'glass' || canCrushBrick) {
            const reward = h.variant === 'glass' ? 15 : 40;
            this.runCoinsEarned += reward;
            this.addFeverCharge(15);
            this.sound.playSmash(1.5);
            this.cameraShake = 0.24;
            this.cheerEnv?.triggerCheer(1.8);
            this.cheerEnv?.spawnConfettiBurst(new THREE.Vector3(h.x, 1.4, h.z), 22);
            this.hud.showToast(h.variant === 'glass' ? `GLASS SHATTER +${reward}!` : `BRICK CRUSH +${reward}!!`, true);
            this.hud.syncSave(this.save, this.logicalSquadCount, this.traits.activeLabels, this.stageSpec.biome.name);
          } else {
            this.sound.playSmash(1.2);
            this.hud.showToast('BRICK BONK!', false);
            for (const r of wallHits.slice(0, 2)) {
              if (this.knockRunnerOut(r, new CANNON.Vec3((Math.random() - 0.5) * 10, 10, 8))) return;
            }
          }
        }
      } else if (h.type === 'low_laser') {
        const halfW = (h.width ?? 3.8) / 2;
        if (this.hazardInvulnTimer <= 0) {
          for (const r of runningSnapshot) {
            const rx = r.root.position.x;
            const ry = r.root.position.y;
            const rz = r.root.position.z;
            const hitPostL = runnerHitsVerticalCylinder(rx, ry, rz, collider, h.x - halfW, 0, 2.05, h.z, 0.24);
            const hitPostR = runnerHitsVerticalCylinder(rx, ry, rz, collider, h.x + halfW, 0, 2.05, h.z, 0.24);
            const hitBeam = runnerHitsHorizontalBar(rx, ry, rz, collider, h.x - halfW, h.z, h.x + halfW, h.z, 1.38, 0.14);
            if (hitPostL || hitPostR || hitBeam) {
              if (shielded) {
                this.triggerShieldDeflect(r.root.position.clone().setY(ry + 1.1));
                break;
              }
              if (this.knockRunnerOut(r, new CANNON.Vec3((Math.random() - 0.5) * 10, 11, 6))) return;
            }
          }
        }
        // Grant Tiny Limbo reward cleanly when short runners duck under beam without hitting posts
        if (
          !h.triggered &&
          collider.topLocalY < 1.22 &&
          runningSnapshot.some(
            (r) =>
              r.root.position.y + collider.topLocalY < 1.22 &&
              Math.abs(r.root.position.x - h.x) <= halfW - 0.25 &&
              Math.abs(r.root.position.z - h.z) <= 0.45
          )
        ) {
          h.triggered = true;
          this.runCoinsEarned += 20;
          this.addFeverCharge(15);
          this.sound.playCoin();
          this.hud.showToast('TINY LIMBO +20!', true);
          this.cheerEnv?.triggerCheer(1.5);
          this.hud.syncSave(this.save, this.logicalSquadCount, this.traits.activeLabels, this.stageSpec.biome.name);
        }
      } else if (h.type === 'barrel_cluster' && !h.triggered && this.hazardInvulnTimer <= 0) {
        const hitRunner = runningSnapshot.find((r) =>
          barrelOffsets.some(([bx, bz]) =>
            runnerHitsVerticalCylinder(r.root.position.x, r.root.position.y, r.root.position.z, collider, h.x + bx, 0, 1.38, h.z + bz, 0.45)
          )
        );
        if (hitRunner) {
          if (shielded) {
            this.triggerShieldDeflect(hitRunner.root.position.clone().setY(hitRunner.root.position.y + 1.0));
          } else {
            h.triggered = true;
            h.mesh.visible = false;
            this.sound.playBoom();
            this.cameraShake = 0.36;
            this.cheerEnv?.spawnConfettiBurst(new THREE.Vector3(h.x, 1.2, h.z), 24);
            this.hud.showToast('BARREL BOOM!!', false);
            let blasted = 0;
            for (const r of runningSnapshot) {
              if (blasted >= 2) break;
              if (Math.hypot(r.root.position.x - h.x, r.root.position.z - h.z) < 2.6 + collider.bodyRadius) {
                blasted++;
                if (this.knockRunnerOut(r, new CANNON.Vec3((r.root.position.x - h.x) * 8, 14, 7))) return;
              }
            }
          }
        }
      } else if (h.type === 'sliding_crusher' && h.crusherBox && this.hazardInvulnTimer <= 0) {
        h.crusherBox.getWorldPosition(this.tmpVecA);
        const halfW = (h.width ?? 2.5) / 2;
        for (const r of runningSnapshot) {
          if (runnerHitsBox(r.root.position.x, r.root.position.y, r.root.position.z, collider, this.tmpVecA.x, 0, 1.88, h.z, halfW, 0.55)) {
            if (shielded) {
              this.triggerShieldDeflect(r.root.position.clone().setY(r.root.position.y + 1.1));
              break;
            }
            const pushX = r.root.position.x >= this.tmpVecA.x ? 10 : -10;
            if (this.knockRunnerOut(r, new CANNON.Vec3(pushX, 12, 6))) return;
          }
        }
      } else if (h.type === 'pendulum' && h.pendulumBall && this.hazardInvulnTimer <= 0) {
        h.pendulumBall.getWorldPosition(this.tmpVecA);
        for (const r of runningSnapshot) {
          if (
            runnerHitsSphere(
              r.root.position.x,
              r.root.position.y,
              r.root.position.z,
              collider,
              this.tmpVecA.x,
              this.tmpVecA.y,
              this.tmpVecA.z,
              0.75
            )
          ) {
            if (shielded) {
              this.triggerShieldDeflect(r.root.position.clone().setY(r.root.position.y + 1.1));
              break;
            }
            const kickDir = new CANNON.Vec3((r.root.position.x - this.tmpVecA.x) * 8 + (Math.random() - 0.5) * 6, 12 + Math.random() * 5, 5);
            if (this.knockRunnerOut(r, kickDir)) return;
          }
        }
      } else if (h.type === 'sweeper' && h.barTipA && h.barTipB && this.hazardInvulnTimer <= 0) {
        h.barTipA.getWorldPosition(this.tmpVecA);
        h.barTipB.getWorldPosition(this.tmpVecB);
        for (const r of runningSnapshot) {
          const rx = r.root.position.x;
          const ry = r.root.position.y;
          const rz = r.root.position.z;
          const hitBar = runnerHitsHorizontalBar(rx, ry, rz, collider, this.tmpVecA.x, this.tmpVecA.z, this.tmpVecB.x, this.tmpVecB.z, 0.92, 0.30);
          const hitHub = runnerHitsVerticalCylinder(rx, ry, rz, collider, h.x, 0, 1.65, h.z, 0.52);
          if (hitBar || hitHub) {
            if (shielded) {
              this.triggerShieldDeflect(r.root.position.clone().setY(ry + 1.1));
              break;
            }
            if (this.knockRunnerOut(r, new CANNON.Vec3((Math.random() - 0.5) * 14, 12 + Math.random() * 5, 6))) return;
          }
        }
      }
    }

    if (this.phase === 'running' && this.logicalSquadCount > 0 && !this.runners.some((r) => r.mode === 'running')) {
      this.syncVisibleRunners();
      this.hazardInvulnTimer = 0.55;
    }
  }

  private launchSquadIntoTower(): void {
    this.phase = 'tower';
    this.towerTimer = 0;
    this.slowMoTimer = 0.72;
    this.input.setEnabled(false);
    this.hud.setPhaseView('tower');
    this.hud.showToast('WALLAAA!! SMASH TIME!', true);
    this.cheerEnv?.triggerCheer(4.2);
    this.cheerEnv?.spawnConfettiBurst(new THREE.Vector3(-4.5, this.rampTopY + 0.5, this.rampEndZ), 26);
    this.cheerEnv?.spawnConfettiBurst(new THREE.Vector3(4.5, this.rampTopY + 0.5, this.rampEndZ), 26);
    this.bridge.notifyGameplayStop(); // tower phase isn't "gameplay" in CG's eyes

    const running = this.runners.filter((r) => r.mode === 'running');
    const useJointed = running.length <= 18;

    running.forEach((r, i) => {
      const spreadX = (r.localOffset.x * 1.1) + (Math.random() - 0.5) * 1.4;
      const { upY, fwdZ } = computeLaunchVelocity(
        this.save.launchPowerLevel,
        this.traits.legScale,
        i,
        Math.random(),
        Math.random()
      );
      r.convertToRagdoll(this.world, this.runnerPhysMat, new CANNON.Vec3(spreadX, upY, fwdZ), useJointed);
      if (i === 0) {
        this.spawnWorldBubble(r.root.position, ['WALLAAA!!', 'FLYINGGG!', 'WOOO!!']);
      }
    });
  }

  private finishStage(): void {
    this.phase = 'results';
    const pct = this.towerArena?.getDestructionPercent() ?? 0;
    const bossDefeated = Boolean(this.towerArena?.bossDefeated);
    const stars = pct >= 85 || bossDefeated ? 3 : pct >= 55 ? 2 : 1;
    this.save.stageStars[this.save.stage] = Math.max(this.save.stageStars[this.save.stage] ?? 0, stars);

    const stageBonus = 25 + this.save.stage * 10;
    this.runCoinsEarned = Math.max(15, (this.runCoinsEarned + stageBonus) * this.bestBucketMult);

    this.save.coins += this.runCoinsEarned;
    this.sound.playWin();
    this.bridge.sendScore(this.towerArena ? this.towerArena.currentTowerPoints * this.bestBucketMult : 100);
    void this.bridge.writeSave(this.save);
    this.bridge.notifyGameplayStop();
    if (stars >= 3) this.bridge.notifyHappyTime();

    this.hud.syncSave(this.save, this.logicalSquadCount, this.traits.activeLabels);
    this.hud.showResults({
      stage: this.save.stage,
      destructionPct: pct,
      bucketMult: this.bestBucketMult,
      earnedCoins: this.runCoinsEarned,
      doubleUsed: this.doubleCoinsUsed,
      stars,
      maxAirtimeSec: this.maxAirtimeSec,
      bossDefeated
    });
  }

  private updateCamera(dt: number): void {
    const portraitFactor = this.camera.aspect < 0.72 ? 1.32 : this.camera.aspect < 1.0 ? 1.14 : 1.0;
    let desiredPos: THREE.Vector3;
    let lookTarget: THREE.Vector3;

    if (this.phase === 'ready') {
      const orbitX = Math.sin(this.totalTime * 0.45) * 4.2;
      desiredPos = new THREE.Vector3(orbitX, 4.4 * portraitFactor, 7.6 * portraitFactor);
      lookTarget = new THREE.Vector3(0, 1.4, -2.5);
    } else if (this.phase === 'tower' || this.phase === 'results') {
      const towerFocusZ = this.rampEndZ - 21;
      desiredPos = new THREE.Vector3(13.5 * portraitFactor, 13.0 * portraitFactor, towerFocusZ + 24 * portraitFactor);
      lookTarget = new THREE.Vector3(0, 2.2, towerFocusZ - 4);
    } else if (this.phase === 'wipeout') {
      desiredPos = new THREE.Vector3(this.squadLeadPos.x * 0.4 + 4.5, 6.2 * portraitFactor, this.squadLeadPos.z + 10.5 * portraitFactor);
      lookTarget = new THREE.Vector3(this.squadLeadPos.x, 1.2, this.squadLeadPos.z + 1.5);
    } else {
      const rampCamLift = (this.phase === 'ramp' ? this.squadLeadPos.y * 0.85 : 0) + this.squadJumpY * 0.55;
      desiredPos = new THREE.Vector3(
        this.squadLeadPos.x * 0.42,
        (7.2 + rampCamLift) * portraitFactor,
        this.squadLeadPos.z + 11.5 * portraitFactor
      );
      lookTarget = new THREE.Vector3(this.squadLeadPos.x * 0.25, 1.5 + rampCamLift * 0.7, this.squadLeadPos.z - 12);
    }

    this.camera.position.lerp(desiredPos, Math.min(1, 6.5 * dt));
    if (this.cameraShake > 0.01) {
      this.camera.position.x += (Math.random() - 0.5) * this.cameraShake;
      this.camera.position.y += (Math.random() - 0.5) * this.cameraShake;
      this.cameraShake *= Math.pow(0.05, dt);
    }
    this.camera.lookAt(lookTarget);
  }
}
