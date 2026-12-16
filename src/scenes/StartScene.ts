import Phaser from 'phaser';
import { createBestScoreStore } from '../game/bestScore';
import { GAME_HEIGHT, GAME_WIDTH, preloadSprites } from './shared';

export class StartScene extends Phaser.Scene {
  constructor() {
    super('start');
  }

  preload(): void {
    preloadSprites(this);
  }

  create(): void {
    const centerX = GAME_WIDTH / 2;
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0xeaf3f8).setOrigin(0, 0);
    // A small scene of the chase: skier ahead, Yeti behind, a few pines.
    for (const [x, y, scale] of [[130, 430, 0.7], [210, 470, 0.85], [800, 440, 0.75], [870, 480, 0.9]] as const) {
      this.add.image(x, y, 'tree').setOrigin(0.5, 0.8).setScale(scale);
    }
    this.add.image(centerX - 70, 440, 'skier-left').setOrigin(0.5, 0.7).setScale(0.45);
    this.add.image(centerX + 90, 470, 'yeti-run1').setOrigin(0.5, 0.6).setScale(0.6);

    this.add.text(centerX, 110, 'PROJECT YETI', {
      color: '#193547', fontFamily: 'monospace', fontSize: '56px', fontStyle: 'bold',
    }).setOrigin(0.5);
    this.add.text(centerX, 168, 'A montanha é sua. Até ela começar a te perseguir.', {
      color: '#476b7d', fontFamily: 'monospace', fontSize: '18px',
    }).setOrigin(0.5);
    this.add.text(centerX, 230, '←  →  esquiar     ESC / P  pausar', {
      color: '#193547', fontFamily: 'monospace', fontSize: '18px',
    }).setOrigin(0.5);
    this.add.text(centerX, 260, 'Desvie de árvores e pedras. Montes de neve te deixam lento.', {
      color: '#476b7d', fontFamily: 'monospace', fontSize: '15px',
    }).setOrigin(0.5);

    const best = createBestScoreStore().get();
    if (best > 0) {
      this.add.text(centerX, 300, `RECORDE  ${best} m`, {
        color: '#d0661f', fontFamily: 'monospace', fontSize: '20px', fontStyle: 'bold',
      }).setOrigin(0.5);
    }

    const prompt = this.add.text(centerX, 345, 'ESPAÇO para começar', {
      color: '#193547', fontFamily: 'monospace', fontSize: '24px', fontStyle: 'bold',
    }).setOrigin(0.5);
    this.tweens.add({ targets: prompt, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });

    this.input.keyboard!.once('keydown-SPACE', () => this.scene.start('run'));
  }
}
