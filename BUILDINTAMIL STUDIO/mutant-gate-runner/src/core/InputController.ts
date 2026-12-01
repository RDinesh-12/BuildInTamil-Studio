/**
 * Handles unified touch drag, mouse drag, and keyboard A/D or Arrow steering.
 * Adapts drag sensitivity cleanly to viewport width (9:16 portrait or 16:9 desktop).
 */
export class InputController {
  private targetX = 0;
  private readonly maxTrackHalfWidth: number;
  private pointerDown = false;
  private lastPointerX = 0;
  private keys = new Set<string>();
  private enabled = true;
  private onFirstGesture?: () => void;

  constructor(private readonly domElement: HTMLElement, maxTrackHalfWidth = 3.9) {
    this.maxTrackHalfWidth = maxTrackHalfWidth;
    this.bindEvents();
  }

  public setFirstGestureCallback(cb: () => void): void {
    this.onFirstGesture = cb;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.pointerDown = false;
      this.keys.clear();
    }
  }

  public resetCenter(): void {
    this.targetX = 0;
  }

  public getTargetX(): number {
    return this.targetX;
  }

  public update(dt: number): void {
    if (!this.enabled) return;
    const keySpeed = 9.5;
    let dir = 0;
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) dir -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) dir += 1;
    if (dir !== 0) {
      this.targetX = Math.max(-this.maxTrackHalfWidth, Math.min(this.maxTrackHalfWidth, this.targetX + dir * keySpeed * dt));
    }
  }

  private triggerGesture(): void {
    if (this.onFirstGesture) {
      const cb = this.onFirstGesture;
      this.onFirstGesture = undefined;
      cb();
    }
  }

  private bindEvents(): void {
    // Immediate touchstart listener unlocks WebAudio reliably on iOS Safari & Android WebView
    this.domElement.addEventListener('touchstart', () => this.triggerGesture(), { passive: true });

    this.domElement.addEventListener('pointerdown', (e: PointerEvent) => {
      this.triggerGesture();
      if (!this.enabled) return;
      this.pointerDown = true;
      this.lastPointerX = e.clientX;
      try {
        this.domElement.setPointerCapture(e.pointerId);
      } catch {
        // Ignore on synthetic or non-capturable pointers
      }
    });

    window.addEventListener('pointermove', (e: PointerEvent) => {
      if (!this.enabled || !this.pointerDown) return;
      const dx = e.clientX - this.lastPointerX;
      this.lastPointerX = e.clientX;
      const elW = this.domElement.clientWidth || window.innerWidth;
      const elH = this.domElement.clientHeight || window.innerHeight;
      const controlSpan = Math.max(280, Math.min(elW, elH * 0.95));
      const sensitivity = (this.maxTrackHalfWidth * 2.4) / controlSpan;
      this.targetX = Math.max(-this.maxTrackHalfWidth, Math.min(this.maxTrackHalfWidth, this.targetX + dx * sensitivity));
    });

    const release = (): void => {
      this.pointerDown = false;
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);

    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) {
        this.triggerGesture();
      }
      this.keys.add(e.code);
    });

    window.addEventListener('keyup', (e: KeyboardEvent) => {
      this.keys.delete(e.code);
    });
  }
}
