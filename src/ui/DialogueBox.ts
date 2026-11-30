import Phaser from 'phaser';
import { sound } from '../systems/SoundSystem';
import { isMobileDevice } from '../systems/MobileDisplay';

export interface DialogueData {
  speaker: string;
  lines: string[];
  onComplete?: () => void;
}

export class DialogueBox {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private portrait: Phaser.GameObjects.Sprite;
  private speakerText: Phaser.GameObjects.Text;
  private speakerBadgeGraphic: Phaser.GameObjects.Graphics;
  private messageText: Phaser.GameObjects.Text;
  private continueChevron: Phaser.GameObjects.Text;
  private continueHint: Phaser.GameObjects.Text;
  private continueButton: Phaser.GameObjects.Container;

  private currentData: DialogueData | null = null;
  private lineIndex = 0;
  private fullText = '';
  private displayedLength = 0;
  private isTyping = false;
  private typeTimer: Phaser.Time.TimerEvent | null = null;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    const { width, height } = scene.scale;

    const boxW = Math.min(1080, width - 80);
    const boxH = 175;
    const boxY = height - 120;
    const boxX = width / 2;

    // 1. Ornate Panel Background (Dark Obsidian with double gold rim)
    const panelGraphic = scene.add.graphics();
    panelGraphic.fillStyle(0x070e17, 0.97);
    panelGraphic.fillRoundedRect(boxX - boxW / 2, boxY - boxH / 2, boxW, boxH, 10);

    // Double filigree gold border
    panelGraphic.lineStyle(2.5, 0xd4bc82, 0.95);
    panelGraphic.strokeRoundedRect(boxX - boxW / 2, boxY - boxH / 2, boxW, boxH, 10);
    panelGraphic.lineStyle(1, 0x6e5228, 0.65);
    panelGraphic.strokeRoundedRect(boxX - boxW / 2 + 4, boxY - boxH / 2 + 4, boxW - 8, boxH - 8, 8);

    // Corner diamond studs
    const drawStud = (x: number, y: number) => {
      panelGraphic.fillStyle(0xf5eedb, 0.95);
      panelGraphic.beginPath();
      panelGraphic.moveTo(x, y - 4);
      panelGraphic.lineTo(x + 4, y);
      panelGraphic.lineTo(x, y + 4);
      panelGraphic.lineTo(x - 4, y);
      panelGraphic.closePath();
      panelGraphic.fillPath();
    };
    drawStud(boxX - boxW / 2 + 9, boxY - boxH / 2 + 9);
    drawStud(boxX + boxW / 2 - 9, boxY - boxH / 2 + 9);
    drawStud(boxX - boxW / 2 + 9, boxY + boxH / 2 - 9);
    drawStud(boxX + boxW / 2 - 9, boxY + boxH / 2 - 9);

    // 2. Character Portrait Frame
    const portX = boxX - boxW / 2 + 90;
    const portY = boxY;
    const portOuter = scene.add.circle(portX, portY, 54, 0x111e2c).setStrokeStyle(2.5, 0xd4bc82);
    const portInner = scene.add.circle(portX, portY, 49, 0x091119);

    this.portrait = scene.add.sprite(portX, portY, 'hero-walk', 0).setScale(1.3);

    // 3. Elevated Speaker Nameplate
    const nameplateX = portX + 75;
    const nameplateY = boxY - boxH / 2 - 12;
    this.speakerBadgeGraphic = scene.add.graphics();

    this.speakerText = scene.add.text(nameplateX + 24, nameplateY + 6, 'NEMO', {
      fontFamily: 'Cinzel',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#8fe8f7',
      letterSpacing: 2,
    });

    // 4. Main Dialogue Text
    this.messageText = scene.add.text(nameplateX, boxY - 32, '', {
      fontFamily: 'DM Sans',
      fontSize: '15px',
      color: '#f5f0e1',
      wordWrap: { width: boxW - 220 },
      lineSpacing: 8,
    });

    // 5. Animated Continue Chevron & Hint
    this.continueChevron = scene.add.text(boxX + boxW / 2 - 35, boxY + boxH / 2 - 28, '▼', {
      fontFamily: 'Cinzel',
      fontSize: '14px',
      color: '#ffd97d',
    }).setOrigin(0.5);

    scene.tweens.add({
      targets: this.continueChevron,
      y: '+=5',
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.continueHint = scene.add.text(boxX + boxW / 2 - 50, boxY + boxH / 2 - 28, isMobileDevice() ? 'TOQUE PARA AVANCAR' : 'CLIQUE OU TOQUE PARA AVANCAR', {
      fontFamily: 'DM Sans',
      fontSize: '10px',
      fontStyle: 'bold',
      color: '#93a7ba',
      letterSpacing: 1,
    }).setOrigin(1, 0.5);

    // Dedicated mobile dialogue action. Gameplay controls are hidden while this is shown.
    const continueButtonBg = scene.add.graphics();
    continueButtonBg.fillStyle(0x263b4b, 1);
    continueButtonBg.fillRoundedRect(-72, -19, 144, 38, 8);
    continueButtonBg.lineStyle(2, 0xd4bc82, 1);
    continueButtonBg.strokeRoundedRect(-72, -19, 144, 38, 8);
    const continueButtonText = scene.add.text(0, 0, 'CONTINUAR  >', {
      fontFamily: 'Cinzel', fontSize: '12px', fontStyle: 'bold',
      color: '#ffe6a4', letterSpacing: 1,
    }).setOrigin(0.5);
    this.continueChevron.setVisible(!isMobileDevice());
    this.continueButton = scene.add.container(boxX + boxW / 2 - 104, boxY + boxH / 2 - 27, [
      continueButtonBg,
      continueButtonText,
    ]).setSize(144, 38).setInteractive({ useHandCursor: true });
    this.continueButton.on('pointerdown', () => this.advance());
    this.continueButton.setVisible(isMobileDevice());
    this.continueHint.setVisible(!isMobileDevice());

    // Click anywhere on panel to advance
    const clickZone = scene.add.rectangle(boxX, boxY, boxW, boxH, 0x000000, 0.001).setInteractive({ useHandCursor: true });
    clickZone.on('pointerdown', () => this.advance());

    this.container = scene.add.container(0, 0, [
      panelGraphic,
      clickZone,
      portOuter,
      portInner,
      this.portrait,
      this.speakerBadgeGraphic,
      this.speakerText,
      this.messageText,
      this.continueChevron,
      this.continueHint,
      this.continueButton,
    ]);
    this.container.setScrollFactor(0).setDepth(300).setVisible(false);
  }

  public show(speaker: string, lines: string[], onComplete?: () => void): void {
    this.currentData = { speaker, lines, onComplete };
    this.lineIndex = 0;
    this.setSpeakerVisuals(speaker);
    this.container.setVisible(true);
    this.startLine();
  }

  public advance(): void {
    if (!this.container.visible || !this.currentData) return;

    if (this.isTyping) {
      if (this.typeTimer) this.typeTimer.remove();
      this.isTyping = false;
      this.messageText.setText(this.fullText);
      this.continueChevron.setVisible(!isMobileDevice());
      sound.playDialogueBlip();
      return;
    }

    sound.playInteract();
    this.lineIndex++;
    if (this.lineIndex < this.currentData.lines.length) {
      this.startLine();
    } else {
      this.close();
    }
  }

  private startLine(): void {
    if (!this.currentData) return;
    this.fullText = this.currentData.lines[this.lineIndex];
    this.displayedLength = 0;
    this.isTyping = true;
    this.messageText.setText('');
    this.continueChevron.setVisible(false);

    if (this.typeTimer) this.typeTimer.remove();

    this.typeTimer = this.scene.time.addEvent({
      delay: 22,
      repeat: this.fullText.length - 1,
      callback: () => {
        this.displayedLength++;
        this.messageText.setText(this.fullText.substring(0, this.displayedLength));
        if (this.displayedLength % 3 === 0) {
          sound.playDialogueBlip();
        }
        if (this.displayedLength >= this.fullText.length) {
          this.isTyping = false;
          this.continueChevron.setVisible(!isMobileDevice());
        }
      },
    });
  }

  private setSpeakerVisuals(speaker: string): void {
    const s = speaker.toUpperCase();
    this.speakerText.setText(s);

    const { width, height } = this.scene.scale;
    const boxW = Math.min(1080, width - 80);
    const boxH = 175;
    const boxY = height - 120;
    const boxX = width / 2;
    const portX = boxX - boxW / 2 + 90;
    const nameplateX = portX + 75;
    const nameplateY = boxY - boxH / 2 - 14;

    const bg = this.speakerBadgeGraphic;
    bg.clear();

    const badgeW = Math.max(160, s.length * 11 + 50);
    const badgeH = 28;

    bg.fillStyle(0x0c1724, 0.98);
    bg.fillRoundedRect(nameplateX, nameplateY, badgeW, badgeH, 6);
    bg.lineStyle(1.5, 0xd4bc82, 0.95);
    bg.strokeRoundedRect(nameplateX, nameplateY, badgeW, badgeH, 6);

    let gemColor = 0xffd97d;

    if (s.includes('NEMO')) {
      this.speakerText.setColor('#8bf0ff');
      this.portrait.setTexture('nemo-float', 0).setScale(1.25);
      gemColor = 0x8bf0ff;
    } else if (s.includes('ELIAS')) {
      this.speakerText.setColor('#f5d693');
      this.portrait.setTexture('elias-walk', 0).setScale(1.15);
      gemColor = 0xf5d693;
    } else if (s.includes('LYRA')) {
      this.speakerText.setColor('#d8c2ff');
      this.portrait.setTexture('lyra-walk', 0).setScale(1.25);
      gemColor = 0xb48eff;
    } else {
      this.speakerText.setColor('#f4ead7');
      this.portrait.setTexture('hero-walk', 0).setScale(1.2);
    }

    // Gemstone on nameplate
    bg.fillStyle(gemColor, 1);
    bg.fillCircle(nameplateX + 14, nameplateY + 14, 5);
    bg.lineStyle(1, 0xffffff, 0.8);
    bg.strokeCircle(nameplateX + 14, nameplateY + 14, 5);
  }

  public close(): void {
    if (this.typeTimer) this.typeTimer.remove();
    this.container.setVisible(false);
    const cb = this.currentData?.onComplete;
    this.currentData = null;
    if (cb) cb();
  }

  public get isOpen(): boolean {
    return this.container.visible;
  }
}
