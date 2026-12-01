import { GameManager } from './core/GameManager';

const container = document.getElementById('app');
if (container) {
  const game = new GameManager(container);
  void game.start();
}
