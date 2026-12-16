import Phaser from 'phaser';

const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;
const SLOPE_TOP_WIDTH = 410;
const SLOPE_BOTTOM_WIDTH = 900;
const SKIER_Y = 400;
const SKIER_SPEED = 300;
const DOWNHILL_SPEED = 245;
// Converts scrolled pixels into displayed metres: 245 px/s ≈ 20 m/s ≈ 73 km/h, a fast but believable skier.
const PIXELS_PER_METRE = 12;
const SLOWDOWN_DURATION = 850;
const SAFE_DISTANCE_DURATION = 12_000;
type ObstacleKind = 'tree' | 'rock' | 'mound';

const SKIER_POSES = ['straight', 'left', 'right', 'crashed'] as const;
// On-screen width of the straight skier sprite; all poses share this scale.
const SKIER_SPRITE_WIDTH = 44;

const YETI_POSES = ['run1', 'run2', 'catch'] as const;
const YETI_SPRITE_WIDTH = 84;
// Time per running frame; two frames alternate to suggest a stride.
const YETI_STRIDE_MS = 160;

const OBSTACLE_INSET = 38;
// HUD text always draws above the world, which is depth-sorted by screen y.
const HUD_DEPTH = 10_000;
// Sprite size and anchor per obstacle at the skier's row, close to the old graybox shapes.
// The anchor puts the model's base, not its centre, on the collision point.
const OBSTACLE_SPRITES: Record<ObstacleKind, { width: number; originY: number }> = {
  tree: { width: 52, originY: 0.8 },
  rock: { width: 58, originY: 0.7 },
  mound: { width: 68, originY: 0.6 },
};
const OBSTACLES_PER_ROW = 2;
// Minimum lane distance between obstacles of the same row. At the skier's row this leaves
// a gap of roughly 90px between obstacle edges, wide enough for the skier to pass.
const MIN_LANE_GAP = 0.5;
const YETI_BASE_APPROACH_SPEED = 6;
const YETI_APPROACH_RAMP = 0.8;
const YETI_RAMP_CAP_SECONDS = 25;

type YetiState = 'distant' | 'approaching' | 'pursuing';


interface Obstacle {
  kind: ObstacleKind;
  display: Phaser.GameObjects.Image;
  // Scale at the skier's row; depth scaling multiplies it.
  baseScale: number;
  radius: number;
  // Position across the slope, from -1 (left edge) to 1 (right edge). Screen x follows the
  // slope's perspective as the obstacle moves down, so obstacles cover the whole playable width.
  lane: number;
}

export class GrayboxScene extends Phaser.Scene {
  private skier!: Phaser.GameObjects.Image;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private distanceLabel!: Phaser.GameObjects.Text;
  private timeLabel!: Phaser.GameObjects.Text;
  private distance = 0;
  private snowLines: Phaser.GameObjects.Line[] = [];
  private obstacles: Obstacle[] = [];
  private obstacleTimer!: Phaser.Time.TimerEvent;
  private isRunning = true;
  private slowedUntil = 0;
  private statusLabel!: Phaser.GameObjects.Text;
  private chaseLabel!: Phaser.GameObjects.Text;
  private yeti!: Phaser.GameObjects.Image;
  private yetiBaseScale = 1;
  private yetiState: YetiState = 'distant';
  private runStartedAt = 0;

  constructor() {
    super('graybox');
  }

  preload(): void {
    // Pre-rendered low-poly sprite (see docs/asset-pipeline.md).
    for (const kind of Object.keys(OBSTACLE_SPRITES)) this.load.image(kind, `sprites/${kind}.png`);
    for (const pose of SKIER_POSES) this.load.image(`skier-${pose}`, `sprites/skier-${pose}.png`);
    for (const pose of YETI_POSES) this.load.image(`yeti-${pose}`, `sprites/yeti-${pose}.png`);
  }

  init(): void {
    // Phaser reuses this scene instance on restart, so run state must be reset here.
    this.distance = 0;
    this.snowLines = [];
    this.obstacles = [];
    this.isRunning = true;
    this.slowedUntil = 0;
    this.yetiState = 'distant';
  }

  create(): void {
    this.drawSlope();
    this.createSnowLines();

    this.skier = this.add.image(GAME_WIDTH / 2, SKIER_Y, 'skier-straight').setOrigin(0.5, 0.7).setDepth(SKIER_Y);
    this.skier.setScale(SKIER_SPRITE_WIDTH / this.skier.width);

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.distanceLabel = this.add.text(28, 24, 'DISTÂNCIA 0 m', {
      color: '#193547', fontFamily: 'monospace', fontSize: '24px', fontStyle: 'bold',
    }).setDepth(HUD_DEPTH);
    this.timeLabel = this.add.text(28, 58, 'TEMPO 0:00.0', {
      color: '#193547', fontFamily: 'monospace', fontSize: '20px', fontStyle: 'bold',
    }).setDepth(HUD_DEPTH);
    this.add.text(28, 90, '←  →  para esquiar', {
      color: '#476b7d', fontFamily: 'monospace', fontSize: '16px',
    }).setDepth(HUD_DEPTH);
    this.statusLabel = this.add.text(GAME_WIDTH - 28, 24, '', {
      color: '#8d3d2d', fontFamily: 'monospace', fontSize: '20px', fontStyle: 'bold',
    }).setOrigin(1, 0).setDepth(HUD_DEPTH);
    this.chaseLabel = this.add.text(GAME_WIDTH - 28, 58, 'YETI DISTANTE', {
      color: '#476b7d', fontFamily: 'monospace', fontSize: '16px', fontStyle: 'bold',
    }).setOrigin(1, 0).setDepth(HUD_DEPTH);
    this.yeti = this.add.image(GAME_WIDTH / 2, GAME_HEIGHT + 46, 'yeti-run1').setOrigin(0.5, 0.6);
    this.yetiBaseScale = YETI_SPRITE_WIDTH / this.yeti.width;
    this.yeti.setVisible(false);
    this.runStartedAt = this.time.now;
    this.obstacleTimer = this.time.addEvent({ delay: 950, callback: this.spawnObstacle, callbackScope: this, loop: true });
  }

  update(time: number, delta: number): void {
    if (!this.isRunning) {
      if (Phaser.Input.Keyboard.JustDown(this.cursors.space)) this.scene.restart();
      return;
    }

    const step = delta / 1000;
    const direction = Number(this.cursors.right.isDown) - Number(this.cursors.left.isDown);
    const isSlowed = time < this.slowedUntil;
    const speedMultiplier = isSlowed ? 0.48 : 1;
    this.skier.x = Phaser.Math.Clamp(this.skier.x + direction * SKIER_SPEED * speedMultiplier * step, this.slopeLeftAt(SKIER_Y, 20), this.slopeRightAt(SKIER_Y, 20));
    this.skier.setTexture(direction < 0 ? 'skier-left' : direction > 0 ? 'skier-right' : 'skier-straight');

    const downhillAmount = DOWNHILL_SPEED * speedMultiplier * step;
    this.distance += downhillAmount;
    this.distanceLabel.setText(`DISTÂNCIA ${Math.floor(this.distance / PIXELS_PER_METRE)} m`);
    this.timeLabel.setText(`TEMPO ${this.formatRunTime(time - this.runStartedAt)}`);
    this.statusLabel.setText(isSlowed ? 'NEVE PESADA' : '');
    this.moveSnowLines(downhillAmount);
    this.moveObstacles(downhillAmount, time);
    if (!this.isRunning) return;
    this.updateYeti(time, step);
  }

  private drawSlope(): void {
    // Draw the slope from the same widths used for steering limits, so the visible snow matches the playable area.
    const topLeft = this.slopeLeftAt(0, 0);
    const topRight = this.slopeRightAt(0, 0);
    const bottomLeft = this.slopeLeftAt(GAME_HEIGHT, 0);
    const bottomRight = this.slopeRightAt(GAME_HEIGHT, 0);
    const slope = this.add.graphics();
    slope.fillStyle(0xf9fcff);
    slope.fillPoints([
      new Phaser.Math.Vector2(topLeft, 0),
      new Phaser.Math.Vector2(topRight, 0),
      new Phaser.Math.Vector2(bottomRight, GAME_HEIGHT),
      new Phaser.Math.Vector2(bottomLeft, GAME_HEIGHT),
    ], true);
    slope.lineStyle(4, 0x9bbdca);
    slope.lineBetween(topLeft, 0, bottomLeft, GAME_HEIGHT);
    slope.lineBetween(topRight, 0, bottomRight, GAME_HEIGHT);
  }

  private createSnowLines(): void {
    for (let index = 0; index < 12; index += 1) {
      const line = this.add.line(0, 0, 0, 0, 0, 0xbed6e1, 0.75).setLineWidth(2);
      line.setData('y', index * 58 - 20);
      this.snowLines.push(line);
      this.positionSnowLine(line);
    }
  }

  private moveSnowLines(amount: number): void {
    for (const line of this.snowLines) {
      const lineY = line.getData('y') as number;
      const y = lineY + amount * this.depthScaleAt(lineY);
      line.setData('y', y > GAME_HEIGHT + 30 ? -30 : y);
      this.positionSnowLine(line);
    }
  }

  private spawnObstacle(): void {
    if (!this.isRunning) return;

    const y = -50;
    const lanes: number[] = [];
    while (lanes.length < OBSTACLES_PER_ROW) {
      const lane = Phaser.Math.FloatBetween(-1, 1);
      if (lanes.every((other) => Math.abs(other - lane) >= MIN_LANE_GAP)) lanes.push(lane);
    }

    for (const lane of lanes) {
      const kind = Phaser.Math.RND.weightedPick<ObstacleKind>(['tree', 'tree', 'rock', 'rock', 'mound']);
      const display = this.createObstacleDisplay(kind, this.laneToX(lane, y), y);
      const radius = kind === 'tree' ? 22 : kind === 'rock' ? 20 : 30;
      const baseScale = OBSTACLE_SPRITES[kind].width / display.width;
      this.obstacles.push({ kind, display, radius, lane, baseScale });
    }
  }

  private laneToX(lane: number, y: number): number {
    return GAME_WIDTH / 2 + lane * (this.slopeHalfWidthAt(y) - OBSTACLE_INSET);
  }

  private createObstacleDisplay(kind: ObstacleKind, x: number, y: number): Phaser.GameObjects.Image {
    return this.add.image(x, y, kind).setOrigin(0.5, OBSTACLE_SPRITES[kind].originY);
  }

  private moveObstacles(amount: number, time: number): void {
    for (const obstacle of this.obstacles) {
      // Perspective cues stay consistent: far objects are smaller and move slower, near ones
      // are bigger and faster, so the sideways spread reads as depth, not as obstacles moving.
      obstacle.display.y += amount * this.depthScaleAt(obstacle.display.y);
      obstacle.display.x = this.laneToX(obstacle.lane, obstacle.display.y);
      const depth = this.depthScaleAt(obstacle.display.y);
      obstacle.display.setScale(depth * obstacle.baseScale);
      // Nearer objects (lower on screen) draw in front, so the skier passes behind trees closer to the camera.
      obstacle.display.setDepth(obstacle.display.y);
    }

    this.obstacles = this.obstacles.filter((obstacle) => {
      if (obstacle.display.y > GAME_HEIGHT + 60) {
        obstacle.display.destroy();
        return false;
      }

      const isColliding = Phaser.Math.Distance.Between(this.skier.x, this.skier.y, obstacle.display.x, obstacle.display.y) < obstacle.radius * this.depthScaleAt(obstacle.display.y) + 15;
      if (!isColliding) return true;

      if (obstacle.kind === 'mound') {
        this.slowedUntil = Math.max(this.slowedUntil, time + SLOWDOWN_DURATION);
        obstacle.display.destroy();
        return false;
      }

      this.endRun('COLISÃO!  ESPAÇO PARA RECOMEÇAR');
      return true;
    });
  }

  /** Formats elapsed run time as m:ss.d, e.g. 0:24.3. */
  private formatRunTime(elapsedMs: number): string {
    const tenths = Math.floor(Math.max(elapsedMs, 0) / 100);
    const minutes = Math.floor(tenths / 600);
    const seconds = Math.floor((tenths % 600) / 10);
    return `${minutes}:${String(seconds).padStart(2, '0')}.${tenths % 10}`;
  }

  private endRun(message: string): void {
    this.isRunning = false;
    this.obstacleTimer.paused = true;
    this.statusLabel.setText(message).setFontSize(18).setColor('#8d3d2d');
    this.skier.setTexture('skier-crashed');
  }

  private updateYeti(time: number, step: number): void {
    const elapsed = time - this.runStartedAt;
    if (elapsed < SAFE_DISTANCE_DURATION) return;

    this.yeti.setVisible(true);
    const pursuitElapsed = elapsed - SAFE_DISTANCE_DURATION;
    const approachSpeed = YETI_BASE_APPROACH_SPEED + Math.min(pursuitElapsed / 1_000, YETI_RAMP_CAP_SECONDS) * YETI_APPROACH_RAMP;
    this.yeti.y -= approachSpeed * step;
    this.yeti.setDepth(this.yeti.y);
    // Closer to the camera means bigger: the Yeti shrinks to normal size as it reaches the skier's row.
    this.yeti.setScale(this.yetiBaseScale * this.depthScaleAt(this.yeti.y));
    this.yeti.setTexture(Math.floor(time / YETI_STRIDE_MS) % 2 === 0 ? 'yeti-run1' : 'yeti-run2');
    this.yeti.x = Phaser.Math.Linear(this.yeti.x, this.skier.x, Math.min(step * 1.8, 1));

    if (this.yeti.y > SKIER_Y + 108) {
      this.yetiState = 'approaching';
      this.chaseLabel.setText('YETI APROXIMANDO');
    } else {
      this.yetiState = 'pursuing';
      this.chaseLabel.setText('YETI EM PERSEGUIÇÃO').setColor('#8d3d2d');
    }

    if (this.yetiState === 'pursuing' && Phaser.Math.Distance.Between(this.skier.x, this.skier.y, this.yeti.x, this.yeti.y) < 47) {
      this.yeti.setTexture('yeti-catch');
      this.endRun('O YETI PEGOU VOCÊ  •  ESPAÇO PARA RECOMEÇAR');
    }
  }

  private positionSnowLine(line: Phaser.GameObjects.Line): void {
    const y = line.getData('y') as number;
    const halfWidth = Phaser.Math.Linear(SLOPE_TOP_WIDTH / 2, SLOPE_BOTTOM_WIDTH / 2, Phaser.Math.Clamp(y / GAME_HEIGHT, 0, 1));
    line.setTo(GAME_WIDTH / 2 - halfWidth + 18, y, GAME_WIDTH / 2 + halfWidth - 18, y);
  }

  private slopeLeftAt(y: number, inset: number): number {
    return GAME_WIDTH / 2 - this.slopeHalfWidthAt(y) + inset;
  }

  private slopeRightAt(y: number, inset: number): number {
    return GAME_WIDTH / 2 + this.slopeHalfWidthAt(y) - inset;
  }

  /** Size and speed factor for depth: 1 at the skier's row, smaller further up the slope. */
  private depthScaleAt(y: number): number {
    return Math.max(this.slopeHalfWidthAt(y) / this.slopeHalfWidthAt(SKIER_Y), 0.35);
  }

  private slopeHalfWidthAt(y: number): number {
    return Phaser.Math.Linear(SLOPE_TOP_WIDTH / 2, SLOPE_BOTTOM_WIDTH / 2, y / GAME_HEIGHT);
  }
}
