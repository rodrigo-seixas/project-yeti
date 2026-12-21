import Phaser from 'phaser';
import { playCapture, playCrash, playJumpLand, playJumpTakeoff, playYetiAlarm, playYetiTrip, playYetiWarning } from '../audio/sfx';
import { createBestScoreStore, type BestScoreStore } from '../game/bestScore';
import {
  openPauseMenu, pauseMenuStep, PAUSE_CONFIRM_OPTIONS, PAUSE_MENU_OPTIONS, type PauseInput, type PauseMenuState,
} from '../game/pauseMenu';
import {
  JUMP_AIR_MS,
  MIN_LANE_GAP,
  YETI_JUMP_PUSHBACK,
  YETI_MOUND_STALL_MS,
  YETI_TRIP_STUN_MS,
  canYetiTrip,
  downhillMultiplier,
  formatRunTime,
  isAirborne,
  isCollisionImmune,
  jumpHeight,
  nextRampAt,
  pickObstacleKind,
  pickRowLanes,
  type ObstacleKind,
  pixelsToMetres,
  yetiApproachSpeed,
  yetiYAfterTrip,
} from '../game/rules';
import { GAME_HEIGHT, GAME_WIDTH } from './shared';

const SLOPE_TOP_WIDTH = 410;
const SLOPE_BOTTOM_WIDTH = 900;
const SKIER_Y = 400;
const SKIER_SPEED = 300;
const DOWNHILL_SPEED = 245;
const SLOWDOWN_DURATION = 850;

// On-screen width of the straight skier sprite; all poses share this scale.
const SKIER_SPRITE_WIDTH = 44;

const YETI_SPRITE_WIDTH = 84;
// Time per running frame; two frames alternate to suggest a stride.
const YETI_STRIDE_MS = 160;
// The Yeti waits just below the screen; trips never push it further back than this.
const YETI_START_Y = GAME_HEIGHT + 46;
// How long the "YETI TROPEÇOU!" message stays on screen.
const YETI_TRIP_MESSAGE_MS = 1_100;

const OBSTACLE_INSET = 38;
// HUD text always draws above the world, which is depth-sorted by screen y.
// Run stats row (distance, time, best), top-left.
const STATS_X = 14;
const STATS_Y = 10;
const STATS_GAP = 22;
// Yeti alarm (#23): bottom-edge glow while the Yeti approaches from below the screen.
const ALARM_BAND_HEIGHT = 45;
const ALARM_CORNER_RADIUS = 130;
// A short alert: 4 quick blinks, each ALARM_BLINK_MS long.
const ALARM_BLINKS = 4;
const ALARM_BLINK_MS = 260;
const ALARM_VISIBLE_MARGIN = 20;
const HUD_DEPTH = 10_000;
// Sprite size and anchor per obstacle at the skier's row, close to the old graybox shapes.
// The anchor puts the model's base, not its centre, on the collision point.
const OBSTACLE_SPRITES: Record<ObstacleKind, { width: number; originY: number }> = {
  tree: { width: 52, originY: 0.8 },
  rock: { width: 58, originY: 0.7 },
  mound: { width: 68, originY: 0.6 },
};

// Ramps (spec 004): on-screen width at the skier's row, anchor and hit radius.
const RAMP_SPRITE = { width: 88, originY: 0.62 };
const RAMP_RADIUS = 35;
const RAMP_SPAWN_Y = -50;
// Obstacle rows spawned while a ramp is above this row avoid the ramp's lane.
const RAMP_CLEAR_ROWS_Y = RAMP_SPAWN_Y + 260;
const JUMP_MESSAGE_MS = 900;

interface Ramp {
  display: Phaser.GameObjects.Image;
  lane: number;
  baseScale: number;
}

// Scenery outside the slope (#33). Lanes are on the full slope width: |lane| > 1 is off the snow.
interface ScenerySprite {
  display: Phaser.GameObjects.Image;
  lane: number;
  baseScale: number;
  // Added to the screen-y depth: negative keeps flat things (snow tufts) under upright ones.
  depthBias: number;
}
const TUFT_SPAWN_MS = 140;
const LIFT_LANE = 1.38;
// Tower height (px at the skier's row) where the cables run, and the cable's sideways offset.
const LIFT_CABLE_HEIGHT = 56;
const LIFT_CABLE_LANE_OFFSET = 0.045;
const LIFT_TOWER_WIDTH = 40;
const LIFT_TOWER_SPAWN_MS = 2_600;
const LIFT_CHAIR_WIDTH = 30;
const LIFT_CHAIR_SPAWN_MS = 850;
// Chairs climb well below the skier's downhill speed (#41), so they drift slowly down the
// screen and never make the skier look slow.
const LIFT_CHAIR_SPEED = 120;
const LIFT_CHAIR_SPAWN_Y = -100;
const LIFT_DEPTH = 700;
const LODGE_LANE = -1.5;
const LODGE_WIDTH = 118;
const LODGE_FIRST_MS = 2_000;
const LODGE_INTERVAL_MS = 20_000;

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

export class RunScene extends Phaser.Scene {
  private skier!: Phaser.GameObjects.Image;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private distanceLabel!: Phaser.GameObjects.Text;
  private timeLabel!: Phaser.GameObjects.Text;
  private distance = 0;
  private snowLines: Phaser.GameObjects.Line[] = [];
  private obstacles: Obstacle[] = [];
  private ramps: Ramp[] = [];
  private nextRampAtMs = 0;
  // Run time (ms) when the current or last jump lands; 0 means no jump yet.
  private jumpEndsAt = 0;
  private wasAirborne = false;
  private jumpMessageUntil = 0;
  private skierShadow!: Phaser.GameObjects.Ellipse;
  private skierBaseScale = 1;
  private forest: ScenerySprite[] = [];
  private liftChairs: ScenerySprite[] = [];
  private nextLodgeAt = LODGE_FIRST_MS;
  private isRunning = true;
  private slowedUntil = 0;
  private statusLabel!: Phaser.GameObjects.Text;
  private chaseLabel!: Phaser.GameObjects.Text;
  // Red glow along the bottom edges that flashes while the Yeti is about to come on screen.
  private yetiAlarm!: Phaser.GameObjects.Image;
  private wasYetiComing = false;
  private alarmStartedAt = -Infinity;
  private yeti!: Phaser.GameObjects.Image;
  private yetiBaseScale = 1;
  private yetiState: YetiState = 'distant';
  // Run-clock times (ms) until which the Yeti is stunned, wobbling after a trip, and the trip message shows.
  private yetiStunnedUntil = 0;
  private yetiTrippedUntil = 0;
  private yetiTripMessageUntil = 0;
  // Run clock in ms: advances only while running and not paused, so pausing stops the timer,
  // the Yeti and the slowdown together.
  private runElapsed = 0;
  private isPaused = false;
  private bestStore!: BestScoreStore;
  private bestLabel!: Phaser.GameObjects.Text;
  private pauseOverlay!: Phaser.GameObjects.Container;
  private pauseKeys: Phaser.Input.Keyboard.Key[] = [];
  private pauseSelectKeys: Phaser.Input.Keyboard.Key[] = [];
  private pauseMenu: PauseMenuState = openPauseMenu();
  private pauseQuestion!: Phaser.GameObjects.Text;
  private pauseOptions: Phaser.GameObjects.Text[] = [];

  constructor() {
    super('run');
  }

  init(): void {
    // Phaser reuses this scene instance on restart, so run state must be reset here.
    this.distance = 0;
    this.snowLines = [];
    this.obstacles = [];
    this.ramps = [];
    this.nextRampAtMs = nextRampAt(null, Math.random);
    this.jumpEndsAt = 0;
    this.wasAirborne = false;
    this.jumpMessageUntil = 0;
    this.forest = [];
    this.liftChairs = [];
    this.nextLodgeAt = LODGE_FIRST_MS;
    this.isRunning = true;
    this.slowedUntil = 0;
    this.yetiState = 'distant';
    this.yetiStunnedUntil = 0;
    this.yetiTrippedUntil = 0;
    this.yetiTripMessageUntil = 0;
    this.wasYetiComing = false;
    this.alarmStartedAt = -Infinity;
    this.runElapsed = 0;
    this.isPaused = false;
  }

  create(): void {
    this.drawSlope();
    this.createSnowLines();

    this.skier = this.add.image(GAME_WIDTH / 2, SKIER_Y, 'skier-straight').setOrigin(0.5, 0.7).setDepth(SKIER_Y);
    this.skierBaseScale = SKIER_SPRITE_WIDTH / this.skier.width;
    this.skier.setScale(this.skierBaseScale);
    // Shadow on the snow under the skier, shown only while airborne.
    this.skierShadow = this.add.ellipse(GAME_WIDTH / 2, SKIER_Y + 4, 34, 10, 0x7f9fb5, 0.45).setDepth(SKIER_Y - 1).setVisible(false);

    this.cursors = this.input.keyboard!.createCursorKeys();
    // No HUD panels (#23): run stats sit in one compact row at the top left and the Yeti status
    // at the top right, with a light outline that keeps them readable on snow.
    const statStyle = {
      color: '#193547', fontFamily: 'monospace', fontSize: '15px', fontStyle: 'bold',
      stroke: '#f4f9fc', strokeThickness: 3,
    };
    this.distanceLabel = this.add.text(STATS_X, STATS_Y, 'DISTÂNCIA 0 m', statStyle).setDepth(HUD_DEPTH);
    this.timeLabel = this.add.text(STATS_X, STATS_Y, 'TEMPO 0:00.0', statStyle).setDepth(HUD_DEPTH);
    this.bestStore = createBestScoreStore();
    this.bestLabel = this.add.text(STATS_X, STATS_Y, `RECORDE ${this.bestStore.get()} m`, { ...statStyle, color: '#476b7d' }).setDepth(HUD_DEPTH);
    this.layoutStats();
    this.chaseLabel = this.add.text(GAME_WIDTH - STATS_X, STATS_Y, 'YETI DISTANTE', { ...statStyle, color: '#476b7d' })
      .setOrigin(1, 0).setDepth(HUD_DEPTH);
    this.statusLabel = this.add.text(GAME_WIDTH - STATS_X, STATS_Y + 24, '', { ...statStyle, fontSize: '17px', color: '#8d3d2d' })
      .setOrigin(1, 0).setDepth(HUD_DEPTH);
    this.yetiAlarm = this.add.image(0, 0, this.createAlarmTexture()).setOrigin(0, 0).setDepth(HUD_DEPTH - 1).setAlpha(0);
    this.yeti = this.add.image(GAME_WIDTH / 2, YETI_START_Y, 'yeti-run1').setOrigin(0.5, 0.6);
    this.yetiBaseScale = YETI_SPRITE_WIDTH / this.yeti.width;
    this.yeti.setVisible(false);
    this.time.paused = false;
    this.createPauseOverlay();
    this.pauseKeys = [Phaser.Input.Keyboard.KeyCodes.ESC, Phaser.Input.Keyboard.KeyCodes.P].map((code) => this.input.keyboard!.addKey(code));
    this.pauseSelectKeys = [Phaser.Input.Keyboard.KeyCodes.ENTER, Phaser.Input.Keyboard.KeyCodes.SPACE].map((code) => this.input.keyboard!.addKey(code));
    // Pause automatically when the player leaves the tab or window.
    const pauseOnBlur = () => this.setPaused(true);
    this.game.events.on(Phaser.Core.Events.BLUR, pauseOnBlur);
    this.game.events.on(Phaser.Core.Events.HIDDEN, pauseOnBlur);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off(Phaser.Core.Events.BLUR, pauseOnBlur);
      this.game.events.off(Phaser.Core.Events.HIDDEN, pauseOnBlur);
    });
    this.time.addEvent({ delay: 320, callback: this.spawnForest, callbackScope: this, loop: true });
    this.createScenery();
    this.time.addEvent({ delay: TUFT_SPAWN_MS, callback: this.spawnSnowTufts, callbackScope: this, loop: true });
    this.time.addEvent({ delay: LIFT_TOWER_SPAWN_MS, callback: () => this.spawnLiftTower(-80), loop: true });
    this.time.addEvent({ delay: LIFT_CHAIR_SPAWN_MS, callback: () => this.spawnLiftChair(LIFT_CHAIR_SPAWN_Y), loop: true });
    this.time.addEvent({ delay: 950, callback: this.spawnObstacle, callbackScope: this, loop: true });
  }

  update(_time: number, delta: number): void {
    if (!this.isRunning) {
      if (Phaser.Input.Keyboard.JustDown(this.cursors.space)) this.scene.restart();
      return;
    }
    const pausePressed = this.pauseKeys.some((key) => Phaser.Input.Keyboard.JustDown(key));
    if (this.isPaused) {
      // Read every key so none stays "just pressed" for a later frame.
      const selectPressed = this.pauseSelectKeys.map((key) => Phaser.Input.Keyboard.JustDown(key)).some(Boolean);
      const upPressed = Phaser.Input.Keyboard.JustDown(this.cursors.up);
      const downPressed = Phaser.Input.Keyboard.JustDown(this.cursors.down);
      if (pausePressed) this.handlePauseInput('back');
      else if (selectPressed) this.handlePauseInput('select');
      else if (upPressed) this.handlePauseInput('up');
      else if (downPressed) this.handlePauseInput('down');
      return;
    }
    if (pausePressed) {
      this.setPaused(true);
      return;
    }

    // Cap the step so a long frame (e.g. after a hitch) cannot teleport the world.
    const frameMs = Math.min(delta, 100);
    this.runElapsed += frameMs;
    const step = frameMs / 1000;
    const direction = Number(this.cursors.right.isDown) - Number(this.cursors.left.isDown);
    const airborne = isAirborne(this.runElapsed, this.jumpEndsAt);
    // A mound can't slow a skier in the air.
    const isSlowed = !airborne && this.runElapsed < this.slowedUntil;
    const steerMultiplier = isSlowed ? downhillMultiplier(true, false) : 1;
    this.skier.x = Phaser.Math.Clamp(this.skier.x + direction * SKIER_SPEED * steerMultiplier * step, this.slopeLeftAt(SKIER_Y, 20), this.slopeRightAt(SKIER_Y, 20));
    this.skier.setTexture(direction < 0 ? 'skier-left' : direction > 0 ? 'skier-right' : 'skier-straight');
    this.updateJumpLook(airborne);

    const downhillAmount = DOWNHILL_SPEED * downhillMultiplier(isSlowed, airborne) * step;
    this.distance += downhillAmount;
    this.distanceLabel.setText(`DISTÂNCIA ${pixelsToMetres(this.distance)} m`);
    this.timeLabel.setText(`TEMPO ${formatRunTime(this.runElapsed)}`);
    this.layoutStats();
    if (this.runElapsed < this.yetiTripMessageUntil) this.statusLabel.setText('YETI TROPEÇOU!').setColor('#2f6b4f');
    else if (this.runElapsed < this.jumpMessageUntil) this.statusLabel.setText('SALTO!').setColor('#2f6b8f');
    else this.statusLabel.setText(isSlowed ? 'NEVE PESADA' : '').setColor('#8d3d2d');
    this.moveSnowLines(downhillAmount);
    this.moveForest(downhillAmount);
    this.moveLiftChairs(downhillAmount, step);
    if (this.isRunning && this.runElapsed >= this.nextLodgeAt) {
      this.spawnLodge();
      this.nextLodgeAt += LODGE_INTERVAL_MS;
    }
    this.moveObstacles(downhillAmount);
    this.moveRamps(downhillAmount);
    if (!this.isRunning) return;
    if (this.runElapsed >= this.nextRampAtMs) {
      this.spawnRamp();
      this.nextRampAtMs = nextRampAt(this.nextRampAtMs, Math.random);
    }
    this.updateYeti(step, isSlowed, airborne);
    this.updateYetiAlarm();
  }

  // Places distance, time and best side by side; widths change as the numbers grow.
  private layoutStats(): void {
    this.timeLabel.x = this.distanceLabel.x + this.distanceLabel.width + STATS_GAP;
    this.bestLabel.x = this.timeLabel.x + this.timeLabel.width + STATS_GAP;
  }

  // A short alert (4 quick blinks and a double siren) when the Yeti first starts closing in
  // from below the screen.
  private updateYetiAlarm(): void {
    const isComing = this.yeti.visible && this.yeti.y > GAME_HEIGHT - ALARM_VISIBLE_MARGIN;
    // Only once per run, when the Yeti first shows up: repeating it after trips got in the way.
    if (isComing && !this.wasYetiComing && this.alarmStartedAt === -Infinity) {
      this.alarmStartedAt = this.runElapsed;
      this.playSound(playYetiAlarm);
    }
    this.wasYetiComing = isComing;

    const sinceStart = this.runElapsed - this.alarmStartedAt;
    if (sinceStart >= ALARM_BLINKS * ALARM_BLINK_MS) {
      this.yetiAlarm.setAlpha(0);
      return;
    }
    // Each blink fades in and out once (a half sine wave).
    const phase = (sinceStart % ALARM_BLINK_MS) / ALARM_BLINK_MS;
    this.yetiAlarm.setAlpha(Math.sin(phase * Math.PI) * 0.9);
  }

  // Draws the alarm once: a red band fading up from the bottom edge, stronger in both corners.
  private createAlarmTexture(): string {
    const key = 'yeti-alarm';
    if (this.textures.exists(key)) return key;
    const texture = this.textures.createCanvas(key, GAME_WIDTH, GAME_HEIGHT)!;
    const context = texture.getContext();
    const band = context.createLinearGradient(0, GAME_HEIGHT, 0, GAME_HEIGHT - ALARM_BAND_HEIGHT);
    band.addColorStop(0, 'rgba(214, 48, 36, 0.75)');
    band.addColorStop(1, 'rgba(214, 48, 36, 0)');
    context.fillStyle = band;
    context.fillRect(0, GAME_HEIGHT - ALARM_BAND_HEIGHT, GAME_WIDTH, ALARM_BAND_HEIGHT);
    for (const cornerX of [0, GAME_WIDTH]) {
      const corner = context.createRadialGradient(cornerX, GAME_HEIGHT, 0, cornerX, GAME_HEIGHT, ALARM_CORNER_RADIUS);
      corner.addColorStop(0, 'rgba(214, 48, 36, 0.85)');
      corner.addColorStop(1, 'rgba(214, 48, 36, 0)');
      context.fillStyle = corner;
      context.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }
    texture.refresh();
    return key;
  }

  private setPaused(paused: boolean): void {
    if (!this.isRunning || this.isPaused === paused) return;
    this.isPaused = paused;
    // Stops the spawn timers too.
    this.time.paused = paused;
    if (paused) {
      this.pauseMenu = openPauseMenu();
      this.renderPauseMenu();
    }
    this.pauseOverlay.setVisible(paused);
  }

  private handlePauseInput(input: PauseInput): void {
    const { state, action } = pauseMenuStep(this.pauseMenu, input);
    if (action === 'resume') {
      this.setPaused(false);
      return;
    }
    if (action === 'exit') {
      // Leaving abandons the run: it does not count towards the record.
      this.time.paused = false;
      this.scene.start('start');
      return;
    }
    this.pauseMenu = state;
    this.renderPauseMenu();
  }

  private createPauseOverlay(): void {
    const x = GAME_WIDTH / 2;
    const y = GAME_HEIGHT / 2;
    const shade = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x193547, 0.55).setOrigin(0, 0);
    const title = this.add.text(x, y - 110, 'PAUSADO', {
      color: '#ffffff', fontFamily: 'monospace', fontSize: '44px', fontStyle: 'bold',
    }).setOrigin(0.5);
    this.pauseQuestion = this.add.text(x, y - 56, '', {
      color: '#e8f1f6', fontFamily: 'monospace', fontSize: '17px', align: 'center',
    }).setOrigin(0.5);
    this.pauseOptions = [0, 1].map((index) => {
      const option = this.add.text(x, y + index * 52, '', {
        fontFamily: 'monospace', fontSize: '24px', fontStyle: 'bold', padding: { x: 18, y: 8 },
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });
      // Mouse works too: hover highlights, click chooses.
      option.on('pointerover', () => {
        if (this.pauseMenu.selected === index) return;
        this.pauseMenu = { ...this.pauseMenu, selected: index };
        this.renderPauseMenu();
      });
      option.on('pointerdown', () => {
        this.pauseMenu = { ...this.pauseMenu, selected: index };
        this.handlePauseInput('select');
      });
      return option;
    });
    const hint = this.add.text(x, y + 130, '↑ ↓ escolher   ENTER confirmar   ESC continuar', {
      color: '#c9dce7', fontFamily: 'monospace', fontSize: '15px',
    }).setOrigin(0.5);
    this.pauseOverlay = this.add.container(0, 0, [shade, title, this.pauseQuestion, ...this.pauseOptions, hint])
      .setDepth(HUD_DEPTH + 10).setVisible(false);
  }

  private renderPauseMenu(): void {
    const confirming = this.pauseMenu.screen === 'confirm';
    this.pauseQuestion.setText(confirming ? 'Sair da corrida?\nEsta distância não conta para o recorde.' : '');
    const labels = confirming ? PAUSE_CONFIRM_OPTIONS : PAUSE_MENU_OPTIONS;
    this.pauseOptions.forEach((option, index) => {
      const isSelected = index === this.pauseMenu.selected;
      option.setText(isSelected ? `▶ ${labels[index]} ◀` : labels[index]);
      option.setColor(isSelected ? '#193547' : '#e8f1f6');
      option.setBackgroundColor(isSelected ? '#f4f9fc' : 'rgba(0,0,0,0)');
    });
  }

  private drawSlope(): void {
    // Draw the slope from the same widths used for steering limits, so the visible snow matches the playable area.
    // Horizontal bands fade from a hazy blue far away to bright white near the camera (atmospheric depth).
    const slope = this.add.graphics();
    const bands = 24;
    const far = Phaser.Display.Color.ValueToColor(0xdde9f1);
    const near = Phaser.Display.Color.ValueToColor(0xfbfdff);
    for (let band = 0; band < bands; band += 1) {
      const top = (band / bands) * GAME_HEIGHT;
      const bottom = ((band + 1) / bands) * GAME_HEIGHT;
      const mix = Phaser.Display.Color.Interpolate.ColorWithColor(far, near, bands - 1, band);
      slope.fillStyle(Phaser.Display.Color.GetColor(mix.r, mix.g, mix.b));
      slope.fillPoints([
        new Phaser.Math.Vector2(this.slopeLeftAt(top, 0), top),
        new Phaser.Math.Vector2(this.slopeRightAt(top, 0), top),
        new Phaser.Math.Vector2(this.slopeRightAt(bottom, 0), bottom + 1),
        new Phaser.Math.Vector2(this.slopeLeftAt(bottom, 0), bottom + 1),
      ], true);
    }
    // Soft snowbanks along the edges instead of a hard line.
    const topLeft = this.slopeLeftAt(0, 0);
    const topRight = this.slopeRightAt(0, 0);
    const bottomLeft = this.slopeLeftAt(GAME_HEIGHT, 0);
    const bottomRight = this.slopeRightAt(GAME_HEIGHT, 0);
    slope.lineStyle(12, 0xc9dce7, 0.9);
    slope.lineBetween(topLeft, 0, bottomLeft, GAME_HEIGHT);
    slope.lineBetween(topRight, 0, bottomRight, GAME_HEIGHT);
    slope.lineStyle(3, 0x9bbdca);
    slope.lineBetween(topLeft - 6, 0, bottomLeft - 6, GAME_HEIGHT);
    slope.lineBetween(topRight + 6, 0, bottomRight + 6, GAME_HEIGHT);
  }

  /** Decorative pines outside the slope: no collision, they only add depth and speed. */
  private spawnForest(): void {
    if (!this.isRunning) return;
    for (const side of [-1, 1]) {
      // Keep a clearing around a fresh lodge, so trees don't grow through it.
      if (side < 0 && this.forest.some((item) => item.display.texture.key === 'lodge' && item.display.y < 80)) continue;
      // Lane here is measured on the full slope width, so |lane| > 1.15 is always off the snow.
      const lane = side * Phaser.Math.FloatBetween(1.15, 2.1);
      const y = -60;
      // Muted, hazy tint keeps scenery visually apart from the obstacles that end a run.
      const tree = this.add.image(this.forestX(lane, y), y, 'tree').setOrigin(0.5, 0.8).setTint(0x7d95a3).setAlpha(0.75);
      this.forest.push({ display: tree, lane, baseScale: (OBSTACLE_SPRITES.tree.width * Phaser.Math.FloatBetween(0.8, 1.2)) / tree.width, depthBias: 0 });
    }
  }

  // Sets up the off-slope scenery present from the first frame: fluffy snow, lift cables,
  // towers and chairs already spread along the line.
  private createScenery(): void {
    this.createSnowTuftTexture();
    for (let y = -40; y < GAME_HEIGHT + 40; y += 30) this.spawnSnowTufts(y);
    this.drawLiftCables();
    for (let y = -80; y < GAME_HEIGHT + 80; y += LIFT_TOWER_SPAWN_MS / 1000 * DOWNHILL_SPEED * 0.6) this.spawnLiftTower(y);
    for (let y = -60; y < GAME_HEIGHT + 80; y += 105) this.spawnLiftChair(y);
  }

  // A soft lump of powder: white bumps over a pale blue shadow, drawn once.
  private createSnowTuftTexture(): void {
    if (this.textures.exists('snow-tuft')) return;
    const texture = this.textures.createCanvas('snow-tuft', 64, 28)!;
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
  }

  /** Fluffy powder outside the slope: small lumps that scroll with the scenery. */
  private spawnSnowTufts(y = -40): void {
    if (!this.isRunning) return;
    for (const side of [-1, 1]) {
      const lane = side * Phaser.Math.FloatBetween(1.06, 2.4);
      const tuft = this.add.image(this.forestX(lane, y), y, 'snow-tuft').setOrigin(0.5, 0.7).setAlpha(Phaser.Math.FloatBetween(0.7, 1));
      this.forest.push({ display: tuft, lane, baseScale: Phaser.Math.FloatBetween(0.5, 1.1), depthBias: -1_000 });
    }
  }

  // The two lift cables follow the slope's perspective, so they are straight lines.
  private drawLiftCables(): void {
    const cables = this.add.graphics().setDepth(LIFT_DEPTH - 1);
    cables.lineStyle(1.5, 0x4a5a66, 0.8);
    for (const offset of [-LIFT_CABLE_LANE_OFFSET, LIFT_CABLE_LANE_OFFSET]) {
      const [top, bottom] = [-120, GAME_HEIGHT + 120].map((y) => this.liftCablePoint(LIFT_LANE + offset, y));
      cables.lineBetween(top.x, top.y, bottom.x, bottom.y);
    }
  }

  /** Screen point of a lift cable above ground row `groundY`. */
  private liftCablePoint(lane: number, groundY: number): Phaser.Math.Vector2 {
    return new Phaser.Math.Vector2(this.forestX(lane, groundY), groundY - LIFT_CABLE_HEIGHT * this.depthScaleAt(groundY));
  }

  private spawnLiftTower(y: number): void {
    if (!this.isRunning) return;
    const tower = this.add.image(this.forestX(LIFT_LANE, y), y, 'lift-tower').setOrigin(0.5, 0.97);
    this.forest.push({ display: tower, lane: LIFT_LANE, baseScale: LIFT_TOWER_WIDTH / tower.width, depthBias: 0 });
  }

  private spawnLiftChair(groundY: number): void {
    if (!this.isRunning) return;
    const chair = this.add.image(0, 0, 'lift-chair').setOrigin(0.5, 0.05).setDepth(LIFT_DEPTH);
    chair.setData('groundY', groundY);
    this.liftChairs.push({ display: chair, lane: LIFT_LANE + LIFT_CABLE_LANE_OFFSET, baseScale: LIFT_CHAIR_WIDTH / chair.width, depthBias: 0 });
    this.placeLiftChair(this.liftChairs[this.liftChairs.length - 1]);
  }

  private placeLiftChair(chair: ScenerySprite): void {
    const groundY = chair.display.getData('groundY') as number;
    const point = this.liftCablePoint(chair.lane, groundY);
    chair.display.setPosition(point.x, point.y).setScale(this.depthScaleAt(groundY) * chair.baseScale);
  }

  /** Chairs ride up the cable while the world scrolls down. */
  private moveLiftChairs(amount: number, step: number): void {
    this.liftChairs = this.liftChairs.filter((chair) => {
      const groundY = chair.display.getData('groundY') as number;
      const next = groundY + (amount - LIFT_CHAIR_SPEED * step) * this.depthScaleAt(groundY);
      // Chairs normally drift down; on a mound slowdown they can creep up, so drop them past either edge.
      if (next > GAME_HEIGHT + 140 || next < -200) {
        chair.display.destroy();
        return false;
      }
      chair.display.setData('groundY', next);
      this.placeLiftChair(chair);
      return true;
    });
  }

  /** A log lodge on the left, like a ski station, every LODGE_INTERVAL_MS. */
  private spawnLodge(): void {
    const y = -70;
    // Clear the trees already standing where the lodge goes.
    this.forest = this.forest.filter((item) => {
      const inClearing = item.display.texture.key === 'tree' && item.lane < -1.05 && item.lane > -2 && Math.abs(item.display.y - y) < 110;
      if (inClearing) item.display.destroy();
      return !inClearing;
    });
    const lodge = this.add.image(this.forestX(LODGE_LANE, y), y, 'lodge').setOrigin(0.5, 0.8);
    this.forest.push({ display: lodge, lane: LODGE_LANE, baseScale: LODGE_WIDTH / lodge.width, depthBias: 0 });
  }

  private forestX(lane: number, y: number): number {
    return GAME_WIDTH / 2 + lane * this.slopeHalfWidthAt(y);
  }

  private moveForest(amount: number): void {
    this.forest = this.forest.filter((tree) => {
      tree.display.y += amount * this.depthScaleAt(tree.display.y);
      if (tree.display.y > GAME_HEIGHT + 80) {
        tree.display.destroy();
        return false;
      }
      tree.display.x = this.forestX(tree.lane, tree.display.y);
      tree.display.setScale(this.depthScaleAt(tree.display.y) * tree.baseScale).setDepth(tree.display.y + tree.depthBias);
      return true;
    });
  }

  private createSnowLines(): void {
    for (let index = 0; index < 12; index += 1) {
      const line = this.add.line(0, 0, 0, 0, 0, 0xbed6e1, 0.4).setLineWidth(2);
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
    // Keep new obstacles out of the lane of a ramp still near the top (#41): ramps move slowly
    // there, so the next row could otherwise land right on one.
    const rampLanes = this.ramps.filter((ramp) => ramp.display.y < RAMP_CLEAR_ROWS_Y).map((ramp) => ramp.lane);
    const lanes = pickRowLanes(Math.random).filter((lane) => rampLanes.every((rampLane) => Math.abs(rampLane - lane) >= MIN_LANE_GAP));

    for (const lane of lanes) {
      const kind = pickObstacleKind(Math.random);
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

  private moveObstacles(amount: number): void {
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

      // Only a Yeti the player can see trips, so trips read as the player's doing.
      if (this.isRunning && this.yeti.visible && this.yeti.y < GAME_HEIGHT) this.checkYetiTrip(obstacle);

      if (isCollisionImmune(this.runElapsed, this.jumpEndsAt)) return true;
      const isColliding = Phaser.Math.Distance.Between(this.skier.x, SKIER_Y, obstacle.display.x, obstacle.display.y) < obstacle.radius * this.depthScaleAt(obstacle.display.y) + 15;
      if (!isColliding) return true;

      if (obstacle.kind === 'mound') {
        this.slowedUntil = Math.max(this.slowedUntil, this.runElapsed + SLOWDOWN_DURATION);
        obstacle.display.destroy();
        return false;
      }

      this.playSound(playCrash);
      this.endRun('crash');
      return true;
    });
  }

  // Spec 004: a ramp gets its own lane, clear of the obstacles near the top of the slope.
  private spawnRamp(): void {
    const nearbyLanes = this.obstacles.filter((obstacle) => obstacle.display.y < RAMP_SPAWN_Y + 140).map((obstacle) => obstacle.lane);
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const lane = Phaser.Math.FloatBetween(-0.9, 0.9);
      if (nearbyLanes.some((other) => Math.abs(other - lane) < MIN_LANE_GAP)) continue;
      const display = this.add.image(this.laneToX(lane, RAMP_SPAWN_Y), RAMP_SPAWN_Y, 'ramp').setOrigin(0.5, RAMP_SPRITE.originY);
      this.ramps.push({ display, lane, baseScale: RAMP_SPRITE.width / display.width });
      return;
    }
    // No clear lane this time: skip it rather than block the skier.
  }

  private moveRamps(amount: number): void {
    for (const ramp of this.ramps) {
      ramp.display.y += amount * this.depthScaleAt(ramp.display.y);
      ramp.display.x = this.laneToX(ramp.lane, ramp.display.y);
      ramp.display.setScale(this.depthScaleAt(ramp.display.y) * ramp.baseScale);
      // Ramps lie flat on the snow, so they draw just behind anything at the same row.
      ramp.display.setDepth(ramp.display.y - 30);
    }
    this.ramps = this.ramps.filter((ramp) => {
      if (ramp.display.y > GAME_HEIGHT + 60) {
        ramp.display.destroy();
        return false;
      }
      if (!this.isRunning || isAirborne(this.runElapsed, this.jumpEndsAt)) return true;
      const reach = RAMP_RADIUS * this.depthScaleAt(ramp.display.y) + 10;
      if (Phaser.Math.Distance.Between(this.skier.x, SKIER_Y, ramp.display.x, ramp.display.y) < reach) this.startJump();
      return true;
    });
  }

  private startJump(): void {
    this.jumpEndsAt = this.runElapsed + JUMP_AIR_MS;
    this.jumpMessageUntil = this.runElapsed + JUMP_MESSAGE_MS;
    this.slowedUntil = 0;
    if (this.yeti.visible) this.yeti.y = yetiYAfterTrip(this.yeti.y, YETI_START_Y, YETI_JUMP_PUSHBACK);
    this.playSound(playJumpTakeoff);
  }

  // Lifts the skier along the jump arc, with a shadow left on the snow; thud on landing.
  private updateJumpLook(airborne: boolean): void {
    const lift = jumpHeight(this.runElapsed, this.jumpEndsAt);
    this.skier.y = SKIER_Y - lift;
    this.skier.setScale(this.skierBaseScale * (1 + lift / 240));
    this.skier.setDepth(SKIER_Y + (airborne ? 200 : 0));
    this.skierShadow.setVisible(airborne).setPosition(this.skier.x, SKIER_Y + 4).setScale(1 - lift / 120);
    if (this.wasAirborne && !airborne) this.playSound(playJumpLand);
    this.wasAirborne = airborne;
  }

  // Spec 003: an obstacle that reaches the Yeti's row trips it (tree, rock) or stalls it (mound).
  private checkYetiTrip(obstacle: Obstacle): void {
    if (!canYetiTrip(this.runElapsed, this.yetiStunnedUntil)) return;
    const reach = obstacle.radius * this.depthScaleAt(obstacle.display.y) + 18;
    if (Phaser.Math.Distance.Between(this.yeti.x, this.yeti.y, obstacle.display.x, obstacle.display.y) >= reach) return;

    if (obstacle.kind === 'mound') {
      this.yetiStunnedUntil = this.runElapsed + YETI_MOUND_STALL_MS;
      return;
    }
    this.yetiStunnedUntil = this.runElapsed + YETI_TRIP_STUN_MS;
    this.yetiTrippedUntil = this.yetiStunnedUntil;
    this.yetiTripMessageUntil = this.runElapsed + YETI_TRIP_MESSAGE_MS;
    this.yeti.y = yetiYAfterTrip(this.yeti.y, YETI_START_Y);
    this.playSound(playYetiTrip);
  }

  private endRun(cause: 'crash' | 'caught'): void {
    this.isRunning = false;
    this.time.paused = true;
    this.statusLabel.setText('');
    this.yetiAlarm.setAlpha(0);
    this.skier.setTexture('skier-crashed');
    const distance = pixelsToMetres(this.distance);
    const { best, isNewRecord } = this.bestStore.submit(distance);
    this.bestLabel.setText(`RECORDE ${best} m`);
    this.layoutStats();
    this.showEndOverlay(cause, distance, best, isNewRecord);
  }

  private showEndOverlay(cause: 'crash' | 'caught', distance: number, best: number, isNewRecord: boolean): void {
    const panelWidth = 440;
    const panelHeight = 250;
    const x = GAME_WIDTH / 2;
    const y = GAME_HEIGHT / 2 - 20;
    const text = (offsetY: number, value: string, size: number, color: string, bold = true) =>
      this.add.text(x, y + offsetY, value, {
        color, fontFamily: 'monospace', fontSize: `${size}px`, fontStyle: bold ? 'bold' : 'normal',
      }).setOrigin(0.5);
    const items: Phaser.GameObjects.GameObject[] = [
      this.add.rectangle(x, y, panelWidth, panelHeight, 0xf4f9fc, 0.95).setStrokeStyle(3, 0x9bbdca),
      text(-90, cause === 'caught' ? 'O YETI PEGOU VOCÊ' : 'VOCÊ BATEU!', 30, '#8d3d2d'),
      text(-38, `DISTÂNCIA  ${distance} m`, 24, '#193547'),
      text(-4, `TEMPO  ${formatRunTime(this.runElapsed)}`, 20, '#193547'),
      text(30, `RECORDE  ${best} m`, 20, '#476b7d'),
      text(92, 'ESPAÇO para jogar de novo', 18, '#476b7d', false),
    ];
    if (isNewRecord) items.push(text(62, 'NOVO RECORDE!', 18, '#d0661f'));
    this.add.container(0, 0, items).setDepth(HUD_DEPTH + 10);
  }

  private updateYeti(step: number, isSkierSlowed: boolean, isSkierAirborne: boolean): void {
    const isTripped = this.runElapsed < this.yetiTrippedUntil;
    const isStunned = this.runElapsed < this.yetiStunnedUntil;
    if (this.yeti.visible && isTripped) {
      // Tripped: the Yeti stumbles in place, wobbling, instead of running.
      this.yeti.setAngle(Math.sin(this.runElapsed / 45) * 14);
      this.yeti.setDepth(this.yeti.y);
      this.yeti.setScale(this.yetiBaseScale * this.depthScaleAt(this.yeti.y));
      this.yeti.setTexture('yeti-run1');
      return;
    }
    this.yeti.setAngle(0);
    if (this.yeti.visible && isStunned) return;

    // The Yeti can't gain on a skier in the air.
    const approachSpeed = yetiApproachSpeed(this.runElapsed, isSkierSlowed, isStunned || isSkierAirborne);
    if (approachSpeed === 0) return;

    this.yeti.setVisible(true);
    this.yeti.y -= approachSpeed * step;
    this.yeti.setDepth(this.yeti.y);
    // Closer to the camera means bigger: the Yeti shrinks to normal size as it reaches the skier's row.
    this.yeti.setScale(this.yetiBaseScale * this.depthScaleAt(this.yeti.y));
    this.yeti.setTexture(Math.floor(this.runElapsed / YETI_STRIDE_MS) % 2 === 0 ? 'yeti-run1' : 'yeti-run2');
    this.yeti.x = Phaser.Math.Linear(this.yeti.x, this.skier.x, Math.min(step * 1.8, 1));

    if (this.yeti.y > SKIER_Y + 108) {
      this.yetiState = 'approaching';
      this.chaseLabel.setText('YETI APROXIMANDO').setColor('#476b7d');
    } else {
      if (this.yetiState !== 'pursuing') this.playSound(playYetiWarning);
      this.yetiState = 'pursuing';
      this.chaseLabel.setText('YETI EM PERSEGUIÇÃO').setColor('#8d3d2d');
    }

    if (this.yetiState === 'pursuing' && Phaser.Math.Distance.Between(this.skier.x, SKIER_Y, this.yeti.x, this.yeti.y) < 47) {
      this.yeti.setTexture('yeti-catch');
      this.playSound(playCapture);
      this.endRun('caught');
    }
  }

  private playSound(sound: (context: AudioContext) => void): void {
    // Web Audio only: browsers without it (or a locked context) simply stay silent.
    const manager = this.sound as Phaser.Sound.WebAudioSoundManager;
    if (manager.context && manager.context.state === 'running') sound(manager.context);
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
