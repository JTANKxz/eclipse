import Phaser from 'phaser';
import './style.css';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { WorldScene } from './scenes/WorldScene';
import { isMobileDevice, setupMobileOrientationGate } from './systems/MobileDisplay';

setupMobileOrientationGate();
const compactLayout = isMobileDevice() || window.matchMedia('(max-width: 900px)').matches;
const gameHeight = compactLayout ? 540 : 900;
// Preserve the phone's landscape aspect ratio even if it opened in portrait;
// this lets the game fill ultrawide mobile screens after orientation locking.
const mobileAspect = Math.max(window.innerWidth, window.innerHeight) / Math.max(1, Math.min(window.innerWidth, window.innerHeight));
const gameWidth = compactLayout ? Math.max(960, Math.round(gameHeight * mobileAspect)) : 1600;

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game-root',
  width: gameWidth,
  height: gameHeight,
  backgroundColor: '#080d14',
  pixelArt: true,
  roundPixels: true,
  input: { activePointers: 3 },
  // O CSS centraliza o canvas; evitar o autoCenter do Phaser para não aplicar offset duplo.
  scale: { mode: Phaser.Scale.FIT },
  physics: { default: 'arcade', arcade: { debug: false } },
  scene: [BootScene, MenuScene, WorldScene]
});

