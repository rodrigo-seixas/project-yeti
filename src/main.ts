import Phaser from 'phaser';
import { RunScene } from './scenes/RunScene';
import { StartScene } from './scenes/StartScene';
import { GAME_HEIGHT, GAME_WIDTH } from './scenes/shared';
import './styles.css';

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
  },
});
