import Phaser from 'phaser';

const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;
const SLOPE_TOP_WIDTH = 410;
const SLOPE_BOTTOM_WIDTH = 900;
const SKIER_Y = 400;
const SKIER_SPEED = 420;
const DOWNHILL_SPEED = 245;

export class GrayboxScene extends Phaser.Scene {
  private skier!: Phaser.GameObjects.Polygon;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private distanceLabel!: Phaser.GameObjects.Text;
  private distance = 0;
  private snowLines: Phaser.GameObjects.Line[] = [];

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
  }

  update(_: number, delta: number): void {
    const step = delta / 1000;
    const direction = Number(this.cursors.right.isDown) - Number(this.cursors.left.isDown);
    this.skier.x = Phaser.Math.Clamp(this.skier.x + direction * SKIER_SPEED * step, this.slopeLeftAt(SKIER_Y, 20), this.slopeRightAt(SKIER_Y, 20));
    this.skier.rotation = direction * 0.18;

    this.distance += DOWNHILL_SPEED * step;
    this.distanceLabel.setText(`DISTÂNCIA ${Math.floor(this.distance)} m`);
    this.moveSnowLines(DOWNHILL_SPEED * step);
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
