import Phaser from 'phaser';
import { state } from '../systems/GameState';
import { QUESTS } from '../data/quests';
import { isMobileDevice } from '../systems/MobileDisplay';

export class HUD {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;

  // Reality Badge Elements
  private realityContainer: Phaser.GameObjects.Container;
  private gemGraphic: Phaser.GameObjects.Graphics;
  private realityTitle: Phaser.GameObjects.Text;
  private realitySubtitle: Phaser.GameObjects.Text;
  private realityAura: Phaser.GameObjects.Arc;

  // Quest Tracker Elements
  private questContainer: Phaser.GameObjects.Container;
  private questHeaderBadge: Phaser.GameObjects.Text;
  private questTitle: Phaser.GameObjects.Text;
  private questDesc: Phaser.GameObjects.Text;
  private questDistBadge: Phaser.GameObjects.Text;
  private questIcon: Phaser.GameObjects.Text;

  // Floating Action Prompt
  private promptContainer: Phaser.GameObjects.Container;
  private promptActionTxt: Phaser.GameObjects.Text;
  private promptTargetTxt: Phaser.GameObjects.Text;

  // Toast Container
  private toastContainer: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene, actions?: { toggleReality?: () => void; inventory?: () => void; journal?: () => void; menu?: () => void; interact?: () => void }) {
    this.scene = scene;
    const { width, height } = scene.scale;

    // ==============================================================
    // 1. TOP-LEFT: ORNATE REALITY AMULET / CREST (Authentic Game UI)
    // ==============================================================
    this.realityContainer = scene.add.container(26, 22).setSize(240, 58).setInteractive({ useHandCursor: true });
    // A troca de realidade é tratada pelo hit test da cena para garantir toque mobile.

    // Carved metallic backing plate with beveled edges
    const amuletBg = scene.add.graphics();
    amuletBg.fillStyle(0x070d14, 0.94);
    amuletBg.fillRoundedRect(0, 0, 240, 58, 8);
    // Double gold filigree border
    amuletBg.lineStyle(2, 0xd4bc82, 0.95);
    amuletBg.strokeRoundedRect(0, 0, 240, 58, 8);
    amuletBg.lineStyle(1, 0x7a633a, 0.6);
    amuletBg.strokeRoundedRect(3, 3, 234, 52, 6);

    // Corner decorative diamonds
    const drawDiamond = (x: number, y: number) => {
      amuletBg.fillStyle(0xf0dfbe, 0.95);
      amuletBg.beginPath();
      amuletBg.moveTo(x, y - 3);
      amuletBg.lineTo(x + 3, y);
      amuletBg.lineTo(x, y + 3);
      amuletBg.lineTo(x - 3, y);
      amuletBg.closePath();
      amuletBg.fillPath();
    };
    drawDiamond(7, 7);
    drawDiamond(233, 7);
    drawDiamond(7, 51);
    drawDiamond(233, 51);

    // Gem Medallion on left
    const gemBezel = scene.add.circle(34, 29, 21, 0x162432).setStrokeStyle(2, 0xd4bc82);
    this.realityAura = scene.add.circle(34, 29, 26, 0x4da970, 0.25);
    scene.tweens.add({
      targets: this.realityAura,
      scale: 1.15,
      alpha: 0.1,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.gemGraphic = scene.add.graphics();
    this.drawGemGraphic('living');

    // Text labels
    this.realityTitle = scene.add.text(68, 12, 'MUNDO VIVO', {
      fontFamily: 'Cinzel',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#d6ecc8',
      letterSpacing: 2,
      shadow: { offsetX: 0, offsetY: 2, color: '#000000', blur: 4, fill: true },
    });

    this.realitySubtitle = scene.add.text(68, 32, 'TOQUE PARA ALTERNAR', {
      fontFamily: 'DM Sans',
      fontSize: '10px',
      fontStyle: 'bold',
      color: '#95af9a',
      letterSpacing: 1,
    });

    this.realityContainer.add([
      amuletBg,
      this.realityAura,
      gemBezel,
      this.gemGraphic,
      this.realityTitle,
      this.realitySubtitle,
    ]);

    // ==============================================================
    // 2. TOP-RIGHT: ORNATE QUEST SCROLL BANNER
    // ==============================================================
    const qW = 340;
    const qH = 74;
    const qX = width - qW - 26;
    const qY = 22;

    this.questContainer = scene.add.container(qX, qY);

    // Carved banner with parchment texture overlay
    const questBg = scene.add.graphics();
    questBg.fillStyle(0x070e17, 0.94);
    questBg.fillRoundedRect(0, 0, qW, qH, 8);
    questBg.lineStyle(2, 0xd4bc82, 0.95);
    questBg.strokeRoundedRect(0, 0, qW, qH, 8);
    questBg.lineStyle(1, 0x7a633a, 0.5);
    questBg.strokeRoundedRect(3, 3, qW - 6, qH - 6, 6);

    // Top gold crest bar
    questBg.fillStyle(0x192d3f, 0.85);
    questBg.fillRoundedRect(4, 4, qW - 8, 22, 5);

    // Corner decorative diamond rivets
    drawDiamond(qX + 8 - qX, 8);
    drawDiamond(qX + qW - 8 - qX, 8);
    drawDiamond(qX + 8 - qX, qH - 8);
    drawDiamond(qX + qW - 8 - qX, qH - 8);

    this.questIcon = scene.add.text(14, 8, '✦', {
      fontSize: '13px',
      color: '#ffd97d',
    });

    this.questHeaderBadge = scene.add.text(32, 9, 'OBJETIVO ATUAL', {
      fontFamily: 'Cinzel',
      fontSize: '9px',
      fontStyle: 'bold',
      color: '#f0dfbe',
      letterSpacing: 2,
    });

    this.questDistBadge = scene.add.text(qW - 14, 9, '🧭 0m', {
      fontFamily: 'DM Sans',
      fontSize: '10px',
      fontStyle: 'bold',
      color: '#8fe1ff',
      letterSpacing: 1,
    }).setOrigin(1, 0);

    this.questTitle = scene.add.text(14, 30, 'THE FIRST ECHO', {
      fontFamily: 'Cinzel',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#f5e2b6',
      letterSpacing: 1,
    });

    this.questDesc = scene.add.text(14, 50, 'Converse com NEMO na praça.', {
      fontFamily: 'DM Sans',
      fontSize: '11px',
      color: '#b8c9d9',
      wordWrap: { width: qW - 28 },
    });

    this.questContainer.add([
      questBg,
      this.questIcon,
      this.questHeaderBadge,
      this.questDistBadge,
      this.questTitle,
      this.questDesc,
    ]);

    // ==============================================================
    // 3. FIXED INTERACTION ACTION — anchored to the HUD corner
    // ==============================================================
    this.promptContainer = scene.add.container(width - 148, height - 48);
    const promptBg = scene.add.graphics();
    promptBg.fillStyle(0x080d18, 0.97);
    promptBg.fillRoundedRect(-116, -25, 232, 50, 13);
    promptBg.lineStyle(2, 0xd4bc82, 0.98);
    promptBg.strokeRoundedRect(-116, -25, 232, 50, 13);
    promptBg.lineStyle(1, 0x8c6ac5, 0.7);
    promptBg.strokeRoundedRect(-112, -21, 224, 42, 10);
    const promptGem = scene.add.circle(-91, 0, 13, 0x6d43b5).setStrokeStyle(1.5, 0xe0c9ff);
    this.promptActionTxt = scene.add.text(-70, -12, 'INTERAGIR', {
      fontFamily: 'Cinzel', fontSize: '11px', fontStyle: 'bold',
      color: '#ffe599', letterSpacing: 1,
    });
    this.promptTargetTxt = scene.add.text(-70, 4, 'Objeto próximo', {
      fontFamily: 'DM Sans', fontSize: '10px', color: '#d1e3f2',
    });
    this.promptContainer.add([promptBg, promptGem, this.promptActionTxt, this.promptTargetTxt]);
    this.promptContainer.setSize(232, 50).setDepth(350).setVisible(false);

    // ==============================================================
    // 4. SIDE MENU: INVENTORY, JOURNAL AND PAUSE
    // ==============================================================
    const sideMenu = scene.add.container(width - 54, height / 2 - 38);
    const sideButtons: Phaser.GameObjects.GameObject[] = [];
    const addSideButton = (y: number, glyph: string, hint: string, action?: () => void) => {
      const bg = scene.add.rectangle(0, y, 50, 50, 0x08111b, 0.96).setStrokeStyle(1.5, 0xd4bc82).setInteractive({ useHandCursor: true });
      const icon = scene.add.text(0, y - 4, glyph, { fontFamily: 'Cinzel', fontSize: '21px', color: '#f0dfbe' }).setOrigin(0.5);
      const label = scene.add.text(0, y + 14, hint, { fontFamily: 'DM Sans', fontSize: '7px', fontStyle: 'bold', color: '#e8dcbf', letterSpacing: 1 }).setOrigin(0.5);
      const open = () => { if (action) action(); };
      bg.on('pointerover', () => bg.setFillStyle(0x294158, 1));
      bg.on('pointerout', () => bg.setFillStyle(0x08111b, 0.96));
      bg.on('pointerdown', open);
      icon.setInteractive({ useHandCursor: true }).on('pointerdown', open);
      label.setInteractive({ useHandCursor: true }).on('pointerdown', open);
      sideButtons.push(bg, icon, label);
    };
    addSideButton(0, '◇', 'ITENS');
    addSideButton(58, '▤', 'DIÁRIO');
    addSideButton(116, '≡', 'MENU');
    sideMenu.add(sideButtons);
    // Scene-level hit targets keep the entire side menu reliable on mouse and touch.
    scene.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const menuX = width - 54;
      if (pointer.x < menuX - 30 || pointer.x > menuX + 30) return;
      const firstY = height / 2 - 38;
      if (Math.abs(pointer.y - firstY) <= 30) actions?.inventory?.();
      else if (Math.abs(pointer.y - (firstY + 58)) <= 30) actions?.journal?.();
      else if (Math.abs(pointer.y - (firstY + 116)) <= 30) actions?.menu?.();
    });

    // ==============================================================
    // 5. TOAST NOTIFICATIONS (Centertop Banners)
    // ==============================================================
    this.toastContainer = scene.add.container(width / 2, 115).setDepth(200);

    // Master Container
    this.container = scene.add.container(0, 0, [
      this.realityContainer,
      this.questContainer,
      this.promptContainer,
      sideMenu,
      this.toastContainer,
    ]);
    this.container.setScrollFactor(0).setDepth(150);

    this.updateRealm(state.realm);
    this.updateQuest();
  }

  private drawGemGraphic(realm: 'living' | 'remembered'): void {
    const g = this.gemGraphic;
    g.clear();
    const cx = 34;
    const cy = 29;

    if (realm === 'living') {
      // Emerald / Sun facet
      g.fillStyle(0x389e5a, 1);
      g.fillCircle(cx, cy, 14);
      g.fillStyle(0x5edc85, 1);
      g.fillTriangle(cx, cy - 12, cx + 11, cy + 6, cx - 11, cy + 6);
      g.fillStyle(0xffe28a, 0.8);
      g.fillCircle(cx - 3, cy - 3, 4);
    } else {
      // Amethyst / Astral facet
      g.fillStyle(0x6f3ec9, 1);
      g.fillCircle(cx, cy, 14);
      g.fillStyle(0xae82ff, 1);
      g.fillTriangle(cx, cy - 12, cx + 11, cy + 6, cx - 11, cy + 6);
      g.fillStyle(0x9bf2ff, 0.9);
      g.fillCircle(cx - 3, cy - 3, 4);
    }
  }

  public updateRealm(realm: 'living' | 'remembered'): void {
    this.drawGemGraphic(realm);
    if (realm === 'living') {
      this.realityTitle.setText('MUNDO VIVO').setColor('#d6ecc8');
      this.realitySubtitle.setText('TOQUE PARA ALTERNAR').setColor('#95af9a');
      this.realityAura.setFillStyle(0x4da970, 0.28);
    } else {
      this.realityTitle.setText('MUNDO LEMBRADO').setColor('#e8d4ff');
      this.realitySubtitle.setText('TOQUE PARA RETORNAR').setColor('#b69fea');
      this.realityAura.setFillStyle(0x8a5cf0, 0.35);
    }
  }

  public updateQuest(): void {
    const q1 = QUESTS['first_echo'];
    const p1 = state.quests['first_echo'];

    if (!p1 || p1.status === 'active') {
      const stageIdx = p1 ? p1.stage : 0;
      const stage = q1.stages[Math.min(stageIdx, q1.stages.length - 1)];
      this.questHeaderBadge.setText('MISSÃO PRINCIPAL');
      this.questTitle.setText(q1.title);
      this.questDesc.setText(stage ? stage.text : 'Explore Asterion');
      this.questIcon.setText('✦').setColor('#ffd97d');
    } else if (p1.status === 'completed') {
      const medallion = state.quests['medallion'];
      const shards = state.quests['shards'];
      const sideId = medallion?.status === 'active'
        ? 'medallion'
        : shards?.status === 'active'
          ? 'shards'
          : null;

      if (sideId) {
        const side = state.quests[sideId]!;
        const qSide = QUESTS[sideId];
        this.questHeaderBadge.setText('MISSÃO SECUNDÁRIA');
        this.questTitle.setText(qSide.title);
        const stage = qSide.stages[Math.min(side.stage, qSide.stages.length - 1)];
        this.questDesc.setText(stage ? stage.text : 'Objetivo em andamento');
        this.questIcon.setText('◈').setColor('#8fe1ff');
      } else {
        this.questHeaderBadge.setText('MISSÃO CONCLUÍDA');
        this.questTitle.setText('ASTERION RESTAURADA');
        this.questDesc.setText('Explore o mundo e converse com os habitantes.');
        this.questIcon.setText('★').setColor('#95e5b0');
      }
    }
  }

  public updateCompassDistance(meters: number): void {
    this.questDistBadge.setText(`🧭 ${Math.round(meters)}m`);
  }

  public showPrompt(_x: number, _y: number, actionName: string, targetName: string): void {
    const { width, height } = this.scene.scale;
    this.promptContainer.setPosition(width - 148, height - 48);
    this.promptActionTxt.setText(actionName.toUpperCase());
    this.promptTargetTxt.setText(targetName);
    this.promptContainer.setVisible(!isMobileDevice());
  }

  public hidePrompt(): void {
    this.promptContainer.setVisible(false);
  }

  public toast(message: string, isBig = false): void {
    const bannerW = Math.max(340, message.length * 11 + 70);
    const bannerH = isBig ? 46 : 36;

    const bannerBg = this.scene.add.graphics();
    bannerBg.fillStyle(0x060c14, 0.96);
    bannerBg.fillRoundedRect(-bannerW / 2, -bannerH / 2, bannerW, bannerH, 8);
    bannerBg.lineStyle(2, isBig ? 0xffdf88 : 0x86b0cd, 0.95);
    bannerBg.strokeRoundedRect(-bannerW / 2, -bannerH / 2, bannerW, bannerH, 8);
    bannerBg.lineStyle(1, 0xd4bc82, 0.4);
    bannerBg.strokeRoundedRect(-bannerW / 2 + 3, -bannerH / 2 + 3, bannerW - 6, bannerH - 6, 6);

    const txt = this.scene.add.text(0, 0, message, {
      fontFamily: 'Cinzel',
      fontSize: isBig ? '13px' : '11px',
      fontStyle: 'bold',
      color: isBig ? '#ffe6a4' : '#edf6fc',
      letterSpacing: 2,
    }).setOrigin(0.5);

    const item = this.scene.add.container(0, 0, [bannerBg, txt]);
    this.toastContainer.add(item);

    item.setAlpha(0);
    this.scene.tweens.add({
      targets: item,
      alpha: 1,
      y: -8,
      duration: 300,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.scene.time.delayedCall(2400, () => {
          this.scene.tweens.add({
            targets: item,
            alpha: 0,
            y: -22,
            duration: 350,
            onComplete: () => item.destroy(),
          });
        });
      },
    });
  }

  public setVisible(v: boolean): void {
    this.container.setVisible(v);
  }
}
