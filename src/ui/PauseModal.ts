import Phaser from 'phaser';
import { state } from '../systems/GameState';
import { SaveSystem } from '../systems/SaveSystem';
import { sound } from '../systems/SoundSystem';

export class PauseModal {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private musicVolumeText: Phaser.GameObjects.Text;
  private sfxVolumeText: Phaser.GameObjects.Text;
  private saveStatusText: Phaser.GameObjects.Text;
  private onOpenInventory?: () => void;
  private onOpenJournal?: () => void;

  constructor(scene: Phaser.Scene, callbacks?: { openInventory?: () => void; openJournal?: () => void }) {
    this.scene = scene;
    this.onOpenInventory = callbacks?.openInventory;
    this.onOpenJournal = callbacks?.openJournal;
    const { width, height } = scene.scale;

    const modalW = 540;
    const modalH = 520;

    const dimmer = scene.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.78);
    const frame = scene.add.rectangle(width / 2, height / 2, modalW, modalH, 0x0a141e, 0.98).setStrokeStyle(2, 0xd4bc82, 0.95);

    const title = scene.add.text(width / 2, height / 2 - modalH / 2 + 35, 'PAUSA', {
      fontFamily: 'Cinzel',
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#f0dfbe',
      letterSpacing: 4,
    }).setOrigin(0.5);

    const sub = scene.add.text(width / 2, height / 2 - modalH / 2 + 65, 'ECLIPSE: O DESPERTAR', {
      fontFamily: 'Cinzel',
      fontSize: '11px',
      color: '#d4bc82',
      letterSpacing: 3,
    }).setOrigin(0.5);

    let btnY = height / 2 - 130;
    const buttonActions: Array<{ y: number; action: () => void }> = [];
    const makeBtn = (text: string, action: () => void) => {
      buttonActions.push({ y: btnY, action });
      const bg = scene.add.rectangle(width / 2, btnY, 280, 38, 0x142433, 0.95).setStrokeStyle(1.5, 0xd4bc82).setInteractive({ useHandCursor: true });
      const txt = scene.add.text(width / 2, btnY, text, {
        fontFamily: 'Cinzel',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f2e8d3',
        letterSpacing: 2,
      }).setOrigin(0.5);

      bg.on('pointerover', () => {
        bg.setFillStyle(0x27435a, 1);
        bg.setStrokeStyle(2, 0xffe29d, 1);
        txt.setColor('#ffffff');
      });
      bg.on('pointerout', () => {
        bg.setFillStyle(0x142433, 0.95);
        bg.setStrokeStyle(1.5, 0xd4bc82);
        txt.setColor('#f2e8d3');
      });
      btnY += 48;
      return [bg, txt];
    };

    const resumeBtns = makeBtn('CONTINUAR', () => this.close());
    const journalBtns = makeBtn('MISSÕES & DIÁRIO (J)', () => {
      this.close();
      if (this.onOpenJournal) this.onOpenJournal();
    });
    const invBtns = makeBtn('INVENTÁRIO (I)', () => {
      this.close();
      if (this.onOpenInventory) this.onOpenInventory();
    });

    // Sound Controls Panel
    btnY += 10;
    const soundPanel = scene.add.rectangle(width / 2, btnY + 25, 340, 80, 0x0f1c28, 0.9).setStrokeStyle(1, 0x36546d);

    scene.add.text(width / 2 - 150, btnY + 8, 'Música:', { fontFamily: 'DM Sans', fontSize: '12px', color: '#b9cad6' });
    this.musicVolumeText = scene.add.text(width / 2 + 90, btnY + 8, `${Math.round(state.settings.music * 100)}%`, { fontFamily: 'DM Sans', fontSize: '12px', color: '#e8dcbf' }).setOrigin(1, 0);

    const musDown = scene.add.rectangle(width / 2 + 105, btnY + 14, 20, 20, 0x1f364a).setInteractive({ useHandCursor: true });
    scene.add.text(width / 2 + 105, btnY + 14, '-', { fontSize: '14px', color: '#fff' }).setOrigin(0.5);
    const musUp = scene.add.rectangle(width / 2 + 135, btnY + 14, 20, 20, 0x1f364a).setInteractive({ useHandCursor: true });
    scene.add.text(width / 2 + 135, btnY + 14, '+', { fontSize: '14px', color: '#fff' }).setOrigin(0.5);

    musDown.on('pointerdown', () => {
      state.settings.music = Math.max(0, parseFloat((state.settings.music - 0.2).toFixed(1)));
      state.saveSettings();
      sound.updateVolumes();
      this.musicVolumeText.setText(`${Math.round(state.settings.music * 100)}%`);
    });
    musUp.on('pointerdown', () => {
      state.settings.music = Math.min(1, parseFloat((state.settings.music + 0.2).toFixed(1)));
      state.saveSettings();
      sound.updateVolumes();
      this.musicVolumeText.setText(`${Math.round(state.settings.music * 100)}%`);
    });

    scene.add.text(width / 2 - 150, btnY + 38, 'Efeitos Sonoros:', { fontFamily: 'DM Sans', fontSize: '12px', color: '#b9cad6' });
    this.sfxVolumeText = scene.add.text(width / 2 + 90, btnY + 38, `${Math.round(state.settings.sfx * 100)}%`, { fontFamily: 'DM Sans', fontSize: '12px', color: '#e8dcbf' }).setOrigin(1, 0);

    const sfxDown = scene.add.rectangle(width / 2 + 105, btnY + 44, 20, 20, 0x1f364a).setInteractive({ useHandCursor: true });
    scene.add.text(width / 2 + 105, btnY + 44, '-', { fontSize: '14px', color: '#fff' }).setOrigin(0.5);
    const sfxUp = scene.add.rectangle(width / 2 + 135, btnY + 44, 20, 20, 0x1f364a).setInteractive({ useHandCursor: true });
    scene.add.text(width / 2 + 135, btnY + 44, '+', { fontSize: '14px', color: '#fff' }).setOrigin(0.5);

    sfxDown.on('pointerdown', () => {
      state.settings.sfx = Math.max(0, parseFloat((state.settings.sfx - 0.2).toFixed(1)));
      state.saveSettings();
      sound.updateVolumes();
      sound.playInteract();
      this.sfxVolumeText.setText(`${Math.round(state.settings.sfx * 100)}%`);
    });
    sfxUp.on('pointerdown', () => {
      state.settings.sfx = Math.min(1, parseFloat((state.settings.sfx + 0.2).toFixed(1)));
      state.saveSettings();
      sound.updateVolumes();
      sound.playInteract();
      this.sfxVolumeText.setText(`${Math.round(state.settings.sfx * 100)}%`);
    });

    btnY += 95;
    const saveBtns = makeBtn('SALVAR JOGO', () => {
      sound.playInteract();
      SaveSystem.save();
      this.saveStatusText.setText('Jogo salvo com sucesso no navegador!');
      this.scene.time.delayedCall(2500, () => this.saveStatusText.setText(''));
    });

    this.saveStatusText = scene.add.text(width / 2, btnY - 20, '', {
      fontFamily: 'DM Sans',
      fontSize: '11px',
      color: '#95e5b0',
    }).setOrigin(0.5);

    const exitBtns = makeBtn('MENU PRINCIPAL', () => {
      sound.playInteract();
      SaveSystem.save();
      this.close();
      this.scene.scene.start('MenuScene');
    });

    this.container = scene.add.container(0, 0, [
      dimmer,
      frame,
      title,
      sub,
      ...resumeBtns,
      ...journalBtns,
      ...invBtns,
      soundPanel,
      this.musicVolumeText,
      musDown,
      musUp,
      this.sfxVolumeText,
      sfxDown,
      sfxUp,
      ...saveBtns,
      this.saveStatusText,
      ...exitBtns,
    ]);
    this.container.setScrollFactor(0).setDepth(500).setVisible(false);
    const fit = Math.min(1, (width - 24) / modalW, (height - 24) / modalH);
    const offsetX = width / 2 * (1 - fit);
    const offsetY = height / 2 * (1 - fit);
    if (fit < 1) this.container.setScale(fit).setPosition(offsetX, offsetY);
    // Scene-level hit testing avoids touch/mouse misses on scaled container children.
    scene.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.container.visible) return;
      const localX = (pointer.x - offsetX) / fit;
      const localY = (pointer.y - offsetY) / fit;
      if (Math.abs(localX - width / 2) > 155) return;
      const hit = buttonActions.find((button) => Math.abs(localY - button.y) <= 24);
      hit?.action();
    });
  }

  public open(): void {
    sound.playInteract();
    this.musicVolumeText.setText(`${Math.round(state.settings.music * 100)}%`);
    this.sfxVolumeText.setText(`${Math.round(state.settings.sfx * 100)}%`);
    this.saveStatusText.setText('');
    this.container.setVisible(true);
  }

  public close(): void {
    sound.playInteract();
    this.container.setVisible(false);
  }

  public get isOpen(): boolean {
    return this.container.visible;
  }
}
