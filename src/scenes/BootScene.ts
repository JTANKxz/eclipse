import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    this.load.image('eclipse-cover', '/assets/art/eclipse-cover.jpg');
    // Mobile HUD artwork: custom amethyst-and-gold touch controls.
    this.load.image('mobile-joystick-base', '/assets/art/mobile-joystick-base.svg');
    this.load.image('mobile-joystick-knob', '/assets/art/mobile-joystick-knob.svg');
    this.load.image('mobile-button-interact', '/assets/art/mobile-button-interact.svg');
    this.load.image('mobile-button-reality', '/assets/art/mobile-button-reality.svg');

    // Spritesheets
    this.load.spritesheet('hero-walk', '/assets/art/hero_sheet.png', { frameWidth: 56, frameHeight: 88 });
    this.load.spritesheet('elias-walk', '/assets/art/elias_sheet.png', { frameWidth: 58, frameHeight: 92 });
    this.load.spritesheet('nemo-float', '/assets/art/nemo_sheet.png', { frameWidth: 44, frameHeight: 76 });
    this.load.spritesheet('lyra-walk', '/assets/art/lyra_sheet.png', { frameWidth: 50, frameHeight: 76 });
    this.load.spritesheet('tiles', '/assets/art/tileset.png', { frameWidth: 64, frameHeight: 64 });

    // Structures & Buildings
    this.load.image('house', '/assets/art/house.png');
    this.load.image('sanctuary_gate', '/assets/art/sanctuary_gate.png');
    this.load.image('ancient_arch', '/assets/art/ancient_arch.png');
    this.load.image('crystal_altar', '/assets/art/crystal_altar.png');
    this.load.image('market_stall', '/assets/art/market_stall.png');
    this.load.image('lantern_post', '/assets/art/lantern_post.png');
    this.load.image('lantern_post_alt', '/assets/art/lantern_post_alt.png');
    this.load.image('broken_pillar', '/assets/art/broken_pillar.png');
    this.load.image('stone_pillar', '/assets/art/stone_pillar.png');
    this.load.image('banner_purple', '/assets/art/banner_purple.png');
    this.load.image('banner_sun', '/assets/art/banner_sun.png');
    this.load.image('banner_small', '/assets/art/banner_small.png');
    this.load.image('obelisk_cyan', '/assets/art/obelisk_cyan.png');
    this.load.image('pedestal_blue', '/assets/art/pedestal_blue.png');
    this.load.image('cart', '/assets/art/cart.png');
    this.load.image('fence', '/assets/art/fence.png');
    this.load.image('bench', '/assets/art/bench.png');
    this.load.image('signpost', '/assets/art/signpost.png');
    this.load.image('barrel_large', '/assets/art/barrel_large.png');
    this.load.image('barrel_small', '/assets/art/barrel_small.png');
    this.load.image('crate_large', '/assets/art/crate_large.png');
    this.load.image('crate_small', '/assets/art/crate_small.png');
    this.load.image('sack', '/assets/art/sack.png');

    // Trees & Nature
    this.load.image('tree_large_1', '/assets/art/tree_large_1.png');
    this.load.image('tree_large_2', '/assets/art/tree_large_2.png');
    this.load.image('tree_large_3', '/assets/art/tree_large_3.png');
    this.load.image('tree_small_1', '/assets/art/tree_small_1.png');
    this.load.image('tree_small_2', '/assets/art/tree_small_2.png');
    this.load.image('tree_stump', '/assets/art/tree_stump.png');
    this.load.image('bush_pink', '/assets/art/bush_pink.png');
    this.load.image('bush_blue', '/assets/art/bush_blue.png');
    this.load.image('bush_flowers_1', '/assets/art/bush_flowers_1.png');
    this.load.image('bush_flowers_2', '/assets/art/bush_flowers_2.png');
    this.load.image('bush_small', '/assets/art/bush_small.png');
    this.load.image('rock_mossy', '/assets/art/rock_mossy.png');
    this.load.image('rock_small', '/assets/art/rock_small.png');

    // Tiles
    for (let i = 0; i < 12; i++) {
      this.load.image(`tile_${i}`, `/assets/art/tile_${i}.png`);
    }
  }

  create() {
    // Hero 4-direction walk animations
    // Row 0: Down (frames 0-3)
    this.anims.create({
      key: 'hero-down',
      frames: this.anims.generateFrameNumbers('hero-walk', { start: 0, end: 3 }),
      frameRate: 7,
      repeat: -1,
    });
    // Row 1: Left (frames 4-7)
    this.anims.create({
      key: 'hero-left',
      frames: this.anims.generateFrameNumbers('hero-walk', { start: 4, end: 7 }),
      frameRate: 7,
      repeat: -1,
    });
    // Row 2: Right (frames 8-11)
    this.anims.create({
      key: 'hero-right',
      frames: this.anims.generateFrameNumbers('hero-walk', { start: 8, end: 11 }),
      frameRate: 7,
      repeat: -1,
    });
    // Row 3: Up (frames 12-15)
    this.anims.create({
      key: 'hero-up',
      frames: this.anims.generateFrameNumbers('hero-walk', { start: 12, end: 15 }),
      frameRate: 7,
      repeat: -1,
    });

    // NEMO floating animation
    this.anims.create({
      key: 'nemo-float-anim',
      frames: this.anims.generateFrameNumbers('nemo-float', { start: 0, end: 5 }),
      frameRate: 5,
      repeat: -1,
    });

    // Elias Idle/Walk
    this.anims.create({
      key: 'elias-idle-down',
      frames: this.anims.generateFrameNumbers('elias-walk', { start: 0, end: 2 }),
      frameRate: 3,
      repeat: -1,
    });

    // Lyra Idle/Walk
    this.anims.create({
      key: 'lyra-idle-down',
      frames: this.anims.generateFrameNumbers('lyra-walk', { start: 0, end: 1 }),
      frameRate: 2,
      repeat: -1,
    });

    this.scene.start('MenuScene');
  }
}
