import Phaser from 'phaser';
import { state } from '../systems/GameState';
import { SaveSystem } from '../systems/SaveSystem';
import { sound } from '../systems/SoundSystem';
import { HUD } from '../ui/HUD';
import { DialogueBox } from '../ui/DialogueBox';
import { InventoryModal } from '../ui/InventoryModal';
import { JournalModal } from '../ui/JournalModal';
import { PauseModal } from '../ui/PauseModal';
import { QuestCompass, CompassTarget } from '../ui/QuestCompass';
import { QUESTS } from '../data/quests';
import { isMobileDevice } from '../systems/MobileDisplay';

interface Interactable {
  x: number;
  y: number;
  radius: number;
  name: string;
  actionName: string;
  reality?: 'living' | 'remembered' | 'both';
  onInteract: () => void;
}

export class WorldScene extends Phaser.Scene {
  // Player & Companion
  private player!: Phaser.Physics.Arcade.Sprite;
  private nemo!: Phaser.GameObjects.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;

  // Collision groups
  private walls!: Phaser.Physics.Arcade.StaticGroup;
  private bridgeCollider!: Phaser.GameObjects.Rectangle;
  private sanctuaryCollider!: Phaser.GameObjects.Rectangle;

  // Visuals & Realities
  private realmOverlay!: Phaser.GameObjects.Rectangle;
  private spectralBridgeGraphics!: Phaser.GameObjects.Graphics;
  private sanctuaryRuneGraphics!: Phaser.GameObjects.Graphics;
  private memoryFragmentSprite!: Phaser.GameObjects.Sprite;
  private medallionSprite!: Phaser.GameObjects.Arc;
  private shard1Sprite!: Phaser.GameObjects.Arc;
  private shard2Sprite!: Phaser.GameObjects.Arc;

  // NPCs
  private eliasSprite!: Phaser.GameObjects.Sprite;
  private lyraSprite!: Phaser.GameObjects.Sprite;

  // UI Systems
  private hud!: HUD;
  private dialogueBox!: DialogueBox;
  private inventoryModal!: InventoryModal;
  private journalModal!: JournalModal;
  private pauseModal!: PauseModal;
  private questCompass!: QuestCompass;

  // Gameplay state
  private interactables: Interactable[] = [];
  private nearestTarget: Interactable | null = null;
  private facingDir: 'down' | 'left' | 'right' | 'up' = 'down';
  private stepDistance = 0;
  private currentCompassTarget: CompassTarget | null = null;
  private touchMoveX = 0;
  private touchMoveY = 0;
  private touchControls: Phaser.GameObjects.Container | null = null;
  private touchInteractButton: Phaser.GameObjects.Image | null = null;
  private touchInteractLabel: Phaser.GameObjects.Text | null = null;
  private nemoSelected = false;

  constructor() {
    super('WorldScene');
  }

  create() {
    const worldW = 2560;
    const worldH = 1920;
    this.physics.world.setBounds(0, 0, worldW, worldH);

    // 1. Build Hand-crafted Asterion Map
    this.buildOrganizedMap(worldW, worldH);

    // 2. Setup collision walls
    this.walls = this.physics.add.staticGroup();
    this.buildCollisions();

    // 3. Setup Player
    const spawnX = state.player.x || 680;
    const spawnY = state.player.y || 980;
    this.player = this.physics.add.sprite(spawnX, spawnY, 'hero-walk', 0).setDepth(40);
    this.player.setScale(0.85);
    this.player.setSize(26, 22).setOffset(15, 62);
    this.player.setCollideWorldBounds(true);
    this.physics.add.collider(this.player, this.walls);

    // 4. Setup NEMO (Companion Guide)
    this.nemo = this.add.sprite(spawnX + 35, spawnY - 35, 'nemo-float', 0).setDepth(45).setScale(0.8);
    this.nemo.play('nemo-float-anim');

    // 5. Setup Camera
    this.cameras.main.setBounds(0, 0, worldW, worldH);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setBackgroundColor('#1a2920');

    // 6. Setup Inputs
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,E,Q,I,J,ESC,SPACE') as Record<string, Phaser.Input.Keyboard.Key>;

    // 7. Setup UI Systems & Floating Quest Compass
    this.hud = new HUD(this, {
      toggleReality: () => this.toggleReality(),
      inventory: () => { if (!this.dialogueBox.isOpen && !this.pauseModal.isOpen) this.inventoryModal.open(); },
      journal: () => { if (!this.dialogueBox.isOpen && !this.pauseModal.isOpen) this.journalModal.open(); },
      menu: () => {
        if (this.dialogueBox.isOpen) this.dialogueBox.close();
        if (this.inventoryModal.isOpen) this.inventoryModal.close();
        if (this.journalModal.isOpen) this.journalModal.close();
        this.pauseModal.open();
      },
      interact: () => this.interact(),
    });
    this.dialogueBox = new DialogueBox(this);
    this.inventoryModal = new InventoryModal(this);
    this.journalModal = new JournalModal(this);
    this.pauseModal = new PauseModal(this, {
      openInventory: () => this.inventoryModal.open(),
      openJournal: () => this.journalModal.open(),
    });
    this.questCompass = new QuestCompass(this);
    this.createTouchControls();

    // Hit testing por coordenadas de tela: mais confiável em celulares e telas FIT.
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.dialogueBox.isOpen || this.inventoryModal.isOpen ||
          this.journalModal.isOpen || this.pauseModal.isOpen) return;

      const { width, height } = this.scale;
      const onAmulet = pointer.x >= 18 && pointer.x <= 274 &&
        pointer.y >= 14 && pointer.y <= 88;
      if (onAmulet) {
        this.toggleReality();
        return;
      }

      if (!isMobileDevice()) return;

      const realityX = width - 220;
      const realityY = height - 72;
      if (Math.abs(pointer.x - realityX) <= 54 && Math.abs(pointer.y - realityY) <= 54) {
        this.toggleReality();
        return;
      }

      const interactX = width - 122;
      const interactY = height - 112;
      if (Math.abs(pointer.x - interactX) <= 58 && Math.abs(pointer.y - interactY) <= 58) {
        this.interact();
      }
    });

    // Clique no indicador fixo do HUD executa a mesma ação do botão mobile.
    // O hit test fica no input global para funcionar igualmente em mouse e toque.
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (isMobileDevice() || !this.nearestTarget) return;
      const { width, height } = this.scale;
      const insideAction = pointer.x >= width - 264 && pointer.x <= width - 32 &&
        pointer.y >= height - 73 && pointer.y <= height - 23;
      if (insideAction) this.interact();
    });

    // 8. Setup Visual Reality Overlays & Shaders
    this.setupRealityFX(worldW, worldH);

    // 9. Setup NPCs & Interactive World Objects
    this.setupNPCsAndObjects();

    // 10. Initial Realm State
    this.applyRealm(state.realm, true);

    // O personagem desperta no vilarejo: registra a primeira etapa da missão
    // antes da narração inicial bloquear o movimento.
    if (!state.has('zone:village')) state.fire('zone:village');

    // Intro narration on first arrival
    if (!state.has('intro:done')) {
      state.fire('intro:done');
      state.quests['first_echo'] = { status: 'active', stage: 0 };
      this.time.delayedCall(400, () => {
        this.dialogueBox.show('ASTERION', [
          'Você abre os olhos no coração do vilarejo de Asterion.',
          'Não há lembranças de onde você veio, nem de quem você era.',
          'Ao seu lado, NEMO, uma pequena centelha azul luminosa, flutua alegremente!',
        ], () => {
          this.dialogueBox.show('NEMO', [
            'Ah, você acordou! Eu sou NEMO, seu guia e companheiro!',
            'Uma conexão misteriosa me une ao seu eco. Sinto que o Antigo Santuário ao norte guarda respostas!',
            'Siga a setinha dourada ao seu redor: ela sempre apontará para onde devemos ir!',
          ], () => {
            state.fire('talk:nemo_intro');
            this.advanceFirstEcho(2);
            this.hud.toast('MISSÃO INICIADA: THE FIRST ECHO', true);
          });
        });
      });
    }

    // Auto-save timer every 45s
    this.time.addEvent({
      delay: 45000,
      loop: true,
      callback: () => SaveSystem.save(true),
    });
  }

  // =========================================================================
  // HAND-CRAFTED ORGANIZED MAP DESIGN (Villages, Streets, River, Courtyard)
  // =========================================================================
  private buildOrganizedMap(w: number, h: number): void {
    const tileSize = 64;
    const cols = Math.ceil(w / tileSize); // 40 cols
    const rows = Math.ceil(h / tileSize); // 30 rows

    // 1. Structural Terrain Plan
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * tileSize + tileSize / 2;
        const y = r * tileSize + tileSize / 2;

        let tileIdx = 0; // Default: clean manicured grass

        // --- River of Echoes: Cols 24..27 ---
        if (c === 24) {
          tileIdx = 5; // West shoreline
        } else if (c === 25 || c === 26) {
          tileIdx = 11; // Deep water
        } else if (c === 27) {
          tileIdx = 5; // East shoreline (flipped)
        }
        // --- Grand Royal Avenue (North to Sanctuary): Cols 16..18, Rows 2..13 ---
        else if (c >= 16 && c <= 18 && r >= 2 && r <= 13) {
          tileIdx = ((c + r) % 2 === 0) ? 2 : 4; // Stone pavers / cobbles
        }
        // --- Northern Sanctuary Courtyard: Cols 14..21, Rows 1..4 ---
        else if (c >= 14 && c <= 21 && r >= 1 && r <= 4) {
          tileIdx = 4; // Polished stone courtyard
        }
        // --- Main Village Plaza: Cols 8..19, Rows 13..18 ---
        else if (c >= 8 && c <= 19 && r >= 13 && r <= 18) {
          // Inner plaza circle
          const distToCenter = Math.hypot(c - 13.5, r - 15.5);
          if (distToCenter < 4.5) {
            tileIdx = (distToCenter < 2.0) ? 10 : 2; // Central round stones / cobbles
          } else {
            tileIdx = 4; // Stone pavers
          }
        }
        // --- East Avenue (Road to River Bridge): Rows 14..16, Cols 19..24 ---
        else if (r >= 14 && r <= 16 && c >= 19 && c <= 24) {
          tileIdx = 2; // Cobblestone street
        }
        // --- West Residential Lane: Rows 14..16, Cols 4..8 ---
        else if (r >= 14 && r <= 16 && c >= 4 && c <= 8) {
          tileIdx = 1; // Dirt and stone pathway
        }
        // --- Pilgrim's Trail (South to Ruins): Cols 9..11, Rows 18..27 ---
        else if (c >= 9 && c <= 11 && r >= 18 && r <= 27) {
          tileIdx = ((r % 3 === 0) ? 1 : 8); // Dirt & weathered stone path
        }
        // --- Southern Ruins Courtyard: Cols 5..10, Rows 23..27 ---
        else if (c >= 5 && c <= 10 && r >= 23 && r <= 27) {
          tileIdx = 8; // Ancient weathered soil & ruins
        }
        // --- Eastern Glade Sacred Paths: Cols 28..37, Rows 13..17 ---
        else if (c >= 28 && c <= 37 && r >= 13 && r <= 17) {
          tileIdx = ((c + r) % 2 === 0) ? 6 : 0; // Lush flower meadows
        } else {
          // Gentle natural wildflower tufts outside roads
          if ((c * 11 + r * 17) % 7 === 0) tileIdx = 6;
        }

        const tile = this.add.image(x, y, `tile_${tileIdx}`).setDepth(1);
        if (tileIdx === 5 && c === 27) tile.setFlipX(true);
      }
    }

    // River water glimmering effect
    const riverShimmer = this.add.graphics().setDepth(2);
    for (let i = 0; i < 45; i++) {
      const rx = Phaser.Math.Between(1570, 1710);
      const ry = Phaser.Math.Between(40, h - 40);
      riverShimmer.fillStyle(0xa8f2ff, 0.4);
      riverShimmer.fillRoundedRect(rx, ry, Phaser.Math.Between(20, 36), 3, 1);
    }
    this.tweens.add({
      targets: riverShimmer,
      alpha: 0.7,
      duration: 1800,
      yoyo: true,
      repeat: -1,
    });

    // Place all organized buildings, props, and nature
    this.placeOrganizedStructures();
  }

  private placeOrganizedStructures(): void {
    // -------------------------------------------------------------
    // 1. VILLAGE PLAZA (X: 860, Y: 1000 is Center)
    // -------------------------------------------------------------
    // Center Monument: Ancient stone fountain with flowers
    this.add.image(860, 1000, 'broken_pillar').setScale(0.8).setDepth(31);
    this.add.image(840, 1020, 'bush_flowers_1').setDepth(32);
    this.add.image(880, 1020, 'bush_flowers_2').setDepth(32);

    // Street Lanterns at 4 corners of the plaza
    this.add.image(620, 880, 'lantern_post').setDepth(32);
    this.add.image(1120, 880, 'lantern_post').setDepth(32);
    this.add.image(620, 1120, 'lantern_post').setDepth(32);
    this.add.image(1120, 1120, 'lantern_post').setDepth(32);

    // Crossroads Signpost
    this.add.image(1160, 990, 'signpost').setDepth(32);

    // -------------------------------------------------------------
    // 2. NORTH MARKET BAZAAR (North edge of Plaza)
    // -------------------------------------------------------------
    this.add.image(780, 880, 'market_stall').setDepth(31);
    this.add.image(940, 880, 'market_stall').setDepth(31);

    // Cargo cargo stacks neatly arranged
    this.add.image(705, 895, 'crate_large').setDepth(32);
    this.add.image(730, 900, 'crate_small').setDepth(32);
    this.add.image(860, 890, 'cart').setDepth(32);
    this.add.image(1015, 895, 'barrel_large').setDepth(32);
    this.add.image(1040, 900, 'barrel_small').setDepth(32);
    this.add.image(1060, 895, 'sack').setDepth(32);

    // -------------------------------------------------------------
    // 3. WEST RESIDENTIAL DISTRICT
    // -------------------------------------------------------------
    // House 1: Elias's Estate (Upper West)
    this.add.image(440, 820, 'house').setOrigin(0.5, 0.85).setDepth(30);
    this.add.image(330, 850, 'fence').setDepth(31);
    this.add.image(350, 860, 'bench').setDepth(31);
    this.add.image(545, 850, 'barrel_large').setDepth(31);
    this.add.image(568, 860, 'barrel_small').setDepth(31);
    this.add.image(370, 840, 'bush_pink').setDepth(31);

    // House 2: Village Weaver Cottage (Lower West)
    this.add.image(420, 1140, 'house').setOrigin(0.5, 0.85).setDepth(30);
    this.add.image(310, 1170, 'fence').setDepth(31);
    this.add.image(525, 1170, 'cart').setDepth(31);
    this.add.image(340, 1180, 'bench').setDepth(31);
    this.add.image(550, 1180, 'crate_large').setDepth(31);

    // -------------------------------------------------------------
    // 4. ROYAL NORTH AVENUE & GRAND SANCTUARY
    // -------------------------------------------------------------
    // Roadside Street Lamps every 160px along Royal Avenue
    this.add.image(1000, 720, 'lantern_post').setDepth(32);
    this.add.image(1200, 720, 'lantern_post').setDepth(32);
    this.add.image(1000, 520, 'lantern_post').setDepth(32);
    this.add.image(1200, 520, 'lantern_post').setDepth(32);
    this.add.image(1000, 360, 'lantern_post').setDepth(32);
    this.add.image(1200, 360, 'lantern_post').setDepth(32);

    // Roadside Avenue Trees
    this.add.image(930, 680, 'tree_large_2').setOrigin(0.5, 0.88).setDepth(68);
    this.add.image(1270, 680, 'tree_large_3').setOrigin(0.5, 0.88).setDepth(68);
    this.add.image(930, 480, 'tree_small_1').setOrigin(0.5, 0.88).setDepth(48);
    this.add.image(1270, 480, 'tree_small_2').setOrigin(0.5, 0.88).setDepth(48);

    // Grand Sanctuary Entrance & Inner Sanctum
    this.add.image(1100, 310, 'sanctuary_gate').setOrigin(0.5, 0.85).setDepth(25);
    this.add.image(1100, 150, 'crystal_altar').setDepth(20);
    this.add.image(1000, 160, 'banner_purple').setDepth(21);
    this.add.image(1200, 160, 'banner_sun').setDepth(21);
    this.add.image(970, 210, 'broken_pillar').setDepth(22);
    this.add.image(1230, 210, 'stone_pillar').setDepth(22);

    // -------------------------------------------------------------
    // 5. RIVER CROSSING & EASTERN GLADE
    // -------------------------------------------------------------
    // Broken stone pillars on west riverbank
    this.add.image(1550, 930, 'broken_pillar').setScale(0.85).setDepth(30);
    this.add.image(1550, 990, 'broken_pillar').setScale(0.85).setDepth(30);

    // Ancient Arch and Lyra's Sacred Pedestal in the East Glade
    this.add.image(2160, 920, 'ancient_arch').setDepth(28);
    this.add.image(2280, 940, 'pedestal_blue').setDepth(29);
    this.add.image(2020, 880, 'lantern_post_alt').setDepth(29);
    this.add.image(2120, 970, 'bush_flowers_1').setDepth(30);
    this.add.image(2200, 970, 'bush_flowers_2').setDepth(30);
    this.add.image(2290, 980, 'bush_blue').setDepth(30);

    // -------------------------------------------------------------
    // 6. SOUTHERN RUINS (Maren's Forgotten District)
    // -------------------------------------------------------------
    this.add.image(420, 1540, 'obelisk_cyan').setDepth(28);
    this.add.image(530, 1560, 'broken_pillar').setDepth(28);
    this.add.image(340, 1580, 'stone_pillar').setDepth(28);
    this.add.image(620, 1600, 'tree_stump').setDepth(28);
    this.add.image(380, 1510, 'rock_mossy').setDepth(28);

    // -------------------------------------------------------------
    // 7. PERIMETER FOREST WALL (Natural Map Borders)
    // -------------------------------------------------------------
    const borderTrees: [number, number, string][] = [
      // Top boundary (Rows 0-2)
      [150, 90, 'tree_large_1'], [350, 100, 'tree_large_2'], [550, 90, 'tree_large_3'],
      [750, 90, 'tree_large_1'], [1450, 90, 'tree_large_2'], [1650, 100, 'tree_large_3'],
      [1850, 90, 'tree_large_1'], [2050, 100, 'tree_large_2'], [2250, 90, 'tree_large_3'],
      [2450, 100, 'tree_large_1'],
      // Left boundary (Cols 0-2)
      [90, 320, 'tree_large_2'], [90, 580, 'tree_large_1'], [90, 860, 'tree_large_3'],
      [90, 1140, 'tree_large_2'], [90, 1420, 'tree_large_1'], [90, 1700, 'tree_large_3'],
      // Right boundary (Cols 38-39)
      [2470, 340, 'tree_large_1'], [2470, 620, 'tree_large_2'], [2470, 900, 'tree_large_3'],
      [2470, 1180, 'tree_large_1'], [2470, 1460, 'tree_large_2'], [2470, 1740, 'tree_large_3'],
      // Bottom boundary (Rows 28-29)
      [220, 1830, 'tree_large_2'], [480, 1840, 'tree_large_1'], [760, 1830, 'tree_large_3'],
      [1040, 1840, 'tree_large_2'], [1320, 1830, 'tree_large_1'], [1600, 1840, 'tree_large_3'],
      [1880, 1830, 'tree_large_2'], [2160, 1840, 'tree_large_1'], [2380, 1830, 'tree_large_3'],
    ];

    borderTrees.forEach(([tx, ty, key]) => {
      this.add.image(tx, ty, key).setOrigin(0.5, 0.88).setDepth(ty / 10);
    });
  }

  private buildCollisions(): void {
    const wall = (x: number, y: number, w: number, h: number) => {
      const body = this.add.rectangle(x, y, w, h, 0x000000, 0);
      this.physics.add.existing(body, true);
      this.walls.add(body);
      return body;
    };

    // Casas: o corpo sólido acompanha a base da construção, não o telhado.
    wall(440, 790, 226, 74);
    wall(420, 1110, 226, 74);

    // Cercas, bancos e objetos do bairro residencial.
    wall(330, 850, 104, 18);
    wall(350, 860, 48, 22);
    wall(545, 850, 30, 26);
    wall(568, 858, 24, 22);
    wall(310, 1170, 104, 18);
    wall(340, 1180, 48, 22);
    wall(525, 1170, 54, 34);
    wall(550, 1180, 48, 34);

    // Barracas e cargas do mercado: impedem atravessar as bancas e caixas.
    wall(780, 872, 112, 54);
    wall(940, 872, 112, 54);
    wall(720, 895, 28, 30);
    wall(730, 900, 28, 26);
    wall(860, 890, 112, 42);
    wall(1015, 895, 34, 30);
    wall(1040, 900, 28, 24);
    wall(1060, 895, 28, 28);

    // Praça central e seus elementos de pedra.
    wall(860, 1000, 56, 46);
    wall(840, 1020, 34, 24);
    wall(880, 1020, 34, 24);
    wall(1160, 990, 22, 24);
    for (const [x, y] of [[620, 880], [1120, 880], [620, 1120], [1120, 1120], [1000, 720], [1200, 720], [1000, 520], [1200, 520], [1000, 360], [1200, 360]] as const) {
      wall(x, y, 18, 18);
    }

    // Árvores ao lado da avenida: bloqueio apenas no tronco, deixando a copa
    // visualmente sobreposta ao personagem quando ele passa atrás dela.
    wall(930, 690, 30, 26);
    wall(1270, 690, 30, 26);
    wall(930, 490, 26, 22);
    wall(1270, 490, 26, 22);

    // SANTUÁRIO: perímetro em U com uma única entrada frontal.
    // Isso impede subir pelo telhado, atravessar as laterais ou contornar o portal.
    wall(1100, 108, 350, 28);       // fundo / parede norte
    wall(940, 220, 28, 230);        // lateral oeste
    wall(1260, 220, 28, 230);       // lateral leste
    wall(1018, 310, 84, 24);        // frente esquerda
    wall(1182, 310, 84, 24);        // frente direita

    // Portal central: fechado no Mundo Vivo e fisicamente aberto no Lembrado.
    this.sanctuaryCollider = this.add.rectangle(1100, 310, 164, 24, 0x000000, 0);
    this.physics.add.existing(this.sanctuaryCollider, true);
    this.walls.add(this.sanctuaryCollider);

    // Pilares e estruturas dentro do pátio do santuário.
    wall(970, 210, 36, 34);
    wall(1230, 210, 36, 34);

    // Rio: margens bloqueadas, com uma travessia central que só existe no passado.
    wall(1650, 520, 160, 720);
    wall(1650, 1420, 160, 760);
    wall(1550, 930, 28, 26);
    wall(1550, 990, 28, 26);

    this.bridgeCollider = this.add.rectangle(1650, 960, 160, 80, 0x000000, 0);
    this.physics.add.existing(this.bridgeCollider, true);
    this.walls.add(this.bridgeCollider);

    // Clareira oriental: arco antigo, pedestal e elementos de pedra.
    wall(2160, 930, 118, 28);
    wall(2280, 940, 42, 32);
    wall(2020, 890, 18, 18);
    wall(2120, 970, 34, 24);
    wall(2200, 970, 34, 24);
    wall(2290, 980, 34, 24);

    // Ruínas do sul: obelisco, pilares e rochas.
    wall(420, 1540, 42, 36);
    wall(530, 1560, 40, 36);
    wall(340, 1580, 38, 34);
    wall(620, 1600, 30, 28);
    wall(380, 1510, 42, 32);

    // Limites naturais do mapa.
    wall(1280, 40, 2560, 40);
    wall(1280, 1880, 2560, 40);
    wall(40, 960, 40, 1920);
    wall(2520, 960, 40, 1920);
  }

  private setupRealityFX(w: number, h: number): void {
    // 1. Reality Tint Overlay
    this.realmOverlay = this.add.rectangle(w / 2, h / 2, w, h, 0x3b1c6e, 0).setDepth(90);

    // 2. Spectral Bridge Visuals (Luminous glowing bridge across the river)
    this.spectralBridgeGraphics = this.add.graphics().setDepth(5);
    this.drawSpectralBridge();

    // 3. Sanctuary Rune Graphics
    this.sanctuaryRuneGraphics = this.add.graphics().setDepth(26);
    this.drawSanctuaryRunes();

    // 4. Memory Fragments & Items
    // The First Echo (Golden Memory Fragment at Altar)
    this.memoryFragmentSprite = this.add.sprite(1100, 140, 'hero-walk', 0).setScale(0.7).setTint(0xffea88).setDepth(35);
    this.tweens.add({
      targets: this.memoryFragmentSprite,
      y: 130,
      alpha: 0.65,
      scale: 0.8,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Medallion of Maren (at southern ruins)
    this.medallionSprite = this.add.circle(420, 1530, 10, 0xe0eaff, 0.9).setStrokeStyle(2, 0xd4bc82).setDepth(35);
    this.tweens.add({
      targets: this.medallionSprite,
      scale: 1.35,
      alpha: 0.5,
      duration: 900,
      yoyo: true,
      repeat: -1,
    });

    // Echo Shard 1 (in Eastern Glade)
    this.shard1Sprite = this.add.circle(2280, 935, 11, 0x86e6f5, 0.9).setStrokeStyle(2, 0xffffff).setDepth(35);
    this.tweens.add({
      targets: this.shard1Sprite,
      scale: 1.4,
      alpha: 0.4,
      duration: 1000,
      yoyo: true,
      repeat: -1,
    });

    // Echo Shard 2 (near ancient arch)
    this.shard2Sprite = this.add.circle(2160, 890, 9, 0xaad4f5, 0.85).setStrokeStyle(1.5, 0xfff0c2).setDepth(35);
  }

  private drawSpectralBridge(): void {
    const g = this.spectralBridgeGraphics;
    g.clear();

    const bx = 1650 - 80;
    const by = 960 - 40;
    const bw = 160;
    const bh = 80;

    // Glowing ethereal bridge beams
    g.fillStyle(0x6b4fb8, 0.45);
    g.fillRoundedRect(bx, by, bw, bh, 6);
    g.lineStyle(3, 0x9beeff, 0.9);
    g.strokeRoundedRect(bx, by, bw, bh, 6);

    // Starlight planks
    for (let px = bx + 16; px < bx + bw - 10; px += 22) {
      g.fillStyle(0xd6c6ff, 0.7);
      g.fillRect(px, by + 4, 12, bh - 8);
      g.lineStyle(1.5, 0x86e6f5, 0.8);
      g.strokeRect(px, by + 4, 12, bh - 8);
    }
  }

  private drawSanctuaryRunes(): void {
    const g = this.sanctuaryRuneGraphics;
    g.clear();
    // Portal arch glowing sigil
    g.lineStyle(3, 0x88e7f8, 0.95);
    g.strokeCircle(1100, 240, 24);
    g.fillStyle(0x88e7f8, 0.3);
    g.fillCircle(1100, 240, 24);
  }

  private createTouchControls(): void {
    const { width, height } = this.scale;
    if (!isMobileDevice() && width > 900) return;

    const controls = this.add.container(0, 0).setScrollFactor(0).setDepth(350);
    this.touchControls = controls;

    // Thumb joystick artwork, anchored safely inside the lower-left corner.
    const joyX = 112;
    const joyY = height - 118;
    const base = this.add.image(joyX, joyY, 'mobile-joystick-base')
      .setDisplaySize(164, 164).setAlpha(0.92);
    const knob = this.add.image(joyX, joyY, 'mobile-joystick-knob')
      .setDisplaySize(66, 66).setAlpha(0.96);
    controls.add([base, knob]);

    const maxRadius = 48;
    let activePointer: number | null = null;
    const updateStick = (pointer: Phaser.Input.Pointer) => {
      const dx = pointer.x - joyX;
      const dy = pointer.y - joyY;
      const length = Math.hypot(dx, dy);
      const scale = length > maxRadius ? maxRadius / length : 1;
      const px = dx * scale;
      const py = dy * scale;
      knob.setPosition(joyX + px, joyY + py);
      this.touchMoveX = Phaser.Math.Clamp(px / maxRadius, -1, 1);
      this.touchMoveY = Phaser.Math.Clamp(py / maxRadius, -1, 1);
    };

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.x <= joyX + 92 && pointer.x >= joyX - 92 &&
          pointer.y <= joyY + 92 && pointer.y >= joyY - 92) {
        activePointer = pointer.id;
        updateStick(pointer);
      }
    });
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (activePointer === pointer.id && pointer.isDown) updateStick(pointer);
    });
    const releaseStick = (pointer: Phaser.Input.Pointer) => {
      if (activePointer !== pointer.id) return;
      activePointer = null;
      this.touchMoveX = 0;
      this.touchMoveY = 0;
      knob.setPosition(joyX, joyY);
    };
    this.input.on('pointerup', releaseStick);
    this.input.on('pointerupoutside', releaseStick);

    // Large illustrated action buttons with generous mobile touch targets.
    const interactX = width - 122;
    const interactY = height - 112;
    const realityX = width - 220;
    const realityY = height - 72;

    const interactButton = this.add.image(interactX, interactY, 'mobile-button-interact')
      .setDisplaySize(92, 92).setInteractive({ useHandCursor: true }).setVisible(false);
    this.touchInteractButton = interactButton;
    const realityButton = this.add.image(realityX, realityY, 'mobile-button-reality')
      .setDisplaySize(82, 82).setInteractive({ useHandCursor: true });

    // A ação é tratada pelo hit test global da cena; o objeto fica apenas visual.
    interactButton.on('pointerup', () => interactButton.setScale(0.72));
    interactButton.on('pointerout', () => interactButton.setScale(0.72));
    // A ação é tratada pelo hit test global da cena; o objeto fica apenas visual.
    realityButton.on('pointerup', () => realityButton.setScale(0.64));
    realityButton.on('pointerout', () => realityButton.setScale(0.64));

    const interactLabel = this.add.text(interactX, interactY + 53, 'INTERAGIR', {
      fontFamily: 'DM Sans', fontSize: '10px', fontStyle: 'bold',
      color: '#f4e8ff', stroke: '#100a20', strokeThickness: 3, letterSpacing: 1,
    }).setOrigin(0.5).setVisible(false);
    this.touchInteractLabel = interactLabel;
    const realityLabel = this.add.text(realityX, realityY + 48, 'REALIDADE', {
      fontFamily: 'DM Sans', fontSize: '9px', fontStyle: 'bold',
      color: '#e4d0ff', stroke: '#100a20', strokeThickness: 3, letterSpacing: 1,
    }).setOrigin(0.5);
    controls.add([interactButton, realityButton, interactLabel, realityLabel]);

    // Keep touch controls hidden while reading, browsing inventory or paused.
    this.events.on('shutdown', () => {
      this.touchMoveX = 0;
      this.touchMoveY = 0;
      this.input.off('pointermove');
      this.input.off('pointerup', releaseStick);
      this.input.off('pointerupoutside', releaseStick);
    });
  }

  private setupNPCsAndObjects(): void {
    // 1. Elias (Elder of Asterion - Standing near his cottage in the village)
    this.eliasSprite = this.add.sprite(580, 870, 'elias-walk', 0).setDepth(35).setScale(0.85);
    this.eliasSprite.play('elias-idle-down');
    this.addLabel(580, 820, 'ELIAS', '#f0cf8e');

    this.registerInteractable({
      x: 580,
      y: 870,
      radius: 75,
      name: 'Elias',
      actionName: 'Conversar',
      reality: 'both',
      onInteract: () => this.handleEliasTalk(),
    });

    // 2. Lyra (Mysterious Seer in Eastern Glade)
    this.lyraSprite = this.add.sprite(2160, 940, 'lyra-walk', 0).setDepth(35).setScale(0.85);
    this.lyraSprite.play('lyra-idle-down');
    this.addLabel(2160, 895, 'LYRA', '#cfbdf4');

    this.registerInteractable({
      x: 2160,
      y: 940,
      radius: 80,
      name: 'Lyra',
      actionName: 'Conversar',
      reality: 'both',
      onInteract: () => this.handleLyraTalk(),
    });

    // Portão do santuário: sinaliza a entrada correta e ensina a alternar
    // de realidade em vez de permitir que o jogador contorne a construção.
    this.registerInteractable({
      x: 1100,
      y: 330,
      radius: 82,
      name: 'Portão do Santuário',
      actionName: 'Examinar',
      reality: 'living',
      onInteract: () => {
        this.dialogueBox.show('NEMO', [
          'A entrada está selada no Mundo Vivo. Não tente subir pelas paredes!',
          'O portão ainda existe na lembrança de Asterion.',
          'Use o amuleto no canto superior esquerdo para atravessar para o Mundo Lembrado. A passagem ficará aberta lá.',
        ]);
      },
    });

    // 3. The First Echo (Memory Fragment at Sanctuary Altar)
    this.registerInteractable({
      x: 1100,
      y: 150,
      radius: 70,
      name: 'O Primeiro Eco',
      actionName: 'Recuperar Memória',
      reality: 'remembered',
      onInteract: () => this.handleCollectFirstEcho(),
    });

    // 4. Maren's Medallion (Southern Ruins)
    this.registerInteractable({
      x: 420,
      y: 1530,
      radius: 65,
      name: 'Medalhão de Maren',
      actionName: 'Coletar Medalhão',
      reality: 'remembered',
      onInteract: () => this.handleCollectMedallion(),
    });

    // 5. Echo Shard 1 (Eastern Glade Pedestal)
    this.registerInteractable({
      x: 2280,
      y: 940,
      radius: 65,
      name: 'Eco Disperso I',
      actionName: 'Coletar Eco',
      reality: 'remembered',
      onInteract: () => this.handleCollectShard1(),
    });

    // 6. Echo Shard 2 (near the ancient arch)
    this.registerInteractable({
      x: 2160,
      y: 890,
      radius: 65,
      name: 'Eco Disperso II',
      actionName: 'Coletar Eco',
      reality: 'remembered',
      onInteract: () => this.handleCollectShard2(),
    });

    // 7. Crossroads Signpost at Village Plaza
    this.registerInteractable({
      x: 1160,
      y: 990,
      radius: 65,
      name: 'Placa de Asterion',
      actionName: 'Ler Placa',
      reality: 'both',
      onInteract: () => {
        this.dialogueBox.show('PLACA DE ASTERION', [
          'A madeira nobre traz as direções do vilarejo gravadas com esmero:',
          '↑ NORTE: Avenida Real até o Antigo Santuário do Cartógrafo',
          '→ LESTE: Rio dos Ecos e a Ponte dos Despedidos',
          '↓ SUL: Trilha dos Peregrinos até o Bairro Esquecido e o Obelisco',
          '← OESTE: Bairro Residencial e Casa de Elias',
        ]);
      },
    });

    // 7. Broken Bridge Inspection (Living World)
    this.registerInteractable({
      x: 1550,
      y: 960,
      radius: 70,
      name: 'Ruínas da Ponte',
      actionName: 'Examinar',
      reality: 'living',
      onInteract: () => {
        this.dialogueBox.show('NEMO', [
          'A ponte de pedra ruiu há muitas décadas... O rio é fundo demais para atravessar a pé.',
          'Mas no MUNDO LEMBRADO, o que foi destruído ainda pode existir!',
          'Use o amuleto de realidade para manifestar a ponte espectral e cruzar o rio!',
        ]);
      },
    });

    // 8. Ancient Obelisk (Southern Ruins)
    this.registerInteractable({
      x: 420,
      y: 1540,
      radius: 70,
      name: 'Obelisco Rúnico',
      actionName: 'Examinar Inscrições',
      reality: 'both',
      onInteract: () => {
        if (state.realm === 'living') {
          this.dialogueBox.show('OBELISCO', [
            'Uma coluna de pedra cinzenta coberta de musgo.',
            'Os glifos esculpidos parecem adormecidos no Mundo Vivo.',
          ]);
        } else {
          this.dialogueBox.show('OBELISCO DOS GUARDIÕES', [
            'No Mundo Lembrado, a gema ciano no topo resplandece como uma estrela!',
            'As inscrições douradas revelam:',
            '“O Cartógrafo não desenhou um mapa de terra, mas um mapa de almas.',
            'Aquele que entrega a própria lembrança salva o mundo do esquecimento.”',
          ]);
          state.addMemory('mem_sigils');
          this.hud.toast('MEMÓRIA RESGATADA: A ORDEM DOS SIGILOS');
        }
      },
    });

    // 9. NEMO Interaction (select the companion with a click or tap)
    // NEMO acompanha o jogador; não pode ser um alvo automático de proximidade,
    // senão o indicador de interação fica aceso o tempo inteiro. Um toque nele
    // seleciona a conversa e mostra a ação no mesmo canto do HUD.
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.dialogueBox.isOpen || this.pauseModal.isOpen || this.inventoryModal.isOpen || this.journalModal.isOpen) return;
      const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const tapDistance = Phaser.Math.Distance.Between(worldPoint.x, worldPoint.y, this.nemo.x, this.nemo.y);
      if (tapDistance <= 92) {
        this.nemoSelected = true;
        this.updateNearestInteractable();
      }
    });
  }

  private registerInteractable(item: Interactable): void {
    this.interactables.push(item);
  }

  private addLabel(x: number, y: number, text: string, color: string): void {
    this.add.text(x, y, text, {
      fontFamily: 'Cinzel',
      fontSize: '11px',
      fontStyle: 'bold',
      color,
      stroke: '#080e14',
      strokeThickness: 3,
      letterSpacing: 2,
    }).setOrigin(0.5).setDepth(36);
  }

  // --- Reality Shifting (Key Mechanic) ---

  private toggleReality(): void {
    const next = state.realm === 'living' ? 'remembered' : 'living';
    this.applyRealm(next);
  }

  private applyRealm(realm: 'living' | 'remembered', immediate = false): void {
    state.realm = realm;
    sound.setRealm(realm);
    sound.playRealityShift(realm === 'remembered');
    this.hud.updateRealm(realm);

    const isMem = realm === 'remembered';
    if (isMem && !state.has('realm:remembered_used')) {
      state.fire('realm:remembered_used');
    }

    if (!immediate) {
      this.cameras.main.flash(520, isMem ? 120 : 255, isMem ? 80 : 240, isMem ? 240 : 200, true);
      this.cameras.main.zoomTo(1.055, 190);
      this.time.delayedCall(190, () => this.cameras.main.zoomTo(1, 420));
    }
    this.cameras.main.setBackgroundColor(isMem ? '#1f1c33' : '#1a2920');
    this.player.setTint(isMem ? 0xebe0ff : 0xffffff);

    this.tweens.add({
      targets: this.realmOverlay,
      alpha: isMem ? 0.28 : 0,
      duration: immediate ? 0 : 500,
    });

    // Bridge state: Walkable in Remembered World!
    const bridgeBody = this.bridgeCollider.body as Phaser.Physics.Arcade.StaticBody;
    bridgeBody.enable = !isMem;

    this.spectralBridgeGraphics.setVisible(isMem);
    this.spectralBridgeGraphics.setAlpha(isMem ? 0.95 : 0);

    // Sanctuary gate collider: Opens in Remembered World!
    const gateBody = this.sanctuaryCollider.body as Phaser.Physics.Arcade.StaticBody;
    gateBody.enable = !isMem;
    this.sanctuaryRuneGraphics.setVisible(isMem);

    // Items visibility based on reality
    const hasEcho = state.hasItem('memory_fragment_1');
    this.memoryFragmentSprite.setVisible(isMem && !hasEcho);

    const hasMedallion = state.hasItem('elias_medallion');
    this.medallionSprite.setVisible(isMem && !hasMedallion);

    const hasShard1 = state.hasItem('echo_shard_1');
    this.shard1Sprite.setVisible(isMem && !hasShard1);
    this.shard2Sprite.setVisible(isMem && !state.hasItem('echo_shard_2'));

    if (!immediate) {
      this.hud.toast(isMem ? '✦ VOCÊ ADENTROU O MUNDO LEMBRADO ✦' : 'VOCÊ RETORNOU AO MUNDO VIVO');
    }
  }

  // --- Interaction & Narrative Handlers ---

  private interact(): void {
    if (this.dialogueBox.isOpen) {
      this.dialogueBox.advance();
      return;
    }
    if (this.inventoryModal.isOpen || this.journalModal.isOpen || this.pauseModal.isOpen) {
      return;
    }

    if (!this.nearestTarget) return;

    sound.playInteract();
    const target = this.nearestTarget;
    this.nemoSelected = false;
    this.nearestTarget = null;
    this.hud.hidePrompt();
    this.touchInteractButton?.setVisible(false);
    this.touchInteractLabel?.setVisible(false);
    target.onInteract();
  }

  private handleNemoDialogue(): void {
    const hasEcho = state.hasItem('memory_fragment_1');
    const firstEchoDone = state.quests['first_echo']?.status === 'completed';
    if (!hasEcho && !state.has('talk:nemo_intro')) {
      state.fire('talk:nemo_intro');
      this.advanceFirstEcho(2);
    }

    if (!hasEcho) {
      this.dialogueBox.show('NEMO', [
        'Siga para o norte pela grande avenida até o Antigo Santuário!',
        'A setinha dourada ao seu redor indica o caminho exato.',
        'Lembre-se: quando chegarmos lá, use o amuleto para entrar no Mundo Lembrado e pegar o Primeiro Eco!',
      ]);
    } else if (!firstEchoDone) {
      this.dialogueBox.show('NEMO', [
        'Você recuperou o Primeiro Eco! Que luz maravilhosa!',
        'Rápido, vamos voltar ao vilarejo e mostrar a Elias perto de sua casa!',
      ]);
    } else {
      this.dialogueBox.show('NEMO', [
        'Você é o lendário Cartógrafo! Estou muito orgulhoso de ser seu guia!',
        'Do outro lado do rio dos ecos, sinto a presença de Lyra. Cruze a ponte no Mundo Lembrado!',
      ]);
    }
  }

  private handleEliasTalk(): void {
    const hasEcho = state.hasItem('memory_fragment_1');
    const firstEchoDone = state.quests['first_echo']?.status === 'completed';
    const hasMedallion = state.hasItem('elias_medallion');
    const medallionDone = state.quests['medallion']?.status === 'completed';

    if (hasEcho && !firstEchoDone) {
      // The First Revelation!
      this.dialogueBox.show('ELIAS', [
        'Você... você trouxe o Primeiro Eco do santuário!',
        'Esses olhos... eu reconheço a sua capa e o seu passo. Não era um conto de velhos.',
        'Há cem anos, quando o Esquecimento engoliu Asterion, o Cartógrafo subiu ao santuário.',
        'Ele sacrificou as próprias memórias para desenhar o Mundo Lembrado, permitindo que o passado continuasse existindo.',
        'Viajante... você não perdeu a sua memória por acidente. Você a entregou como pagamento.',
        'Você é o lendário Cartógrafo de Asterion!',
      ], () => {
        sound.playQuestComplete();
        state.fire('talk:elias_revelation');
        state.quests['first_echo'].status = 'completed';
        state.addMemory('mem_first_echo');
        state.addItem('vault_letter');
        state.addDiary('Elias revelou que sou o Cartógrafo que desenhou o Mundo Lembrado.');
        this.hud.updateQuest();
        this.hud.toast('MISSÃO CONCLUÍDA: THE FIRST ECHO', true);

        // Offer side quest
        this.time.delayedCall(1200, () => {
          this.dialogueBox.show('ELIAS', [
            'Se a sua lembrança pôde voltar, talvez ainda haja esperança para o que perdi.',
            'Na noite do esquecimento, minha filha Maren desapareceu perto de nossa antiga casa ao sul.',
            'Se você procurar nas ruínas ao sul no Mundo Lembrado... por favor, traga o medalhão dela.',
          ], () => {
            state.quests['medallion'] = { status: 'active', stage: 0 };
            this.hud.updateQuest();
            this.hud.toast('NOVA MISSÃO SECUNDÁRIA: O MEDALHÃO DE MAREN');
          });
        });
      });
      return;
    }

    if (hasMedallion && !medallionDone) {
      this.dialogueBox.show('ELIAS', [
        'O medalhão de prata... com o nome dela gravado.',
        'Maren... minha doce menina. Eu me lembro! Eu me lembro do sorriso dela!',
        'Obrigado, Cartógrafo. Por trazer uma filha de volta ao coração de um pai.',
      ], () => {
        sound.playQuestComplete();
        state.fire('talk:elias_medallion_return');
        state.removeItem('elias_medallion');
        state.addMemory('mem_maren');
        state.quests['medallion'] = { status: 'completed', stage: 2 };
        state.addDiary('Devolvi o medalhão de Maren a Elias. Uma vela voltou a brilhar em sua janela.');
        this.hud.updateQuest();
        this.hud.toast('MISSÃO CONCLUÍDA: O MEDALHÃO DE MAREN', true);
      });
      return;
    }

    if (firstEchoDone) {
      this.dialogueBox.show('ELIAS', [
        'Os ecos de Asterion estão despertando ao seu redor.',
        'Dizem que do outro lado do rio, na clareira misteriosa, Lyra vigia o passado.',
        'Atravesse a ponte no Mundo Lembrado para encontrá-la.',
      ]);
      return;
    }

    // Initial dialogue
    this.dialogueBox.show('ELIAS', [
      'Um viajante...? Faz muito tempo que vejo um rosto novo por aqui.',
      'Asterion já foi um lugar cheio de vida e risos, antes do grande Esquecimento.',
      'NEMO parece confiar em você. Siga a grande avenida ao norte até o Santuário... lá jazem as respostas.',
    ]);
  }

  private handleLyraTalk(): void {
    const hasAllShards = state.hasItem('echo_shard_1') && state.hasItem('echo_shard_2');
    const shardsDone = state.quests['shards']?.status === 'completed';

    if (hasAllShards && !shardsDone) {
      this.dialogueBox.show('LYRA', [
        'Os cristais de eco... eles estão ressoando em uníssono na sua presença!',
        'Há quanto tempo eu esperava por este momento à beira do rio.',
        'O Coro dos Ecos está restabelecido. O mapa do mundo volta a se iluminar!',
        'Tome este Eco da Clareira. Agora você tem o poder de ver o passado em sua totalidade.',
      ], () => {
        sound.playQuestComplete();
        state.fire('talk:lyra_finale');
        state.addItem('echo_shard_3');
        state.addMemory('mem_shard_1');
        state.addMemory('mem_shard_2');
        state.addMemory('mem_shard_3');
        state.quests['shards'] = { status: 'completed', stage: 3 };
        state.addDiary('Reuni os Ecos com Lyra na clareira do rio. O coro do mundo cantou novamente.');
        this.hud.updateQuest();
        this.hud.toast('MISSÃO CONCLUÍDA: ECOS DISPERSOS', true);
      });
      return;
    }

    if (shardsDone) {
      this.dialogueBox.show('LYRA', [
        'Agradeço, Cartógrafo. Graças a você, as memórias nunca mais serão apagadas de Asterion.',
      ]);
      return;
    }

    this.dialogueBox.show('LYRA', [
      'Você cruzou o rio... mesmo com a ponte destruída no mundo mortal.',
      'Então você é aquele que caminha entre o que é e o que foi lembrado.',
      'Eu sou Lyra. Sinto que os fragmentos do mundo clamam por restauração.',
      'Traga os Ecos Dispersos que jazem nas águas e nas clareiras para reunirmos o passado.',
    ], () => {
      if (!state.quests['shards']) {
        const initialStage = state.hasItem('echo_shard_2') ? 2 : state.hasItem('echo_shard_1') ? 1 : 0;
        state.quests['shards'] = { status: 'active', stage: initialStage };
        state.addMemory('mem_bridge');
        this.hud.updateQuest();
        this.hud.toast('NOVA MISSÃO: ECOS DISPERSOS');
      }
    });
  }

  private handleCollectFirstEcho(): void {
    if (state.hasItem('memory_fragment_1')) return;

    sound.playMemoryCollect();
    state.addItem('memory_fragment_1');
    state.fire('interact:memory_fragment_1');
    this.memoryFragmentSprite.setVisible(false);

    this.dialogueBox.show('MEMÓRIA DO CARTÓGRAFO', [
      'Ao tocar o fragmento de cristal dourado, visões intensas atravessam sua mente!',
      'Você se vê no mesmo santuário, cem anos antes, entalhando runas de proteção.',
      'Sua voz ecoa no templo: “Se o mundo esquecer, que ao menos este eco permaneça.”',
      'Você recuperou: O PRIMEIRO ECO!',
    ], () => {
      state.quests['first_echo'].stage = 6;
      this.hud.updateQuest();
      this.hud.toast('MEMÓRIA RESGATADA  •  RETORNE A ELIAS', true);
    });
  }

  private handleCollectMedallion(): void {
    if (state.hasItem('elias_medallion')) return;

    sound.playMemoryCollect();
    state.addItem('elias_medallion');
    state.addDiary('Encontrei o medalhão de Maren entre as ruínas ao sul.');
    if (state.quests['medallion']?.status === 'active') state.quests['medallion'].stage = 1;
    this.medallionSprite.setVisible(false);
    this.hud.updateQuest();

    this.dialogueBox.show('ASTERION', [
      'Entre os escombros luminosos da velha lareira, um medalhão de prata brilha.',
      'Há um nome delicadamente gravado na borda: “Maren”.',
      'Você guardou o Medalhão de Maren no seu alforje.',
    ], () => {
      this.hud.toast('ITEM COLETADO: MEDALHÃO DE MAREN');
    });
  }

  private handleCollectShard1(): void {
    if (state.hasItem('echo_shard_1')) return;

    sound.playMemoryCollect();
    state.addItem('echo_shard_1');
    state.addMemory('mem_shard_1');
    state.addDiary('Encontrei o Eco Disperso I na ilha do rio.');
    if (state.quests['shards']?.status === 'active') state.quests['shards'].stage = 1;
    this.shard1Sprite.setVisible(false);
    this.hud.updateQuest();
    this.hud.toast('ITEM COLETADO: ECO DISPERSO I');
  }

  private advanceFirstEcho(stage: number): void {
    const quest = state.quests['first_echo'];
    if (!quest || quest.status !== 'active' || quest.stage >= stage) return;
    quest.stage = stage;
    this.hud.updateQuest();
  }

  private updateQuestZones(): void {
    const quest = state.quests['first_echo'];
    if (!quest || quest.status !== 'active') return;

    const x = this.player.x;
    const y = this.player.y;
    const inVillage = x >= 560 && x <= 1240 && y >= 760 && y <= 1230;
    const nearShrine = x >= 920 && x <= 1280 && y >= 260 && y <= 470;
    const insideShrine = x >= 980 && x <= 1220 && y >= 125 && y <= 285;
    const nearFragment = Phaser.Math.Distance.Between(x, y, 1100, 140) <= 125;

    if (inVillage && !state.has('zone:village')) state.fire('zone:village');
    if (inVillage && quest.stage === 0) this.advanceFirstEcho(1);

    if (nearShrine) {
      if (!state.has('zone:shrine')) state.fire('zone:shrine');
      this.advanceFirstEcho(3);
    }

    if (state.realm === 'remembered' && insideShrine) {
      if (!state.has('zone:shrine_remembered')) state.fire('zone:shrine_remembered');
      this.advanceFirstEcho(4);
    }

    if (state.realm === 'remembered' && nearFragment && !state.hasItem('memory_fragment_1')) {
      if (!state.has('zone:fragment_seen')) state.fire('zone:fragment_seen');
      this.advanceFirstEcho(5);
    }

    // A etapa de retorno exige uma segunda entrada no vilarejo após recuperar o eco.
    if (inVillage && quest.stage === 6 && state.hasItem('memory_fragment_1') && !state.has('zone:village:return')) {
      state.fire('zone:village');
      state.fire('zone:village:return');
      this.advanceFirstEcho(7);
    }
  }

  private handleCollectShard2(): void {
    if (state.hasItem('echo_shard_2')) return;

    sound.playMemoryCollect();
    state.addItem('echo_shard_2');
    state.addMemory('mem_shard_2');
    state.addDiary('Encontrei o Eco Disperso II junto ao arco antigo da clareira oriental.');
    if (state.quests['shards']?.status === 'active') state.quests['shards'].stage = 2;
    this.shard2Sprite.setVisible(false);
    this.hud.updateQuest();
    this.hud.toast('ITEM COLETADO: ECO DISPERSO II');
  }

  // --- Dynamic Compass Navigation Resolver ---

  private resolveActiveQuestTarget(): CompassTarget | null {
    const q1 = state.quests['first_echo'];
    const hasEcho = state.hasItem('memory_fragment_1');

    if (!q1 || q1.status === 'active') {
      if (!hasEcho) {
        // Destination is Sanctuary Gate or Crystal Altar
        if (state.realm === 'living') {
          return { x: 1100, y: 310, name: 'Santuário de Asterion' };
        } else {
          return { x: 1100, y: 150, name: 'Altar das Memórias' };
        }
      } else {
        // Return to Elias in village
        return { x: 580, y: 870, name: 'Elias (Vilarejo)' };
      }
    }

    // Side Quests
    const qMedallion = state.quests['medallion'];
    if (qMedallion && qMedallion.status === 'active') {
      if (!state.hasItem('elias_medallion')) {
        return { x: 420, y: 1530, name: 'Ruínas do Sul' };
      } else {
        return { x: 580, y: 870, name: 'Devolver a Elias' };
      }
    }

    const qShards = state.quests['shards'];
    if (qShards && qShards.status === 'active') {
      if (!state.hasItem('echo_shard_1')) {
        return { x: 2280, y: 940, name: 'Eco Disperso I' };
      }
      if (!state.hasItem('echo_shard_2')) {
        return { x: 2160, y: 890, name: 'Eco Disperso II' };
      }
      return { x: 2160, y: 940, name: 'Lyra (Clareira)' };
    }

    return null;
  }

  // --- Main Update Loop ---

  update(time: number, delta: number): void {
    state.playTime += delta / 1000;

    // Handle Modal Toggle Shortcuts
    if (Phaser.Input.Keyboard.JustDown(this.keys.ESC)) {
      if (this.inventoryModal.isOpen) {
        this.inventoryModal.close();
      } else if (this.journalModal.isOpen) {
        this.journalModal.close();
      } else if (this.dialogueBox.isOpen) {
        this.dialogueBox.close();
      } else {
        if (this.pauseModal.isOpen) this.pauseModal.close();
        else this.pauseModal.open();
      }
      return;
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.I)) {
      if (!this.dialogueBox.isOpen && !this.pauseModal.isOpen && !this.journalModal.isOpen) {
        if (this.inventoryModal.isOpen) this.inventoryModal.close();
        else this.inventoryModal.open();
      }
      return;
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.J)) {
      if (!this.dialogueBox.isOpen && !this.pauseModal.isOpen && !this.inventoryModal.isOpen) {
        if (this.journalModal.isOpen) this.journalModal.close();
        else this.journalModal.open();
      }
      return;
    }

    // Reality Switch (Q)
    if (Phaser.Input.Keyboard.JustDown(this.keys.Q)) {
      if (!this.dialogueBox.isOpen && !this.inventoryModal.isOpen && !this.journalModal.isOpen && !this.pauseModal.isOpen) {
        this.toggleReality();
      }
      return;
    }

    // Interaction (E or Space)
    if (Phaser.Input.Keyboard.JustDown(this.keys.E) || Phaser.Input.Keyboard.JustDown(this.keys.SPACE)) {
      this.interact();
    }

    // Hide every mobile gameplay control while a dialogue or modal is open.
    const uiBlocked = this.dialogueBox.isOpen || this.inventoryModal.isOpen || this.journalModal.isOpen || this.pauseModal.isOpen;
    this.touchControls?.setVisible(!uiBlocked);
    if (uiBlocked) {
      this.touchMoveX = 0;
      this.touchMoveY = 0;
      this.player.setVelocity(0, 0);
      this.player.anims.stop();
      this.nemoSelected = false;
      this.hud.hidePrompt();
      this.touchInteractButton?.setVisible(false);
      this.touchInteractLabel?.setVisible(false);
      return;
    }

    // Player 8-direction movement
    const speed = 210;
    let vx = 0;
    let vy = 0;

    if (this.cursors.left.isDown || this.keys.A.isDown || this.touchMoveX < 0) vx -= speed;
    if (this.cursors.right.isDown || this.keys.D.isDown || this.touchMoveX > 0) vx += speed;
    if (this.cursors.up.isDown || this.keys.W.isDown || this.touchMoveY < 0) vy -= speed;
    if (this.cursors.down.isDown || this.keys.S.isDown || this.touchMoveY > 0) vy += speed;

    if (vx !== 0 && vy !== 0) {
      vx *= 0.7071;
      vy *= 0.7071;
    }

    this.player.setVelocity(vx, vy);

    // Animations & Facing
    if (vx !== 0 || vy !== 0) {
      this.stepDistance += delta;
      if (this.stepDistance > 320) {
        this.stepDistance = 0;
        sound.playFootstep();
      }

      if (Math.abs(vx) > Math.abs(vy)) {
        if (vx < 0) {
          this.facingDir = 'left';
          this.player.play('hero-left', true);
        } else {
          this.facingDir = 'right';
          this.player.play('hero-right', true);
        }
      } else {
        if (vy < 0) {
          this.facingDir = 'up';
          this.player.play('hero-up', true);
        } else {
          this.facingDir = 'down';
          this.player.play('hero-down', true);
        }
      }
    } else {
      this.player.anims.stop();
      const idleFrame = this.facingDir === 'down' ? 0 : this.facingDir === 'left' ? 4 : this.facingDir === 'right' ? 8 : 12;
      this.player.setFrame(idleFrame);
    }

    // -------------------------------------------------------------
    // NEMO COMPANION SMOOTH FLOATING PHYSICS
    // -------------------------------------------------------------
    // NEMO acompanha o viajante com atraso suave, mantendo distância e
    // ficando naturalmente atrás da direção de movimento (sem "grudar" nele).
    const playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    const velocity = playerBody.velocity;
    const nemoSpeed = velocity.length();
    let followX = 0;
    let followY = 0;

    if (nemoSpeed > 12) {
      followX = -(velocity.x / nemoSpeed) * 84;
      followY = -(velocity.y / nemoSpeed) * 84;
    } else {
      if (this.facingDir === 'left') followX = 84;
      else if (this.facingDir === 'right') followX = -84;
      else if (this.facingDir === 'up') followY = 84;
      else followY = -84;
    }

    const floatBob = Math.sin(time * 0.0032) * 6;
    const targetNemoX = this.player.x + followX;
    const targetNemoY = this.player.y + followY + floatBob;
    const followBlend = 1 - Math.exp(-delta / 190);

    this.nemo.x = Phaser.Math.Linear(this.nemo.x, targetNemoX, followBlend);
    this.nemo.y = Phaser.Math.Linear(this.nemo.y, targetNemoY, followBlend);

    // Sync state position for save
    state.player.x = this.player.x;
    state.player.y = this.player.y;
    state.player.dir = this.facingDir;
    this.updateQuestZones();

    // -------------------------------------------------------------
    // FLOATING QUEST COMPASS NAVIGATION ARROW
    // -------------------------------------------------------------
    this.currentCompassTarget = this.resolveActiveQuestTarget();
    this.questCompass.update(this.player.x, this.player.y, this.currentCompassTarget, state.realm);
    if (this.currentCompassTarget) {
      const dist = Math.hypot(this.currentCompassTarget.x - this.player.x, this.currentCompassTarget.y - this.player.y);
      this.hud.updateCompassDistance(dist / 16);
    }

    // Check nearest interactable
    this.updateNearestInteractable();
  }

  private updateNearestInteractable(): void {
    let closestWorldObject: Interactable | null = null;
    let closestCompanion: Interactable | null = null;
    let bestWorldDistance = Number.POSITIVE_INFINITY;
    let bestCompanionDistance = Number.POSITIVE_INFINITY;

    for (const item of this.interactables) {
      if (item.reality && item.reality !== 'both' && item.reality !== state.realm) {
        continue;
      }
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, item.x, item.y);
      if (d >= item.radius) continue;

      // NPCs e objetos do cenário têm prioridade sobre a conversa opcional com NEMO.
      if (item.name === 'NEMO') {
        if (d < bestCompanionDistance) {
          bestCompanionDistance = d;
          closestCompanion = item;
        }
      } else if (d < bestWorldDistance) {
        bestWorldDistance = d;
        closestWorldObject = item;
      }
    }

    if (this.nemoSelected) {
      const nemoDistance = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.nemo.x, this.nemo.y);
      if (nemoDistance <= 150) {
        closestCompanion = {
          x: this.nemo.x, y: this.nemo.y, radius: 150,
          name: 'NEMO', actionName: 'Conversar', reality: 'both',
          onInteract: () => this.handleNemoDialogue(),
        };
      } else {
        this.nemoSelected = false;
      }
    }

    const closest = closestWorldObject ?? closestCompanion;
    this.nearestTarget = closest;
    this.touchInteractButton?.setVisible(Boolean(closest));
    this.touchInteractLabel?.setVisible(Boolean(closest));

    if (closest) {
      // O indicador permanece fixo no canto do HUD; nunca acompanha a cabeça do NPC.
      this.hud.showPrompt(0, 0, closest.actionName, closest.name);
    } else {
      this.hud.hidePrompt();
    }
  }
}
