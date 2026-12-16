import Phaser from 'phaser';
import { RunScene } from './scenes/RunScene';
import { StartScene } from './scenes/StartScene';
import { GAME_HEIGHT, GAME_WIDTH } from './scenes/shared';
import './styles.css';

const MAX_UPSCALE = 4 / 3;

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#dce9ef',
  scene: [StartScene, RunScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    // Cap the upscale on big monitors: past ~1.33x the low-poly sprites look blown up.
    max: { width: GAME_WIDTH * MAX_UPSCALE, height: GAME_HEIGHT * MAX_UPSCALE },
  },
});
