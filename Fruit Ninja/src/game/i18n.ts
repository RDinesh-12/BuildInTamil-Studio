export type SupportedLang = 'en' | 'ru' | 'es';

export function resolveSupportedLanguage(rawLang?: string | null): SupportedLang {
  const code = (rawLang || 'en').toLowerCase().slice(0, 2);
  if (code === 'ru') return 'ru';
  if (code === 'es') return 'es';
  return 'en';
}

export interface LocalizedStrings {
  subtitle: string;
  playClassic: string;
  playArcade: string;
  playZen: string;
  classicLabel: string;
  arcadeLabel: string;
  zenLabel: string;
  classicSub: string;
  arcadeSub: string;
  zenSub: string;
  howToPlay: string;
  settings: string;
  blades: string;
  leaderboard: string;
  missions: string;
  resume: string;
  restart: string;
  mainMenu: string;
  share: string;
  pausedTitle: string;
  pausedHintDesktop: string;
  pausedHintMobile: string;
  loadingGarden: string;
}

const STRINGS: Record<SupportedLang, LocalizedStrings> = {
  en: {
    subtitle: 'Countryside Slice Arcade',
    playClassic: 'PLAY CLASSIC',
    playArcade: 'PLAY ARCADE',
    playZen: 'PLAY ZEN',
    classicLabel: 'Classic',
    arcadeLabel: 'Arcade 60s',
    zenLabel: 'Zen 90s',
    classicSub: '5 Lives • Ember Bombs',
    arcadeSub: '60s Blitz • Power Fruits',
    zenSub: '90s Flow • No Bombs',
    howToPlay: 'How to Play',
    settings: 'Settings',
    blades: 'Blades',
    leaderboard: 'Ranks',
    missions: 'Missions',
    resume: 'Resume',
    restart: 'RESTART',
    mainMenu: 'Main Menu',
    share: 'Share',
    pausedTitle: 'PAUSED',
    pausedHintDesktop: 'Press Esc or click Resume to continue',
    pausedHintMobile: 'Tap Resume to continue',
    loadingGarden: 'Painting the Garden...',
  },
  ru: {
    subtitle: 'Садовая Аркада',
    playClassic: 'КЛАССИКА',
    playArcade: 'АРКАДА 60с',
    playZen: 'ДЗЕН 90с',
    classicLabel: 'Классика',
    arcadeLabel: 'Аркада 60с',
    zenLabel: 'Дзен 90с',
    classicSub: '5 жизней • Бомбы',
    arcadeSub: '60с Блиц • Бонусы',
    zenSub: '90с Релакс • Без бомб',
    howToPlay: 'Правила',
    settings: 'Настройки',
    blades: 'Клинки',
    leaderboard: 'Рекорды',
    missions: 'Задания',
    resume: 'Продолжить',
    restart: 'ЗАНОВО',
    mainMenu: 'В меню',
    share: 'Поделиться',
    pausedTitle: 'ПАУЗА',
    pausedHintDesktop: 'Нажмите Esc или Продолжить',
    pausedHintMobile: 'Нажмите Продолжить',
    loadingGarden: 'Рисуем сад...',
  },
  es: {
    subtitle: 'Arcade Campestre',
    playClassic: 'JUGAR CLÁSICO',
    playArcade: 'ARCADE 60s',
    playZen: 'ZEN 90s',
    classicLabel: 'Clásico',
    arcadeLabel: 'Arcade 60s',
    zenLabel: 'Zen 90s',
    classicSub: '5 Vidas • Bombas',
    arcadeSub: '60s Blitz • Poderes',
    zenSub: '90s Fluidez • Sin Bombas',
    howToPlay: 'Cómo Jugar',
    settings: 'Ajustes',
    blades: 'Hojas',
    leaderboard: 'Ranking',
    missions: 'Misiones',
    resume: 'Reanudar',
    restart: 'REINICIAR',
    mainMenu: 'Menú',
    share: 'Compartir',
    pausedTitle: 'PAUSA',
    pausedHintDesktop: 'Pulsa Esc o Reanudar para seguir',
    pausedHintMobile: 'Toca Reanudar para seguir',
    loadingGarden: 'Pintando el Jardín...',
  },
};

export function getStrings(lang: SupportedLang): LocalizedStrings {
  return STRINGS[lang] ?? STRINGS.en;
}
