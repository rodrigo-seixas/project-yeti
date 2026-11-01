import Phaser from 'phaser';

const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;
const SLOPE_TOP_WIDTH = 410;
const SLOPE_BOTTOM_WIDTH = 900;
const SKIER_Y = 400;
const SKIER_SPEED = 420;
const DOWNHILL_SPEED = 245;
const SLOWDOWN_DURATION = 850;

type ObstacleKind = 'tree' | 'rock' | 'mound';

interface Obstacle {
  kind: ObstacleKind;
  display: Phaser.GameObjects.Shape;
  radius: number;
}

export class GrayboxScene extends Phaser.Scene {
  private skier!: Phaser.GameObjects.Polygon;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private distanceLabel!: Phaser.GameObjects.Text;
  private distance = 0;
  private snowLines: Phaser.GameObjects.Line[] = [];
  private obstacles: Obstacle[] = [];
  private obstacleTimer!: Phaser.Time.TimerEvent;
  private isRunning = true;
  private slowedUntil = 0;
  private statusLabel!: Phaser.GameObjects.Text;

  constructor() {
    super('graybox');
  }

  create(): void {
    this.drawSlope();
    this.createSnowLines();

    this.skier = this.add.polygon(GAME_WIDTH / 2, SKIER_Y, [0, -22, 15, 18, 0, 11, -15, 18], 0xe06c4f)
      .setStrokeStyle(3, 0x193547);

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.distanceLabel = this.add.text(28, 24, 'DISTÂNCIA 0 m', {
      color: '#193547', fontFamily: 'monospace', fontSize: '24px', fontStyle: 'bold',
    });
    this.add.text(28, 58, '←  →  para esquiar', {
      color: '#476b7d', fontFamily: 'monospace', fontSize: '16px',
    });
    this.statusLabel = this.add.text(GAME_WIDTH - 28, 24, '', {
      color: '#8d3d2d', fontFamily: 'monospace', fontSize: '20px', fontStyle: 'bold',
    }).setOrigin(1, 0);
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
    this.skier.rotation = direction * 0.18;

    const downhillAmount = DOWNHILL_SPEED * speedMultiplier * step;
    this.distance += downhillAmount;
    this.distanceLabel.setText(`DISTÂNCIA ${Math.floor(this.distance)} m`);
    this.statusLabel.setText(isSlowed ? 'NEVE PESADA' : '');
    this.moveSnowLines(downhillAmount);
    this.moveObstacles(downhillAmount, time);
  }

  private drawSlope(): void {
    const slope = this.add.graphics();
    slope.fillStyle(0xf9fcff);
    slope.fillTriangle(
      (GAME_WIDTH - SLOPE_TOP_WIDTH) / 2, 0,
      (GAME_WIDTH + SLOPE_TOP_WIDTH) / 2, 0,
      GAME_WIDTH / 2, GAME_HEIGHT,
    );
    slope.lineStyle(4, 0x9bbdca);
    slope.lineBetween((GAME_WIDTH - SLOPE_TOP_WIDTH) / 2, 0, GAME_WIDTH / 2, GAME_HEIGHT);
    slope.lineBetween((GAME_WIDTH + SLOPE_TOP_WIDTH) / 2, 0, GAME_WIDTH / 2, GAME_HEIGHT);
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
      const y = (line.getData('y') as number) + amount;
      line.setData('y', y > GAME_HEIGHT + 30 ? -30 : y);
      this.positionSnowLine(line);
    }
  }

  private spawnObstacle(): void {
    if (!this.isRunning) return;

    const kind = Phaser.Math.RND.weightedPick<ObstacleKind>(['tree', 'tree', 'rock', 'rock', 'mound']);
    const y = -50;
    const x = Phaser.Math.Between(this.slopeLeftAt(y, 38), this.slopeRightAt(y, 38));
    const display = this.createObstacleDisplay(kind, x, y);
    const radius = kind === 'tree' ? 22 : kind === 'rock' ? 20 : 30;
    this.obstacles.push({ kind, display, radius });
  }

  private createObstacleDisplay(kind: ObstacleKind, x: number, y: number): Phaser.GameObjects.Shape {
    if (kind === 'tree') {
      return this.add.triangle(x, y, 0, 32, 20, -28, 40, 32, 0x315d54).setStrokeStyle(3, 0x193f3a);
    }
    if (kind === 'rock') {
      return this.add.circle(x, y, 21, 0x697783).setScale(1.25, 0.7).setStrokeStyle(3, 0x40505d);
    }
    return this.add.ellipse(x, y, 62, 26, 0xb2d1df).setStrokeStyle(3, 0x719bac);
  }

  private moveObstacles(amount: number, time: number): void {
    for (const obstacle of this.obstacles) obstacle.display.y += amount;

    this.obstacles = this.obstacles.filter((obstacle) => {
      if (obstacle.display.y > GAME_HEIGHT + 60) {
        obstacle.display.destroy();
        return false;
      }

      const isColliding = Phaser.Math.Distance.Between(this.skier.x, this.skier.y, obstacle.display.x, obstacle.display.y) < obstacle.radius + 15;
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

  private endRun(message: string): void {
    this.isRunning = false;
    this.obstacleTimer.paused = true;
    this.statusLabel.setText(message).setFontSize(18).setColor('#8d3d2d');
    this.skier.setFillStyle(0x6e7880);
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

  private slopeHalfWidthAt(y: number): number {
    return Phaser.Math.Linear(SLOPE_TOP_WIDTH / 2, SLOPE_BOTTOM_WIDTH / 2, y / GAME_HEIGHT);
  }
}
