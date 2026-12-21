import Phaser from 'phaser';
import { createBestScoreStore } from '../game/bestScore';
import { GAME_HEIGHT, GAME_WIDTH, preloadSprites } from './shared';

// Display font for the title (Luckiest Guy, Apache 2.0, bundled in public/fonts).
const TITLE_FONT = 'Luckiest Guy';
const HORIZON_Y = 238;

/**
 * Start screen (#35): a snowy, animated title over a composed cover scene of the ski station
 * and the chase. The cover is a stylised poster, not a literal game frame.
 */
export class StartScene extends Phaser.Scene {
  constructor() {
    super('start');
  }

  preload(): void {
    preloadSprites(this);
    this.load.font(TITLE_FONT, 'fonts/LuckiestGuy-latin.woff2', 'woff2');
  }

  create(): void {
    this.drawSky();
    this.drawMountains();
    this.drawSlope();
    this.placeScenery();
    this.placeChase();
    this.addSnowfall();
    this.addTitle();
    this.addInstructions();

    // Ignore auto-repeat, so a Space still held from the pause menu doesn't start a new run by itself.
    const startOnSpace = (event: KeyboardEvent) => {
      if (event.repeat) return;
      this.input.keyboard!.off('keydown-SPACE', startOnSpace);
      this.scene.start('run');
    };
    this.input.keyboard!.on('keydown-SPACE', startOnSpace);
  }

  private drawSky(): void {
    const sky = this.add.graphics();
    sky.fillGradientStyle(0x8fc3e6, 0x8fc3e6, 0xe4f1f8, 0xe4f1f8, 1);
    sky.fillRect(0, 0, GAME_WIDTH, HORIZON_Y + 40);
    // A pale winter sun behind the peaks.
    this.add.circle(735, 92, 46, 0xfff6dc, 0.75);
    this.add.circle(735, 92, 70, 0xfff6dc, 0.18);
  }

  // Two ranges of peaks with snow caps: hazy far range, crisper near range.
  private drawMountains(): void {
    const ranges = [
      { color: 0xb3cde0, snow: 0xeef6fb, base: HORIZON_Y + 10, peaks: [[-40, 120], [90, 70], [230, 130], [360, 55], [520, 120], [640, 80], [790, 140], [920, 60], [1010, 110]] },
      { color: 0x86a9c2, snow: 0xf7fbfe, base: HORIZON_Y + 30, peaks: [[-60, 170], [120, 120], [300, 175], [450, 115], [600, 180], [760, 125], [930, 170], [1030, 140]] },
    ];
    for (const range of ranges) {
      const graphics = this.add.graphics();
      const points = [new Phaser.Math.Vector2(-80, range.base), ...range.peaks.map(([x, y]) => new Phaser.Math.Vector2(x, y)), new Phaser.Math.Vector2(1040, range.base)];
      graphics.fillStyle(range.color);
      graphics.fillPoints(points, true);
      graphics.fillStyle(range.snow);
      // Snow caps: a small jagged triangle on each peak.
      for (let index = 1; index < points.length - 1; index += 1) {
        const peak = points[index];
        const left = points[index - 1];
        const right = points[index + 1];
        const capDepth = 0.28;
        const leftCap = new Phaser.Math.Vector2(Phaser.Math.Linear(peak.x, left.x, capDepth), Phaser.Math.Linear(peak.y, left.y, capDepth));
        const rightCap = new Phaser.Math.Vector2(Phaser.Math.Linear(peak.x, right.x, capDepth), Phaser.Math.Linear(peak.y, right.y, capDepth));
        const notch = new Phaser.Math.Vector2((leftCap.x + rightCap.x) / 2, Math.max(leftCap.y, rightCap.y) - 6);
        graphics.fillPoints([peak, rightCap, new Phaser.Math.Vector2((rightCap.x + notch.x) / 2, rightCap.y + 7), notch, new Phaser.Math.Vector2((leftCap.x + notch.x) / 2, leftCap.y + 6), leftCap], true);
      }
    }
  }

  // Snowfield and a groomed run in perspective, from the horizon to the bottom of the screen.
  private drawSlope(): void {
    const ground = this.add.graphics();
    ground.fillGradientStyle(0xdbe9f2, 0xdbe9f2, 0xf3f8fb, 0xf3f8fb, 1);
    ground.fillRect(0, HORIZON_Y + 20, GAME_WIDTH, GAME_HEIGHT - HORIZON_Y);
    const run = this.add.graphics();
    run.fillGradientStyle(0xe8f2f8, 0xe8f2f8, 0xffffff, 0xffffff, 1);
    run.fillPoints([
      new Phaser.Math.Vector2(420, HORIZON_Y + 20),
      new Phaser.Math.Vector2(540, HORIZON_Y + 20),
      new Phaser.Math.Vector2(900, GAME_HEIGHT),
      new Phaser.Math.Vector2(60, GAME_HEIGHT),
    ], true);
    run.lineStyle(6, 0xc9dce7, 0.9);
    run.lineBetween(420, HORIZON_Y + 20, 60, GAME_HEIGHT);
    run.lineBetween(540, HORIZON_Y + 20, 900, GAME_HEIGHT);
    // Ski tracks curving down the run.
    const tracks = this.add.graphics().lineStyle(2, 0xc6d9e5, 0.9);
    for (const offset of [-6, 6]) {
      const curve = new Phaser.Curves.Spline([480 + offset, HORIZON_Y + 30, 440 + offset, 320, 520 + offset, 400, 430 + offset, 470, 470 + offset, GAME_HEIGHT]);
      curve.draw(tracks, 48);
    }
  }

  private place(key: string, x: number, y: number, width: number, originY = 0.8): Phaser.GameObjects.Image {
    const image = this.add.image(x, y, key).setOrigin(0.5, originY);
    image.setScale(width / image.width).setDepth(y);
    return image;
  }

  // Forest, lodge, chairlift, powder and a few hazards spread around the run.
  private placeScenery(): void {
    const trees: [number, number, number][] = [
      [60, 300, 34], [120, 270, 26], [175, 318, 40], [30, 380, 52], [250, 290, 28], [95, 430, 66], [330, 262, 22],
      [890, 290, 30], [940, 330, 44], [845, 262, 24], [960, 420, 60], [700, 270, 24], [880, 470, 72], [35, 520, 80],
    ];
    for (const [x, y, width] of trees) this.place('tree', x, y, width).setTint(width > 50 ? 0xffffff : 0xb9cbd6);
    this.place('lodge', 210, 372, 120);
    this.place('lodge', 330, 300, 50).setTint(0xd5e1e8);

    // Chairlift climbing the right side, with cables in perspective.
    const towerBases: [number, number, number][] = [[655, 262, 22], [735, 330, 34], [835, 420, 50], [955, 535, 70]];
    const cables = this.add.graphics().setDepth(900).lineStyle(1.5, 0x4a5a66, 0.85);
    const tops = towerBases.map(([x, y, width]) => new Phaser.Math.Vector2(x, y - width * 1.42));
    for (const side of [-1, 1]) {
      for (let index = 0; index < tops.length - 1; index += 1) {
        const spread = (width: number) => side * width * 0.27;
        cables.lineBetween(tops[index].x + spread(towerBases[index][2]), tops[index].y, tops[index + 1].x + spread(towerBases[index + 1][2]), tops[index + 1].y);
      }
    }
    for (const [x, y, width] of towerBases) this.place('lift-tower', x, y, width, 0.97);
    for (const [t, segment] of [[0.5, 0], [0.45, 1], [0.6, 2]] as const) {
      const from = tops[segment];
      const to = tops[segment + 1];
      const width = Phaser.Math.Linear(towerBases[segment][2], towerBases[segment + 1][2], t) * 0.75;
      const x = Phaser.Math.Linear(from.x, to.x, t) + width * 0.36;
      const y = Phaser.Math.Linear(from.y, to.y, t);
      this.add.image(x, y, 'lift-chair').setOrigin(0.5, 0.05).setScale(width / 128).setDepth(901);
    }

    // Powder lumps, hazards and a ramp on the run.
    const tuftTexture = this.makeTuftTexture();
    for (const [x, y, scale] of [[150, 350, 0.8], [40, 450, 1.2], [260, 420, 1], [780, 380, 0.9], [910, 380, 1.1], [690, 470, 1.3], [160, 500, 1.4], [600, 300, 0.6], [350, 300, 0.6]] as const) {
      this.add.image(x, y, tuftTexture).setScale(scale).setDepth(y - 200);
    }
    this.place('mound', 380, 360, 58, 0.6);
    this.place('rock', 610, 345, 46, 0.7);
    this.place('tree', 560, 300, 30);
    this.place('rock', 700, 520, 70, 0.7);
  }

  // The hero moment: the skier flying off a ramp with the Yeti charging behind.
  private placeChase(): void {
    this.place('ramp', 470, 452, 92, 0.62);
    this.add.ellipse(505, 470, 64, 16, 0x7f9fb5, 0.4).setDepth(460);
    const skier = this.place('skier-right', 520, 395, 70, 0.7).setDepth(1000).setAngle(-8);
    const yeti = this.place('yeti-run1', 600, 525, 150, 0.6).setDepth(1001);
    // A little life: the skier hangs in the air, the Yeti strides.
    this.tweens.add({ targets: skier, y: 385, angle: -4, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.time.addEvent({ delay: 180, loop: true, callback: () => yeti.setTexture(yeti.texture.key === 'yeti-run1' ? 'yeti-run2' : 'yeti-run1') });
    // Kicked-up snow behind the Yeti.
    for (const [x, y, r] of [[540, 532, 10], [560, 520, 7], [655, 530, 9], [520, 520, 5]] as const) this.add.circle(x, y, r, 0xffffff, 0.85).setDepth(1002);
  }

  private addSnowfall(): void {
    if (!this.textures.exists('snowflake')) {
      const flake = this.textures.createCanvas('snowflake', 8, 8)!;
      const context = flake.getContext();
      const gradient = context.createRadialGradient(4, 4, 0, 4, 4, 4);
      gradient.addColorStop(0, 'rgba(255,255,255,1)');
      gradient.addColorStop(1, 'rgba(255,255,255,0)');
      context.fillStyle = gradient;
      context.fillRect(0, 0, 8, 8);
      flake.refresh();
    }
    this.add.particles(0, -10, 'snowflake', {
      x: { min: 0, max: GAME_WIDTH },
      lifespan: 7000,
      speedY: { min: 40, max: 90 },
      speedX: { min: -25, max: 15 },
      scale: { min: 0.5, max: 1.4 },
      alpha: { min: 0.6, max: 1 },
      frequency: 55,
      advance: 7000,
    }).setDepth(2000);
  }

  // Thick display letters with snow piled on top, drips and a strong outline, drawn once.
  private addTitle(): void {
    const key = 'title-snow';
    if (!this.textures.exists(key)) this.drawTitleTexture(key);
    const title = this.add.image(GAME_WIDTH / 2, -120, key).setDepth(3000);
    this.tweens.add({
      targets: title,
      y: 82,
      duration: 1100,
      ease: 'Bounce.easeOut',
      onComplete: () => {
        this.tweens.add({ targets: title, y: 74, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        this.tweens.add({ targets: title, angle: { from: -1.2, to: 1.2 }, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      },
    });
    const tagline = this.add.text(GAME_WIDTH / 2, 152, 'A MONTANHA É SUA. ATÉ ELA COMEÇAR A TE PERSEGUIR.', {
      fontFamily: TITLE_FONT, fontSize: '19px', color: '#ffffff', stroke: '#1b4466', strokeThickness: 5,
    }).setOrigin(0.5).setDepth(3000).setAlpha(0);
    this.tweens.add({ targets: tagline, alpha: 1, delay: 900, duration: 600 });
  }

  private drawTitleTexture(key: string): void {
    const width = 900;
    const height = 190;
    const text = 'PROJECT YETI';
    const fontSize = 104;
    const baseline = 150;
    const texture = this.textures.createCanvas(key, width, height)!;
    const context = texture.getContext();
    context.font = `${fontSize}px "${TITLE_FONT}"`;
    context.textAlign = 'center';
    context.textBaseline = 'alphabetic';
    context.lineJoin = 'round';
    const x = width / 2;

    // Drop shadow, thick outline, then icy blue letters.
    context.fillStyle = 'rgba(17, 45, 72, 0.35)';
    context.fillText(text, x + 4, baseline + 9);
    context.strokeStyle = '#123a5c';
    context.lineWidth = 18;
    context.strokeText(text, x, baseline);
    const fill = context.createLinearGradient(0, baseline - fontSize * 0.8, 0, baseline);
    fill.addColorStop(0, '#7fd0f5');
    fill.addColorStop(0.55, '#3d93d1');
    fill.addColorStop(1, '#1f5f9e');
    context.fillStyle = fill;
    context.fillText(text, x, baseline);

    // Snow: a wavy cap with drips, painted only where the letters (and their outline) are.
    const snow = document.createElement('canvas');
    snow.width = width;
    snow.height = height;
    const snowContext = snow.getContext('2d')!;
    snowContext.font = context.font;
    snowContext.textAlign = 'center';
    snowContext.lineJoin = 'round';
    snowContext.lineWidth = 18;
    snowContext.strokeText(text, x, baseline);
    snowContext.fillText(text, x, baseline);
    snowContext.globalCompositeOperation = 'source-atop';
    const capTop = baseline - fontSize * 0.86;
    const capBase = capTop + fontSize * 0.24;
    const random = new Phaser.Math.RandomDataGenerator(['yeti-title']);
    snowContext.fillStyle = '#f8fcff';
    snowContext.beginPath();
    snowContext.moveTo(0, 0);
    for (let px = 0; px <= width; px += 6) snowContext.lineTo(px, capBase + Math.sin(px / 23) * 6 + Math.sin(px / 9) * 2.5);
    snowContext.lineTo(width, 0);
    snowContext.closePath();
    snowContext.fill();
    // Drips hanging from the snow cap.
    for (let px = 30; px < width; px += random.between(26, 48)) {
      const dripLength = random.between(8, 26);
      const dripX = px + random.between(-6, 6);
      const dripTop = capBase + Math.sin(dripX / 23) * 6 - 4;
      snowContext.beginPath();
      snowContext.ellipse(dripX, dripTop + dripLength / 2, random.between(4, 7), dripLength / 2, 0, 0, Math.PI * 2);
      snowContext.fill();
    }
    // A soft blue shade under the snow edge gives it volume.
    snowContext.globalCompositeOperation = 'source-atop';
    snowContext.strokeStyle = 'rgba(120, 170, 205, 0.5)';
    snowContext.lineWidth = 3;
    snowContext.beginPath();
    for (let px = 0; px <= width; px += 6) snowContext.lineTo(px, capBase + 3 + Math.sin(px / 23) * 6 + Math.sin(px / 9) * 2.5);
    snowContext.stroke();
    // Keep only the snow (drop the mask letters themselves).
    context.drawImage(this.keepSnowOnly(snow, capBase + 30), 0, 0);
    // Sparkles on the snow.
    context.fillStyle = '#ffffff';
    for (let index = 0; index < 14; index += 1) {
      const sparkleX = random.between(120, width - 120);
      context.globalAlpha = 0.8;
      context.beginPath();
      context.arc(sparkleX, capTop + random.between(4, 18), random.between(1, 2), 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
    texture.refresh();
  }

  // Returns a copy of the snow layer with the plain mask letters below the cap removed.
  private keepSnowOnly(snow: HTMLCanvasElement, maxY: number): HTMLCanvasElement {
    const result = document.createElement('canvas');
    result.width = snow.width;
    result.height = snow.height;
    const context = result.getContext('2d')!;
    context.drawImage(snow, 0, 0);
    const image = context.getImageData(0, 0, result.width, result.height);
    // The mask letters were drawn in black; anything still black is not snow.
    for (let index = 0; index < image.data.length; index += 4) {
      const isMask = image.data[index] < 40 && image.data[index + 1] < 40 && image.data[index + 2] < 40;
      const row = Math.floor(index / 4 / result.width);
      if (isMask || row > maxY + 30) image.data[index + 3] = 0;
    }
    context.putImageData(image, 0, 0);
    return result;
  }

  private makeTuftTexture(): string {
    const key = 'start-tuft';
    if (this.textures.exists(key)) return key;
    const texture = this.textures.createCanvas(key, 64, 28)!;
    const context = texture.getContext();
    context.fillStyle = 'rgba(150, 182, 204, 0.45)';
    context.beginPath();
    context.ellipse(33, 20, 28, 7, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#f7fbfe';
    for (const [x, y, r] of [[20, 16, 9], [33, 12, 12], [46, 16, 9]]) {
      context.beginPath();
      context.ellipse(x, y, r * 1.2, r * 0.75, 0, 0, Math.PI * 2);
      context.fill();
    }
    texture.refresh();
    return key;
  }

  // Controls, best distance and the start prompt on a frosted panel at the bottom.
  private addInstructions(): void {
    const centerX = GAME_WIDTH / 2;
    const panel = this.add.graphics().setDepth(2500);
    panel.fillStyle(0x123a5c, 0.72);
    panel.fillRoundedRect(centerX - 230, 178, 460, 92, 16);
    const style = { fontFamily: 'monospace', fontSize: '15px', color: '#e9f4fa', fontStyle: 'bold' };
    this.add.text(centerX, 196, '←  →  esquiar     ESC / P  pausar', style).setOrigin(0.5).setDepth(2501);
    this.add.text(centerX, 218, 'Desvie de árvores e pedras. Use as rampas para saltar.', { ...style, fontSize: '13px', fontStyle: 'normal', color: '#bcd6e6' }).setOrigin(0.5).setDepth(2501);

    const best = createBestScoreStore().get();
    if (best > 0) {
      this.add.text(centerX, 240, `RECORDE  ${best} m`, { fontFamily: TITLE_FONT, fontSize: '18px', color: '#ffc46b' }).setOrigin(0.5).setDepth(2501);
    }
    const prompt = this.add.text(centerX, best > 0 ? 262 : 248, 'ESPAÇO PARA COMEÇAR', {
      fontFamily: TITLE_FONT, fontSize: best > 0 ? '20px' : '24px', color: '#ffffff', stroke: '#123a5c', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(2501);
    this.tweens.add({ targets: prompt, scale: 1.08, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }
}
