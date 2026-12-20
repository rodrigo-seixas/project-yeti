import Phaser from 'phaser';

export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;

const SPRITES = [
  'tree', 'rock', 'mound', 'ramp',
  'lift-tower', 'lift-chair', 'lodge',
  'skier-straight', 'skier-left', 'skier-right', 'skier-crashed',
  'yeti-run1', 'yeti-run2', 'yeti-catch',
];

/** Loads every pre-rendered low-poly sprite (see docs/asset-pipeline.md). */
export function preloadSprites(scene: Phaser.Scene): void {
  for (const name of SPRITES) scene.load.image(name, `sprites/${name}.png`);
}
