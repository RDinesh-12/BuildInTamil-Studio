import { SYNERGY_RECIPES } from '../gameplay/MutationSystem';
import { PlayerSave, SKIN_CATALOG, SkinId } from '../types';

export interface HudCallbacks {
  onPlayGame: () => void;
  onStartBoostAd: () => void;
  onOpenCrate: () => void;
  onUpgradeSquad: () => void;
  onUpgradeLaunch: () => void;
  onUpgradeCoins: () => void;
  onSelectSkin: (skin: SkinId) => void;
  onJumpToStage: (stageNumber: number) => void;
  onToggleMute: () => void;
  onClaimDoubleCoins: () => void;
  onReviveAd: () => void;
  onNextStage: () => void;
  onRetryStage: () => void;
}

export function getUpgradeCost(base: number, level: number): number {
  return Math.round(base * Math.pow(1.45, level - 1));
}

const INK = '#2b211b';
const PARCHMENT = '#fcf5e3';
const MUTATION_DISPLAY_NAMES: Record<string, string> = {
  giant_head: 'Giant Head',
  noodle_legs: 'Noodle Legs',
  mega_sumo: 'Mega Sumo',
  rubber_bones: 'Rubber Bones',
  tiny_mini: 'Tiny Squad',
  magnetic: 'Coin Magnet',
  rocket_boots: 'Rocket Boots'
};

export class HudOverlay {
  private readonly root: HTMLDivElement;

  // Shared top bar pills
  private readonly stageBadge: HTMLDivElement;
  private readonly squadBadge: HTMLDivElement;
  private readonly coinsBadge: HTMLDivElement;
  private readonly muteBtn: HTMLButtonElement;

  // Dedicated Peaceful Animated Title / Home Page
  private readonly homeScreen: HTMLDivElement;
  private readonly homeStageSubtitle: HTMLDivElement;
  private readonly bossChip: HTMLDivElement;
  private readonly playBtn: HTMLButtonElement;
  private readonly startBoostBtn: HTMLButtonElement;
  private readonly stagesBtn: HTMLButtonElement;
  private readonly crateBtn: HTMLButtonElement;
  private readonly synergyPill: HTMLButtonElement;
  private readonly tabUpgradesBtn: HTMLButtonElement;
  private readonly tabSkinsBtn: HTMLButtonElement;
  private readonly shopRow: HTMLDivElement;
  private readonly upgSquadBtn: HTMLButtonElement;
  private readonly upgLaunchBtn: HTMLButtonElement;
  private readonly upgCoinBtn: HTMLButtonElement;
  private readonly skinRow: HTMLDivElement;
  private activeHomeTab: 'upgrades' | 'skins' = 'upgrades';
  private homeHideTimer: number | null = null;

  // Storybook Modals (Stage Select + Synergy Almanac)
  private readonly modalBackdrop: HTMLDivElement;
  private readonly modalTitle: HTMLDivElement;
  private readonly modalBody: HTMLDivElement;
  private lastSave: PlayerSave | null = null;

  // In-game HUD layer
  private readonly inGameArea: HTMLDivElement;
  private readonly steerHint: HTMLDivElement;
  private readonly toastEl: HTMLDivElement;
  private readonly traitsBar: HTMLDivElement;
  private readonly feverBarWrap: HTMLDivElement;
  private readonly feverFill: HTMLDivElement;
  private readonly feverText: HTMLDivElement;
  private readonly destructionBarWrap: HTMLDivElement;
  private readonly destructionFill: HTMLDivElement;
  private readonly destructionText: HTMLDivElement;

  // End-of-Run / Wipeout Modal
  private readonly resultsPanel: HTMLDivElement;
  private readonly resultTitle: HTMLDivElement;
  private readonly resultStars: HTMLDivElement;
  private readonly resultStats: HTMLDivElement;
  private readonly doubleCoinsBtn: HTMLButtonElement;
  private readonly reviveBtn: HTMLButtonElement;
  private readonly nextStageBtn: HTMLButtonElement;
  private readonly replayBtn: HTMLButtonElement;

  private readonly popupLayer: HTMLDivElement;
  private toastTimer = 0;
  private hintTimer = 0;

  constructor(container: HTMLElement, private readonly cb: HudCallbacks) {
    this.root = document.createElement('div');
    this.root.style.cssText = `position:absolute;inset:0;pointer-events:none;display:flex;flex-direction:column;justify-content:space-between;padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));z-index:10;color:${INK};`;

    // Top HUD Row (Warm Hand-Inked Parchment Pills)
    const topBar = document.createElement('div');
    topBar.className = 'mgr-topbar';
    topBar.style.cssText = 'position:relative;z-index:30;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;';

    const pillBase = `background:${PARCHMENT};color:${INK};border:2px solid ${INK};border-radius:999px;padding:5px 13px;font-weight:900;font-size:clamp(12px,2.2vw,15px);letter-spacing:0.3px;box-shadow:0 3px 0 ${INK};`;

    const leftTop = document.createElement('div');
    leftTop.style.cssText = 'display:flex;align-items:center;gap:8px;';

    this.stageBadge = document.createElement('div');
    this.stageBadge.className = 'mgr-pill';
    this.stageBadge.style.cssText = pillBase;

    this.squadBadge = document.createElement('div');
    this.squadBadge.className = 'mgr-pill';
    this.squadBadge.style.cssText = pillBase + 'background:#5ca96c;color:#fffef8;display:none;';

    leftTop.append(this.stageBadge, this.squadBadge);

    const rightTop = document.createElement('div');
    rightTop.style.cssText = 'display:flex;align-items:center;gap:8px;';

    this.coinsBadge = document.createElement('div');
    this.coinsBadge.className = 'mgr-pill';
    this.coinsBadge.style.cssText = pillBase + 'background:#fef3c7;color:#92400e;';

    this.muteBtn = document.createElement('button');
    this.muteBtn.className = 'mgr-pill';
    this.muteBtn.style.cssText = pillBase + 'pointer-events:auto;cursor:pointer;padding:5px 12px;background:#f5ebd4;';
    this.muteBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.muteBtn.addEventListener('click', () => this.cb.onToggleMute());

    rightTop.append(this.coinsBadge, this.muteBtn);
    topBar.append(leftTop, rightTop);

    // =====================================================
    // PEACEFUL ANIMATED STORYBOOK TITLE / HOME PAGE
    // =====================================================
    this.homeScreen = document.createElement('div');
    this.homeScreen.className = 'mgr-home';
    this.homeScreen.style.cssText =
      'position:absolute;inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:space-between;overflow-y:auto;padding:max(54px,calc(env(safe-area-inset-top) + 46px)) max(14px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));background:linear-gradient(180deg,rgba(252,245,227,0.32) 0%,rgba(252,245,227,0.04) 48%,rgba(252,245,227,0.44) 100%);transition:opacity 0.26s ease;pointer-events:auto;';
    this.homeScreen.addEventListener('pointerdown', (e) => e.stopPropagation());

    // Title Hero Centerpiece
    const titleHero = document.createElement('div');
    titleHero.className = 'mgr-hero';
    titleHero.style.cssText =
      'display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;animation:peaceFloat 3.8s ease-in-out infinite;';

    const studioTag = document.createElement('div');
    studioTag.className = 'mgr-studio';
    studioTag.textContent = '✦ BUILDINTAMIL STUDIO ✦';
    studioTag.style.cssText = `font-size:11px;font-weight:900;letter-spacing:2px;color:${INK};background:${PARCHMENT};border:2px solid ${INK};box-shadow:0 2px 0 ${INK};padding:3px 12px;border-radius:999px;`;

    const mainTitle = document.createElement('h1');
    mainTitle.className = 'mgr-title';
    mainTitle.innerHTML = `<span style="color:${PARCHMENT};-webkit-text-stroke:2px ${INK};paint-order:stroke fill;filter:drop-shadow(0 4px 0 ${INK});">MUTANT</span><br/><span style="color:#f4c44e;-webkit-text-stroke:2px ${INK};paint-order:stroke fill;filter:drop-shadow(0 4px 0 ${INK});">GATE RUNNER</span>`;
    mainTitle.style.cssText = 'margin:2px 0 0;font-size:clamp(28px,6.5vw,52px);line-height:0.98;font-weight:900;letter-spacing:0.8px;';

    this.homeStageSubtitle = document.createElement('div');
    this.homeStageSubtitle.className = 'mgr-sub';
    this.homeStageSubtitle.style.cssText = `font-size:13px;font-weight:800;color:${INK};background:rgba(252,245,227,0.88);border:1.5px solid ${INK};padding:3px 12px;border-radius:999px;`;

    this.bossChip = document.createElement('div');
    this.bossChip.textContent = '👑 GUARDIAN BOSS AHEAD!';
    this.bossChip.style.cssText = `display:none;background:#c94a38;border:2px solid ${INK};box-shadow:0 2px 0 ${INK};color:#fffbeb;border-radius:999px;padding:3px 12px;font-weight:900;font-size:12px;`;

    titleHero.append(studioTag, mainTitle, this.homeStageSubtitle, this.bossChip);

    // Center Play Actions
    const centerActions = document.createElement('div');
    centerActions.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:9px;';

    this.playBtn = document.createElement('button');
    this.playBtn.className = 'mgr-play';
    this.playBtn.textContent = 'SET OFF  ▶';
    this.playBtn.style.cssText = `cursor:pointer;background:linear-gradient(180deg,#67b678,#478e59);color:#fffef6;border:3px solid ${INK};box-shadow:0 5px 0 ${INK};border-radius:999px;padding:13px 46px;font-weight:900;font-size:clamp(18px,3.6vw,22px);letter-spacing:1.1px;animation:playBounce 2.5s ease-in-out infinite;transition:transform 0.12s ease;`;
    this.playBtn.addEventListener('pointerdown', () => {
      this.playBtn.style.transform = 'translateY(3px)';
    });
    this.playBtn.addEventListener('click', () => {
      this.playBtn.style.transform = '';
      this.cb.onPlayGame();
    });

    this.startBoostBtn = document.createElement('button');
    this.startBoostBtn.className = 'mgr-boost';
    this.startBoostBtn.textContent = '★ WATCH AD: START WITH x3 CLONES';
    this.startBoostBtn.style.cssText = `cursor:pointer;background:#fef3c7;color:#92400e;border:2px solid ${INK};box-shadow:0 3px 0 ${INK};border-radius:999px;padding:6px 15px;font-weight:900;font-size:12px;`;
    this.startBoostBtn.addEventListener('click', () => this.cb.onStartBoostAd());

    const metaRow = document.createElement('div');
    metaRow.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:7px;flex-wrap:wrap;';

    const metaPillCss = `cursor:pointer;background:${PARCHMENT};color:${INK};border:2px solid ${INK};box-shadow:0 2px 0 ${INK};border-radius:999px;padding:5px 11px;font-weight:900;font-size:11px;`;

    this.stagesBtn = document.createElement('button');
    this.stagesBtn.className = 'mgr-meta';
    this.stagesBtn.textContent = '🗺 STAGES';
    this.stagesBtn.style.cssText = metaPillCss + 'background:#e0f2fe;';
    this.stagesBtn.addEventListener('click', () => this.openStageSelectModal());

    this.synergyPill = document.createElement('button');
    this.synergyPill.className = 'mgr-meta';
    this.synergyPill.style.cssText = metaPillCss;
    this.synergyPill.addEventListener('click', () => this.openSynergyModal());

    this.crateBtn = document.createElement('button');
    this.crateBtn.className = 'mgr-meta';
    this.crateBtn.style.cssText = metaPillCss;
    this.crateBtn.addEventListener('click', () => this.cb.onOpenCrate());

    metaRow.append(this.stagesBtn, this.synergyPill, this.crateBtn);
    centerActions.append(this.playBtn, this.startBoostBtn, metaRow);

    // Bottom Parchment Sketchbook Dock (Tabbed Upgrades / Travelers)
    const bottomDock = document.createElement('div');
    bottomDock.className = 'mgr-dock';
    bottomDock.style.cssText = `width:min(460px,95vw);background:${PARCHMENT};border:2.5px solid ${INK};border-radius:20px;padding:10px 12px 12px;box-shadow:0 5px 0 ${INK};display:flex;flex-direction:column;gap:9px;`;

    const tabBar = document.createElement('div');
    tabBar.style.cssText = `display:grid;grid-template-columns:1fr 1fr;gap:6px;background:#ebdcb9;padding:4px;border-radius:12px;border:1.5px solid ${INK};`;

    const makeTabBtn = (label: string): HTMLButtonElement => {
      const b = document.createElement('button');
      b.className = 'mgr-tab';
      b.textContent = label;
      b.style.cssText = 'cursor:pointer;border:none;border-radius:9px;padding:6px;font-weight:900;font-size:12px;transition:all 0.18s ease;';
      return b;
    };
    this.tabUpgradesBtn = makeTabBtn('WORKSHOP');
    this.tabSkinsBtn = makeTabBtn('TRAVELERS');
    this.tabUpgradesBtn.addEventListener('click', () => this.switchHomeTab('upgrades'));
    this.tabSkinsBtn.addEventListener('click', () => this.switchHomeTab('skins'));
    tabBar.append(this.tabUpgradesBtn, this.tabSkinsBtn);

    this.shopRow = document.createElement('div');
    this.shopRow.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:8px;';

    const makeShopBtn = (bg: string): HTMLButtonElement => {
      const b = document.createElement('button');
      b.className = 'mgr-shop-btn';
      b.style.cssText = `cursor:pointer;background:${bg};color:#fffef6;border:2px solid ${INK};box-shadow:0 3px 0 ${INK};border-radius:12px;padding:8px 6px;font-weight:900;font-size:clamp(11px,2.1vw,13px);line-height:1.3;transition:transform 0.12s ease;`;
      return b;
    };

    this.upgSquadBtn = makeShopBtn('#52946b');
    this.upgSquadBtn.addEventListener('click', () => this.cb.onUpgradeSquad());
    this.upgLaunchBtn = makeShopBtn('#d97724');
    this.upgLaunchBtn.addEventListener('click', () => this.cb.onUpgradeLaunch());
    this.upgCoinBtn = makeShopBtn('#3d7a8a');
    this.upgCoinBtn.addEventListener('click', () => this.cb.onUpgradeCoins());
    this.shopRow.append(this.upgSquadBtn, this.upgLaunchBtn, this.upgCoinBtn);

    this.skinRow = document.createElement('div');
    this.skinRow.style.cssText = 'display:none;flex-wrap:wrap;justify-content:center;gap:6px;padding:3px 0;';

    bottomDock.append(tabBar, this.shopRow, this.skinRow);
    this.homeScreen.append(titleHero, centerActions, bottomDock);

    // =====================================================
    // IN-GAME STORYBOOK HUD AREA
    // =====================================================
    this.inGameArea = document.createElement('div');
    this.inGameArea.style.cssText = 'display:none;flex-direction:column;align-items:center;gap:7px;margin-top:6px;';

    this.traitsBar = document.createElement('div');
    this.traitsBar.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:center;gap:5px;';

    this.feverBarWrap = document.createElement('div');
    this.feverBarWrap.className = 'mgr-fever';
    this.feverBarWrap.style.cssText = `width:min(248px,68vw);background:${PARCHMENT};border:2px solid ${INK};box-shadow:0 2px 0 ${INK};border-radius:999px;overflow:hidden;position:relative;height:19px;`;
    this.feverFill = document.createElement('div');
    this.feverFill.style.cssText = 'height:100%;width:0%;background:linear-gradient(90deg,#f4c44e,#d96b70);transition:width 0.12s;';
    this.feverText = document.createElement('div');
    this.feverText.className = 'mgr-fever-txt';
    this.feverText.style.cssText = `position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:10px;letter-spacing:0.4px;color:${INK};`;
    this.feverText.textContent = 'SPIRIT FEVER: 0%';
    this.feverBarWrap.append(this.feverFill, this.feverText);

    this.destructionBarWrap = document.createElement('div');
    this.destructionBarWrap.style.cssText = `display:none;width:min(320px,82vw);background:${PARCHMENT};border:2.5px solid ${INK};box-shadow:0 3px 0 ${INK};border-radius:999px;overflow:hidden;position:relative;height:26px;`;
    this.destructionFill = document.createElement('div');
    this.destructionFill.style.cssText = 'height:100%;width:0%;background:linear-gradient(90deg,#e9b44c,#c94a38);transition:width 0.1s;';
    this.destructionText = document.createElement('div');
    this.destructionText.style.cssText = `position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:12px;color:${INK};`;
    this.destructionBarWrap.append(this.destructionFill, this.destructionText);

    this.toastEl = document.createElement('div');
    this.toastEl.style.cssText = `opacity:0;transform:scale(0.8);transition:all 0.2s cubic-bezier(0.22,1,0.36,1);background:${PARCHMENT};color:${INK};border:2.5px solid ${INK};box-shadow:0 4px 0 ${INK};border-radius:14px;padding:6px 16px;font-weight:900;font-size:clamp(15px,3.8vw,22px);`;

    this.steerHint = document.createElement('div');
    this.steerHint.textContent = 'DRAG LEFT / RIGHT (OR A / D) TO STEER';
    this.steerHint.style.cssText = `opacity:0;transition:opacity 0.3s ease;background:${PARCHMENT};border:2px solid ${INK};box-shadow:0 2px 0 ${INK};color:${INK};padding:4px 13px;border-radius:999px;font-weight:900;font-size:11px;`;

    this.inGameArea.append(this.feverBarWrap, this.traitsBar, this.destructionBarWrap, this.toastEl, this.steerHint);

    const topWrap = document.createElement('div');
    topWrap.append(topBar, this.inGameArea);

    // =====================================================
    // STAGE SELECT / SYNERGY ALMANAC MODAL
    // =====================================================
    this.modalBackdrop = document.createElement('div');
    this.modalBackdrop.style.cssText =
      'display:none;pointer-events:auto;position:absolute;inset:0;z-index:35;background:rgba(43,33,27,0.52);align-items:center;justify-content:center;padding:16px;';
    this.modalBackdrop.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.modalBackdrop) this.closeModal();
    });

    const modalCard = document.createElement('div');
    modalCard.className = 'mgr-modal';
    modalCard.style.cssText = `width:min(390px,92vw);max-height:80vh;background:${PARCHMENT};border:3px solid ${INK};border-radius:20px;box-shadow:0 6px 0 ${INK};padding:16px;display:flex;flex-direction:column;gap:12px;overflow:hidden;`;

    const modalHeader = document.createElement('div');
    modalHeader.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;';
    this.modalTitle = document.createElement('div');
    this.modalTitle.style.cssText = `font-size:18px;font-weight:900;color:${INK};`;

    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    closeBtn.style.cssText = `cursor:pointer;background:#e7d7b8;color:${INK};border:2px solid ${INK};box-shadow:0 2px 0 ${INK};border-radius:999px;width:30px;height:30px;font-weight:900;font-size:14px;`;
    closeBtn.addEventListener('click', () => this.closeModal());
    modalHeader.append(this.modalTitle, closeBtn);

    this.modalBody = document.createElement('div');
    this.modalBody.style.cssText = 'overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding-right:2px;';

    modalCard.append(modalHeader, this.modalBody);
    this.modalBackdrop.appendChild(modalCard);

    // =====================================================
    // END-OF-RUN / WIPEOUT PARCHMENT CARD
    // =====================================================
    this.resultsPanel = document.createElement('div');
    this.resultsPanel.className = 'mgr-results';
    this.resultsPanel.style.cssText = `display:none;pointer-events:auto;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:25;width:min(360px,90vw);max-height:88dvh;overflow-y:auto;background:${PARCHMENT};border:3px solid ${INK};border-radius:22px;padding:18px;text-align:center;box-shadow:0 7px 0 ${INK};flex-direction:column;gap:10px;`;
    this.resultsPanel.addEventListener('pointerdown', (e) => e.stopPropagation());

    this.resultTitle = document.createElement('div');
    this.resultTitle.style.cssText = `font-size:24px;font-weight:900;color:${INK};`;

    this.resultStars = document.createElement('div');
    this.resultStars.style.cssText = 'font-size:28px;letter-spacing:4px;line-height:1;';

    this.resultStats = document.createElement('div');
    this.resultStats.style.cssText = `font-size:14px;font-weight:800;line-height:1.55;color:#4a3930;`;

    this.doubleCoinsBtn = document.createElement('button');
    this.doubleCoinsBtn.style.cssText = `cursor:pointer;background:#f4c44e;color:${INK};border:2px solid ${INK};box-shadow:0 3px 0 ${INK};border-radius:13px;padding:10px;font-weight:900;font-size:14px;`;
    this.doubleCoinsBtn.textContent = 'WATCH AD: CLAIM 2X COINS!';
    this.doubleCoinsBtn.addEventListener('click', () => this.cb.onClaimDoubleCoins());

    this.reviveBtn = document.createElement('button');
    this.reviveBtn.style.cssText = `display:none;cursor:pointer;background:#d96b70;color:#fffef6;border:2px solid ${INK};box-shadow:0 3px 0 ${INK};border-radius:13px;padding:11px;font-weight:900;font-size:15px;`;
    this.reviveBtn.textContent = 'WATCH AD: REVIVE +3 CLONES!';
    this.reviveBtn.addEventListener('click', () => this.cb.onReviveAd());

    this.nextStageBtn = document.createElement('button');
    this.nextStageBtn.style.cssText = `cursor:pointer;background:#52946b;color:#fffef6;border:2px solid ${INK};box-shadow:0 4px 0 ${INK};border-radius:13px;padding:11px;font-weight:900;font-size:16px;`;
    this.nextStageBtn.addEventListener('click', () => this.cb.onNextStage());

    this.replayBtn = document.createElement('button');
    this.replayBtn.style.cssText = `cursor:pointer;background:transparent;color:#5c483d;border:none;font-weight:800;font-size:13px;padding:4px;`;
    this.replayBtn.textContent = 'Replay This Stage';
    this.replayBtn.addEventListener('click', () => this.cb.onRetryStage());

    this.resultsPanel.append(this.resultTitle, this.resultStars, this.resultStats, this.doubleCoinsBtn, this.reviveBtn, this.nextStageBtn, this.replayBtn);

    // Floating Popups Layer
    this.popupLayer = document.createElement('div');
    this.popupLayer.style.cssText = 'position:absolute;inset:0;z-index:22;pointer-events:none;overflow:hidden;';

    const styleEl = document.createElement('style');
    styleEl.textContent = `
      @keyframes peaceFloat { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-6px); } }
      @keyframes playBounce { 0%,100% { transform: scale(1); } 50% { transform: scale(1.03); } }
      @keyframes floatPop { 0% { opacity:1; transform:translate(-50%,0) scale(0.84); } 100% { opacity:0; transform:translate(-50%,-52px) scale(1.12); } }
      .mgr-portrait .mgr-pill { font-size: clamp(13px, 3.2vw, 32px) !important; padding: clamp(5px, 1.3vw, 14px) clamp(11px, 2.8vw, 26px) !important; }
      .mgr-portrait .mgr-home { padding-top: clamp(58px, 9vh, 118px) !important; padding-bottom: clamp(16px, 3vh, 36px) !important; }
      .mgr-portrait .mgr-studio { font-size: clamp(11px, 2.5vw, 24px) !important; padding: clamp(3px, 0.8vw, 8px) clamp(10px, 2.6vw, 24px) !important; }
      .mgr-portrait .mgr-title { font-size: clamp(32px, 8.8vw, 84px) !important; }
      .mgr-portrait .mgr-sub { font-size: clamp(12px, 2.9vw, 28px) !important; padding: clamp(4px, 0.9vw, 9px) clamp(12px, 3vw, 28px) !important; }
      .mgr-portrait .mgr-play { font-size: clamp(20px, 5vw, 44px) !important; padding: clamp(12px, 2.8vw, 26px) clamp(36px, 9.5vw, 86px) !important; }
      .mgr-portrait .mgr-boost,
      .mgr-portrait .mgr-meta { font-size: clamp(12px, 2.9vw, 26px) !important; padding: clamp(6px, 1.4vw, 13px) clamp(12px, 3vw, 26px) !important; }
      .mgr-portrait .mgr-dock { width: 90vw !important; max-width: none !important; padding: clamp(10px, 2.2vw, 22px) !important; gap: clamp(8px, 1.8vw, 18px) !important; border-radius: clamp(18px, 3.6vw, 34px) !important; }
      .mgr-portrait .mgr-tab { font-size: clamp(12px, 2.9vw, 26px) !important; padding: clamp(6px, 1.4vw, 13px) !important; }
      .mgr-portrait .mgr-shop-btn,
      .mgr-portrait .mgr-skin-btn { font-size: clamp(12px, 2.8vw, 24px) !important; padding: clamp(8px, 2vw, 18px) clamp(6px, 1.4vw, 14px) !important; }
      .mgr-portrait .mgr-fever { width: 70vw !important; height: clamp(20px, 4.2vw, 38px) !important; }
      .mgr-portrait .mgr-fever-txt { font-size: clamp(10px, 2.4vw, 22px) !important; }
      .mgr-portrait .mgr-results { width: 86vw !important; max-width: none !important; padding: clamp(18px, 4vw, 36px) !important; gap: clamp(10px, 2.2vw, 22px) !important; font-size: clamp(14px, 3.2vw, 28px) !important; }
      .mgr-portrait .mgr-results button { font-size: clamp(14px, 3.3vw, 28px) !important; padding: clamp(10px, 2.3vw, 22px) !important; }
      .mgr-portrait .mgr-modal { width: 88vw !important; max-width: none !important; padding: clamp(16px, 3.4vw, 32px) !important; }
      @media (max-height: 540px) {
        .mgr-home { gap: 6px !important; padding-top: 44px !important; padding-bottom: 8px !important; }
        .mgr-title { font-size: clamp(22px, 5.4vh, 34px) !important; }
        .mgr-hero { gap: 3px !important; }
      }
      @media (max-width: 390px) {
        .mgr-topbar { gap: 5px !important; }
        .mgr-topbar > div { gap: 5px !important; }
      }
    `;
    this.root.append(styleEl, this.popupLayer, topWrap, this.homeScreen, this.resultsPanel, this.modalBackdrop);
    container.appendChild(this.root);

    this.setViewportMode(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.switchHomeTab('upgrades');
  }

  public setViewportMode(width: number, height: number): void {
    this.root.classList.toggle('mgr-portrait', width < height);
  }

  private closeModal(): void {
    this.modalBackdrop.style.display = 'none';
  }

  private openStageSelectModal(): void {
    if (!this.lastSave) return;
    const save = this.lastSave;
    const starKeys = Object.keys(save.stageStars || {}).map((k) => Number(k));
    const maxStage = Math.max(save.stage, ...starKeys, 1);

    this.modalTitle.textContent = '🗺 TRAVEL LOG & STAGES';
    this.modalBody.innerHTML = '';

    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:8px;';

    for (let st = 1; st <= maxStage; st++) {
      const stars = save.stageStars?.[st] ?? 0;
      const isCurrent = st === save.stage;
      const isBoss = st % 3 === 0;
      const btn = document.createElement('button');
      btn.className = 'mgr-skin-btn';
      btn.style.cssText = `cursor:pointer;background:${isCurrent ? '#fef3c7' : '#fffef8'};color:${INK};border:2px solid ${INK};box-shadow:0 2px 0 ${INK};border-radius:12px;padding:8px 4px;font-weight:900;font-size:13px;display:flex;flex-direction:column;align-items:center;gap:2px;`;
      const starHtml = [1, 2, 3]
        .map((n) => `<span style="color:${n <= stars ? '#eab308' : '#cbd5e1'}">★</span>`)
        .join('');
      btn.innerHTML = `<span>${isBoss ? '👑 ' : ''}Stage ${st}</span><span style="font-size:12px;">${starHtml}</span>`;
      btn.addEventListener('click', () => {
        this.closeModal();
        this.cb.onJumpToStage(st);
      });
      grid.appendChild(btn);
    }

    this.modalBody.appendChild(grid);
    this.modalBackdrop.style.display = 'flex';
  }

  private openSynergyModal(): void {
    const discovered = this.lastSave?.discoveredSynergies ?? [];
    this.modalTitle.textContent = `✦ SYNERGY ALMANAC (${discovered.length}/5)`;
    this.modalBody.innerHTML = '';

    SYNERGY_RECIPES.forEach((rec) => {
      const unlocked = discovered.includes(rec.id);
      const card = document.createElement('div');
      card.style.cssText = `background:${unlocked ? '#fef3c7' : '#f1e7d0'};border:2px solid ${INK};border-radius:12px;padding:9px 12px;display:flex;flex-direction:column;gap:3px;`;
      const pairText = `${MUTATION_DISPLAY_NAMES[rec.pair[0]] ?? rec.pair[0]} + ${MUTATION_DISPLAY_NAMES[rec.pair[1]] ?? rec.pair[1]}`;
      card.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;font-weight:900;font-size:13px;"><span>${unlocked ? '✦ ' : '🔒 '}${rec.title}</span><span style="font-size:11px;color:${unlocked ? '#15803d' : '#786254'};">${unlocked ? 'DISCOVERED' : 'UNDISCOVERED'}</span></div><div style="font-size:12px;font-weight:700;color:#5c483d;">Recipe: ${pairText}</div>`;
      this.modalBody.appendChild(card);
    });

    this.modalBackdrop.style.display = 'flex';
  }

  private switchHomeTab(tab: 'upgrades' | 'skins'): void {
    this.activeHomeTab = tab;
    const isUpgrades = tab === 'upgrades';
    this.shopRow.style.display = isUpgrades ? 'grid' : 'none';
    this.skinRow.style.display = isUpgrades ? 'none' : 'flex';

    this.tabUpgradesBtn.style.background = isUpgrades ? PARCHMENT : 'transparent';
    this.tabUpgradesBtn.style.color = isUpgrades ? INK : '#6b5649';
    this.tabUpgradesBtn.style.boxShadow = isUpgrades ? `0 2px 0 ${INK}` : 'none';
    this.tabSkinsBtn.style.background = !isUpgrades ? PARCHMENT : 'transparent';
    this.tabSkinsBtn.style.color = !isUpgrades ? INK : '#6b5649';
    this.tabSkinsBtn.style.boxShadow = !isUpgrades ? `0 2px 0 ${INK}` : 'none';
  }

  public syncSave(save: PlayerSave, squadCount: number, activeMutations: string[], biomeName?: string): void {
    this.lastSave = save;
    this.stageBadge.textContent = `STAGE ${save.stage}`;
    this.squadBadge.textContent = `SQUAD: x${squadCount}`;
    this.coinsBadge.textContent = `COINS: ${save.coins}`;
    this.muteBtn.textContent = save.muted ? 'SOUND: OFF' : 'SOUND: ON';
    if (biomeName) {
      this.homeStageSubtitle.textContent = `Stage ${save.stage} • ${biomeName} • Squad x${squadCount}`;
    }
    this.bossChip.style.display = save.stage % 3 === 0 ? 'inline-block' : 'none';
    this.synergyPill.textContent = `✦ Synergies: ${save.discoveredSynergies?.length ?? 0}/5`;
    const crateProg = save.crateProgress ?? 0;
    if (crateProg >= 3) {
      this.crateBtn.textContent = '🎁 OPEN CRATE!';
      this.crateBtn.style.background = '#f4c44e';
      this.crateBtn.style.color = INK;
    } else {
      this.crateBtn.textContent = `🎁 Crate: ${crateProg}/3`;
      this.crateBtn.style.background = PARCHMENT;
      this.crateBtn.style.color = INK;
    }

    const sCost = getUpgradeCost(50, save.startSquadLevel);
    const lCost = getUpgradeCost(60, save.launchPowerLevel);
    const cCost = getUpgradeCost(75, save.coinMultLevel);

    this.upgSquadBtn.innerHTML = `+1 SQUAD (Lv.${save.startSquadLevel})<br/><span style="color:#fef3c7">${sCost} C</span>`;
    this.upgSquadBtn.style.opacity = save.coins >= sCost ? '1' : '0.62';

    this.upgLaunchBtn.innerHTML = `LAUNCH +12% (Lv.${save.launchPowerLevel})<br/><span style="color:#fef3c7">${lCost} C</span>`;
    this.upgLaunchBtn.style.opacity = save.coins >= lCost ? '1' : '0.62';

    this.upgCoinBtn.innerHTML = `COINS x${(1 + (save.coinMultLevel - 1) * 0.2).toFixed(1)}<br/><span style="color:#fef3c7">${cCost} C</span>`;
    this.upgCoinBtn.style.opacity = save.coins >= cCost ? '1' : '0.62';

    this.skinRow.innerHTML = '';
    SKIN_CATALOG.forEach((sk) => {
      const unlocked = save.unlockedSkins.includes(sk.id);
      const selected = save.selectedSkin === sk.id;
      const btn = document.createElement('button');
      btn.className = 'mgr-skin-btn';
      btn.style.cssText = `cursor:pointer;border-radius:999px;padding:5px 12px;font-weight:900;font-size:12px;border:2px solid ${INK};box-shadow:0 2px 0 ${INK};background:${
        selected ? '#52946b' : '#fffef8'
      };color:${selected ? '#fffef8' : INK};`;
      btn.textContent = selected ? `${sk.label} ✓` : unlocked ? sk.label : `${sk.label} (${sk.cost}C)`;
      btn.addEventListener('click', () => this.cb.onSelectSkin(sk.id));
      this.skinRow.appendChild(btn);
    });

    this.traitsBar.innerHTML = '';
    const unique = Array.from(new Set(activeMutations)).slice(-4);
    unique.forEach((lbl) => {
      const chip = document.createElement('div');
      chip.textContent = lbl;
      chip.style.cssText = `background:#f4c44e;color:${INK};border:2px solid ${INK};box-shadow:0 2px 0 ${INK};border-radius:999px;padding:2px 9px;font-weight:900;font-size:11px;`;
      this.traitsBar.appendChild(chip);
    });
  }

  public setPhaseView(phase: 'ready' | 'running' | 'ramp' | 'tower' | 'wipeout' | 'results', boostUsed = false): void {
    const isHome = phase === 'ready';
    if (this.homeHideTimer !== null) {
      window.clearTimeout(this.homeHideTimer);
      this.homeHideTimer = null;
    }

    if (isHome) {
      this.homeScreen.style.display = 'flex';
      this.homeScreen.style.pointerEvents = 'auto';
      requestAnimationFrame(() => {
        this.homeScreen.style.opacity = '1';
      });
    } else {
      this.homeScreen.style.pointerEvents = 'none';
      this.homeScreen.style.opacity = '0';
      this.homeHideTimer = window.setTimeout(() => {
        this.homeScreen.style.display = 'none';
        this.homeHideTimer = null;
      }, 260);
    }

    this.startBoostBtn.style.display = isHome && !boostUsed ? 'inline-block' : 'none';

    const inRun = phase === 'running' || phase === 'ramp' || phase === 'tower' || phase === 'wipeout';
    this.squadBadge.style.display = inRun ? 'block' : 'none';
    this.inGameArea.style.display = inRun ? 'flex' : 'none';
    this.destructionBarWrap.style.display = phase === 'tower' ? 'block' : 'none';
    this.resultsPanel.style.display = phase === 'results' ? 'flex' : 'none';

    if (phase === 'running') {
      this.steerHint.style.opacity = '1';
      this.hintTimer = 2.4;
    }
    this.switchHomeTab(this.activeHomeTab);
  }

  public updateFever(percent: number, feverActive: boolean): void {
    const pct = Math.max(0, Math.min(100, Math.round(percent)));
    this.feverFill.style.width = `${pct}%`;
    if (feverActive) {
      this.feverFill.style.background = 'linear-gradient(90deg,#f59e0b,#ef4444,#ec4899)';
      this.feverBarWrap.style.borderColor = '#d97706';
      this.feverText.textContent = '🔥 GOLDEN SPIRIT! SHIELD + 2X COINS!';
    } else {
      this.feverFill.style.background = 'linear-gradient(90deg,#62a87c,#f4c44e)';
      this.feverBarWrap.style.borderColor = INK;
      this.feverText.textContent = `SPIRIT FEVER: ${pct}%`;
    }
  }

  public updateDestruction(percent: number): void {
    this.destructionFill.style.width = `${percent}%`;
    this.destructionText.textContent = `COURTYARD SMASHED: ${percent}%`;
  }

  public spawnSpeechBubble(xNorm: number, yNorm: number, text: string): void {
    if (xNorm < 0.05 || xNorm > 0.95 || yNorm < 0.08 || yNorm > 0.9) return;
    const el = document.createElement('div');
    el.textContent = text;
    el.style.cssText = `position:absolute;left:${xNorm * 100}%;top:${yNorm * 100}%;background:${PARCHMENT};color:${INK};border:2px solid ${INK};box-shadow:0 3px 0 ${INK};border-radius:12px;padding:2px 8px;font-weight:900;font-size:12px;animation:floatPop 0.8s ease-out forwards;`;
    this.popupLayer.appendChild(el);
    setTimeout(() => el.remove(), 820);
  }

  public showToast(text: string, isPositive = true): void {
    this.toastEl.textContent = text;
    this.toastEl.style.background = isPositive ? '#f4c44e' : '#d9534f';
    this.toastEl.style.color = isPositive ? INK : '#fffef8';
    this.toastEl.style.opacity = '1';
    this.toastEl.style.transform = 'scale(1)';
    this.toastTimer = 1.15;
  }

  public spawnPopup(xNorm: number, yNorm: number, text: string, color = '#92400e'): void {
    const el = document.createElement('div');
    el.textContent = text;
    el.style.cssText = `position:absolute;left:${xNorm * 100}%;top:${yNorm * 100}%;font-weight:900;font-size:20px;color:${color};-webkit-text-stroke:1px ${PARCHMENT};paint-order:stroke fill;text-shadow:0 2px 0 ${INK};animation:floatPop 0.85s ease-out forwards;`;
    this.popupLayer.appendChild(el);
    setTimeout(() => el.remove(), 860);
  }

  public showResults(data: {
    stage: number;
    destructionPct: number;
    bucketMult: number;
    earnedCoins: number;
    doubleUsed: boolean;
    stars: number;
    maxAirtimeSec: number;
    bossDefeated: boolean;
  }): void {
    this.resultTitle.style.color = INK;
    this.resultTitle.textContent = data.bossDefeated
      ? `GUARDIAN KO! STAGE ${data.stage}`
      : data.destructionPct >= 35
        ? `STAGE ${data.stage} SMASHED!`
        : `STAGE ${data.stage} COMPLETE!`;
    this.resultStars.style.display = 'block';
    this.resultStars.innerHTML = [1, 2, 3]
      .map((s) => `<span style="color:${s <= data.stars ? '#eab308' : '#d6cbb4'};-webkit-text-stroke:1.5px ${INK};paint-order:stroke fill;">★</span>`)
      .join('');
    this.resultStats.innerHTML = `Fortress Destroyed: <span style="color:#c2410c">${data.destructionPct}%</span> • Airtime: <span style="color:#0369a1">${data.maxAirtimeSec.toFixed(1)}s</span><br/>Courtyard Bonus: <span style="color:#15803d">x${data.bucketMult}</span><br/>Coins Earned: <span style="color:#b45309">+${data.earnedCoins}</span>`;
    this.doubleCoinsBtn.style.display = data.doubleUsed ? 'none' : 'block';
    this.reviveBtn.style.display = 'none';
    this.nextStageBtn.style.display = 'block';
    this.nextStageBtn.textContent = `NEXT: STAGE ${data.stage + 1} →`;
    this.replayBtn.style.display = 'block';
    this.replayBtn.style.cssText = `cursor:pointer;background:transparent;color:#5c483d;border:none;font-weight:800;font-size:13px;padding:4px;`;
    this.replayBtn.textContent = 'Replay This Stage';
    this.setPhaseView('results');
  }

  public showWipeout(stage: number, reviveUsed: boolean): void {
    this.resultTitle.style.color = '#b91c1c';
    this.resultTitle.textContent = 'SQUAD WIPED OUT!';
    this.resultStars.style.display = 'none';
    this.resultStats.innerHTML = `Your travelers tumbled on <span style="color:#b45309">Stage ${stage}</span>!<br/>Revive past the obstacle or retry from start.`;
    this.doubleCoinsBtn.style.display = 'none';
    this.nextStageBtn.style.display = 'none';
    this.reviveBtn.style.display = reviveUsed ? 'none' : 'block';
    this.replayBtn.style.display = 'block';
    this.replayBtn.style.cssText = `cursor:pointer;background:#3d7a8a;color:#fffef6;border:2px solid ${INK};box-shadow:0 3px 0 ${INK};border-radius:13px;padding:11px;font-weight:900;font-size:15px;`;
    this.replayBtn.textContent = 'RETRY STAGE ↻';
    this.setPhaseView('results');
  }

  public tick(dt: number): void {
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toastEl.style.opacity = '0';
        this.toastEl.style.transform = 'scale(0.8)';
      }
    }
    if (this.hintTimer > 0) {
      this.hintTimer -= dt;
      if (this.hintTimer <= 0) {
        this.steerHint.style.opacity = '0';
      }
    }
  }
}
