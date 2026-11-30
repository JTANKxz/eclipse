import Phaser from 'phaser';
import { SaveSystem } from '../systems/SaveSystem';
import { state } from '../systems/GameState';
import { sound } from '../systems/SoundSystem';
import { enterMobileImmersive } from '../systems/MobileDisplay';

export class MenuScene extends Phaser.Scene {
  private tutorialOverlay?: Phaser.GameObjects.Container;
  private launchButton?: Phaser.GameObjects.Rectangle;
  private launchGlow?: Phaser.GameObjects.Graphics;

  constructor() {
    super('MenuScene');
  }

  create(): void {
    const { width, height } = this.scale;

    // A capa oficial é a própria tela inicial: sem um segundo menu genérico
    // competindo com a arte e sem reconstruir o lettering em HTML.
    const cover = this.add.image(width / 2, height / 2, 'eclipse-cover').setDepth(0);
    const coverScale = Math.max(width / cover.width, height / cover.height);
    cover.setScale(coverScale);

    // Vinheta leve para manter os comandos legíveis em qualquer resolução.
    const vignette = this.add.graphics().setDepth(1);
    vignette.fillGradientStyle(0x080315, 0x080315, 0x080315, 0x080315, 0.10, 0.10, 0.42, 0.42);
    vignette.fillRect(0, 0, width, height);

    // O botão JOGAR já faz parte da capa. Esta área invisível recebe o clique
    // exatamente sobre ele, preservando a composição original.
    this.launchGlow = this.add.graphics().setDepth(2);
    this.launchGlow.fillStyle(0xb68cff, 0.16);
    this.launchGlow.lineStyle(2, 0xe0c7ff, 0.8);
    this.launchGlow.fillRoundedRect(width * 0.372, height * 0.612, width * 0.256, height * 0.105, 28);
    this.launchGlow.strokeRoundedRect(width * 0.372, height * 0.612, width * 0.256, height * 0.105, 28);
    this.launchGlow.setAlpha(0);

    this.launchButton = this.add.rectangle(width / 2, height * 0.665, width * 0.27, height * 0.14, 0xffffff, 0.001)
      .setDepth(3)
      .setInteractive({ useHandCursor: true });

    this.launchButton.on('pointerover', () => {
      this.launchGlow?.setAlpha(1);
      this.tweens.add({ targets: this.launchGlow!, alpha: 0.55, duration: 500, yoyo: true, repeat: -1 });
    });
    this.launchButton.on('pointerout', () => {
      this.tweens.killTweensOf(this.launchGlow!);
      this.launchGlow?.setAlpha(0);
    });
    this.launchButton.on('pointerdown', () => this.launchGame(false));

    const footer = this.add.graphics().setDepth(4);
    footer.fillStyle(0x080315, 0.62);
    footer.fillRoundedRect(width / 2 - 210, height - 46, 420, 30, 14);
    footer.lineStyle(1, 0xa78be0, 0.45);
    footer.strokeRoundedRect(width / 2 - 210, height - 46, 420, 30, 14);

    this.add.text(width / 2, height - 31, 'ENTER  JOGAR     •     N  NOVA JORNADA     •     C  CONTINUAR', {
      fontFamily: 'Arial',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#d8c8ff',
      letterSpacing: 1.4,
    }).setOrigin(0.5).setDepth(5);

    this.input.keyboard?.on('keydown-ENTER', () => this.launchGame(false));
    this.input.keyboard?.on('keydown-SPACE', () => this.launchGame(false));
    this.input.keyboard?.on('keydown-N', () => this.launchGame(true));
    this.input.keyboard?.on('keydown-C', () => this.launchGame(false));
    this.input.keyboard?.on('keydown-H', () => this.showTutorialModal());

    // Pulso discreto no botão para dar vida à capa sem distrair.
    this.tweens.add({
      targets: this.launchGlow,
      alpha: { from: 0.08, to: 0.22 },
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private launchGame(newGame: boolean): void {
    // User gesture: request native fullscreen and landscape before entering the world.
    enterMobileImmersive();
    sound.playInteract();
    sound.startAmbientMusic();

    if (newGame || !SaveSystem.hasSave()) {
      state.reset();
    } else {
      SaveSystem.load();
    }

    this.scene.start('WorldScene');
  }

  private showTutorialModal(): void {
    if (this.tutorialOverlay) {
      this.tutorialOverlay.setVisible(true);
      return;
    }

    const { width, height } = this.scale;
    const dimmer = this.add.rectangle(width / 2, height / 2, width, height, 0x05020d, 0.82).setInteractive();
    const panel = this.add.graphics();
    panel.fillStyle(0x100b20, 0.98);
    panel.fillRoundedRect(width / 2 - 350, height / 2 - 225, 700, 450, 18);
    panel.lineStyle(2, 0xa88be8, 0.95);
    panel.strokeRoundedRect(width / 2 - 350, height / 2 - 225, 700, 450, 18);
    panel.lineStyle(1, 0x57417f, 0.75);
    panel.strokeRoundedRect(width / 2 - 342, height / 2 - 217, 684, 434, 14);

    const title = this.add.text(width / 2, height / 2 - 184, 'GUIA DE JORNADA', {
      fontFamily: 'Cinzel',
      fontSize: '21px',
      fontStyle: 'bold',
      color: '#e8d7ff',
      letterSpacing: 3,
    }).setOrigin(0.5);

    const controls = [
      'Use o controle direcional para explorar Asterion.',
      'Quando um personagem ou objeto puder ser usado,',
      'o botão de interação aparecerá no canto da tela.',
      'Toque no próprio NEMO para pedir orientação.',
      'Use o amuleto no alto da tela para alternar entre as realidades.',
      '',
      'O Mundo Lembrado revela caminhos, pontes e memórias apagadas.',
      'Observe o brilho dos objetos e siga o indicador de objetivo.',
    ].join('\n');

    const desc = this.add.text(width / 2 - 285, height / 2 - 128, controls, {
      fontFamily: 'Arial',
      fontSize: '15px',
      color: '#d9d0e8',
      lineSpacing: 12,
    });

    const close = this.add.rectangle(width / 2, height / 2 + 182, 170, 42, 0x38265c, 1)
      .setStrokeStyle(1.5, 0xc9adff, 0.95)
      .setInteractive({ useHandCursor: true });
    const closeText = this.add.text(width / 2, height / 2 + 182, 'VOLTAR', {
      fontFamily: 'Cinzel',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#f3eaff',
      letterSpacing: 2,
    }).setOrigin(0.5);

    close.on('pointerdown', () => {
      sound.playInteract();
      this.tutorialOverlay?.setVisible(false);
    });

    this.tutorialOverlay = this.add.container(0, 0, [dimmer, panel, title, desc, close, closeText]).setDepth(20);
  }
}
