/**
 * Zero-asset procedural WebAudio synthesizer for crisp SFX and gentle pentatonic kalimba ambience.
 * Supports independent user mute and platform (ad/lifecycle) mute states.
 */
export class SoundSynth {
  private ctx: AudioContext | null = null;
  private userMuted = false;
  private platformMuted = false;
  private lastSmashAt = 0;
  private lastShieldAt = 0;
  private pitchScale = 1.0;

  constructor() {
    document.addEventListener('visibilitychange', () => {
      this.syncOutputState();
    });
  }
  private bgmTimer: number | null = null;
  private bgmStep = 0;

  // Gentle Ghibli-style C major pentatonic ostinato (C5, G4, A4, E5, D5, G4, E5, C5...)
  private readonly bgmNotes = [523.25, 392.0, 440.0, 659.25, 587.33, 392.0, 659.25, 440.0, 523.25, 392.0, 659.25, 783.99];

  public setPitchScale(scale: number): void {
    this.pitchScale = Math.max(0.55, Math.min(1.75, scale));
  }

  private ensureContext(): AudioContext | null {
    if (this.userMuted || this.platformMuted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx) {
      this.ensureMusicLoop();
    }
  }

  private ensureMusicLoop(): void {
    if (this.bgmTimer !== null) return;
    this.bgmTimer = window.setInterval(() => {
      if (this.isEffectiveMuted() || document.hidden) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;

      const freq = this.bgmNotes[this.bgmStep % this.bgmNotes.length];
      this.bgmStep++;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.024, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.58);
    }, 460);
  }

  public setUserMuted(muted: boolean): void {
    this.userMuted = muted;
    this.syncOutputState();
  }

  public setPlatformMuted(muted: boolean): void {
    this.platformMuted = muted;
    this.syncOutputState();
  }

  public isEffectiveMuted(): boolean {
    return this.userMuted || this.platformMuted;
  }

  private syncOutputState(): void {
    if (!this.ctx) return;
    if (this.isEffectiveMuted() || document.hidden) {
      void this.ctx.suspend();
    } else if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
      this.ensureMusicLoop();
    }
  }

  public playCoin(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(920 * this.pitchScale, now);
    osc.frequency.exponentialRampToValueAtTime(1420 * this.pitchScale, now + 0.08);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playClonePop(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320 * this.pitchScale, now);
    osc.frequency.exponentialRampToValueAtTime(760 * this.pitchScale, now + 0.09);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playMutate(positive: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = positive ? 'triangle' : 'sawtooth';
    if (positive) {
      osc.frequency.setValueAtTime(280 * this.pitchScale, now);
      osc.frequency.exponentialRampToValueAtTime(880 * this.pitchScale, now + 0.18);
      osc.frequency.exponentialRampToValueAtTime(1180 * this.pitchScale, now + 0.28);
    } else {
      osc.frequency.setValueAtTime(440 * this.pitchScale, now);
      osc.frequency.exponentialRampToValueAtTime(140 * this.pitchScale, now + 0.3);
    }
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.34);
  }

  public playBonk(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(220 * this.pitchScale, now);
    osc.frequency.exponentialRampToValueAtTime(520 * this.pitchScale, now + 0.07);
    osc.frequency.exponentialRampToValueAtTime(180 * this.pitchScale, now + 0.18);
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  public playLaunch(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(790, now + 0.42);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  public playSmash(intensity = 1): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const nowMs = performance.now();
    if (nowMs - this.lastSmashAt < 55) return;
    this.lastSmashAt = nowMs;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const base = (180 + Math.random() * 140) * this.pitchScale;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(75 * this.pitchScale, now + 0.11);
    gain.gain.setValueAtTime(Math.min(0.18, 0.09 * intensity), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playShieldDeflect(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const nowMs = performance.now();
    if (nowMs - this.lastShieldAt < 180) return;
    this.lastShieldAt = nowMs;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(740, now);
    osc.frequency.exponentialRampToValueAtTime(1280, now + 0.1);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playBoom(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.38);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.42);
  }

  public playWin(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const now = ctx.currentTime;
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.085;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  }
}
