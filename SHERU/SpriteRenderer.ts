export interface SpriteActionConfig {
  imageUrl: string;
  totalFrames: number;
  frameWidth: number;
  frameHeight: number;
  fps: number;
  loop?: boolean;
  startFrame?: number;
  endFrame?: number;
  footOffsetY?: number;
  offsetX?: number;
}

export interface SpriteAnimationState {
  currentAction: string;
  currentFrame: number;
  timer: number;
}

export interface SpriteClipNorm {
  minX?: number;
  maxX?: number;
  minY?: number;
  maxY?: number;
}

export class SpriteRenderer {
  private configs: Record<string, SpriteActionConfig>;

  constructor(configs: Record<string, SpriteActionConfig>) {
    this.configs = configs;
  }

  getConfigForAction(action: string): SpriteActionConfig | undefined {
    return this.configs[action];
  }

  /**
   * Advances the animation state based on delta time, respecting optional
   * [startFrame, endFrame] sub-ranges for clean state slicing.
   */
  getNextState(
    currentState: SpriteAnimationState,
    deltaTime: number,
  ): SpriteAnimationState {
    const config = this.configs[currentState.currentAction];
    if (!config) return currentState;

    const startF = Math.max(0, config.startFrame ?? 0);
    const endF = Math.min(
      config.totalFrames - 1,
      config.endFrame ?? config.totalFrames - 1,
    );
    const span = Math.max(1, endF - startF + 1);

    const clampedCur =
      currentState.currentFrame < startF || currentState.currentFrame > endF
        ? startF
        : currentState.currentFrame;

    const nextState: SpriteAnimationState = {
      ...currentState,
      currentFrame: clampedCur,
    };
    nextState.timer += deltaTime;
    const frameDuration = 1 / Math.max(1, config.fps);

    if (nextState.timer >= frameDuration) {
      const framesToAdvance = Math.floor(nextState.timer / frameDuration);
      nextState.timer %= frameDuration;

      if (config.loop === false) {
        nextState.currentFrame = Math.min(endF, clampedCur + framesToAdvance);
      } else {
        const rel = clampedCur - startF;
        nextState.currentFrame = startF + ((rel + framesToAdvance) % span);
      }
    }
    return nextState;
  }

  /**
   * Draws the sprite to the canvas using preloaded images with crisp pixel-art
   * rendering, normalized foot-grounding offsets, and optional normalized clipping.
   */
  draw(
    ctx: CanvasRenderingContext2D,
    state: SpriteAnimationState,
    x: number,
    y: number,
    width: number,
    height: number,
    loadedImages: Record<string, HTMLImageElement | null>,
    clipNorm?: SpriteClipNorm,
  ) {
    let activeConfig = this.configs[state.currentAction];
    if (!activeConfig) {
      activeConfig = this.configs.IDLE;
    }
    if (!activeConfig) return;

    let img = loadedImages[activeConfig.imageUrl];
    let frameIndexRaw = state.currentFrame;
    if ((!img || !img.complete || img.naturalWidth === 0) && this.configs.IDLE) {
      const idleCfg = this.configs.IDLE;
      const idleImg = loadedImages[idleCfg.imageUrl];
      if (idleImg && idleImg.complete && idleImg.naturalWidth > 0) {
        activeConfig = idleCfg;
        img = idleImg;
        frameIndexRaw = idleCfg.startFrame ?? 0;
      }
    }
    if (!img || !img.complete || img.naturalWidth === 0) {
      return;
    }

    const startF = Math.max(0, activeConfig.startFrame ?? 0);
    const endF = Math.min(
      activeConfig.totalFrames - 1,
      activeConfig.endFrame ?? activeConfig.totalFrames - 1,
    );
    const frameIndex = Math.max(startF, Math.min(endF, frameIndexRaw));

    const framesPerRow = Math.max(
      1,
      Math.floor(img.naturalWidth / activeConfig.frameWidth),
    );
    const sourceX = (frameIndex % framesPerRow) * activeConfig.frameWidth;
    const sourceY = Math.floor(frameIndex / framesPerRow) * activeConfig.frameHeight;

    const scale = height / 112;
    const drawX = x + (activeConfig.offsetX ?? 0) * scale;
    const drawY = y + (activeConfig.footOffsetY ?? 0) * scale;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (clipNorm) {
      const cx0 = drawX + (clipNorm.minX ?? 0) * width;
      const cy0 = drawY + (clipNorm.minY ?? 0) * height;
      const cx1 = drawX + (clipNorm.maxX ?? 1) * width;
      const cy1 = drawY + (clipNorm.maxY ?? 1) * height;
      ctx.beginPath();
      ctx.rect(cx0, cy0, Math.max(0, cx1 - cx0), Math.max(0, cy1 - cy0));
      ctx.clip();
    }

    ctx.drawImage(
      img,
      sourceX,
      sourceY,
      activeConfig.frameWidth,
      activeConfig.frameHeight,
      drawX,
      drawY,
      width,
      height,
    );
    ctx.restore();
  }
}
