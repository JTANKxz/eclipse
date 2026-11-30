import Phaser from 'phaser';
import { state } from '../systems/GameState';
import { ITEMS } from '../data/items';
import { sound } from '../systems/SoundSystem';

export class InventoryModal {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private itemsListContainer: Phaser.GameObjects.Container;
  private detailTitle: Phaser.GameObjects.Text;
  private detailKind: Phaser.GameObjects.Text;
  private detailDesc: Phaser.GameObjects.Text;
  private readBtn: Phaser.GameObjects.Rectangle;
  private readBtnText: Phaser.GameObjects.Text;
  private selectedItemId: string | null = null;
  private documentModal: Phaser.GameObjects.Container | null = null;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    const { width, height } = scene.scale;

    const modalW = 860;
    const modalH = 540;

    // Dimmer
    const dimmer = scene.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.72);

    // Main frame
    const frame = scene.add.rectangle(width / 2, height / 2, modalW, modalH, 0x0a141e, 0.98).setStrokeStyle(2, 0xd4bc82, 0.95);
    const headerBar = scene.add.rectangle(width / 2, height / 2 - modalH / 2 + 32, modalW - 20, 2, 0xd4bc82, 0.4);

    const title = scene.add.text(width / 2, height / 2 - modalH / 2 + 20, 'ALFORJE  •  INVENTÁRIO DO VIAJANTE', {
      fontFamily: 'Cinzel',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#f0dfbe',
      letterSpacing: 2,
    }).setOrigin(0.5);

    // Left column: Items Grid
    this.itemsListContainer = scene.add.container(width / 2 - modalW / 2 + 30, height / 2 - modalH / 2 + 65);

    // Right column: Item Details
    const detailX = width / 2 + 40;
    const detailY = height / 2 - modalH / 2 + 75;
    const detailPanel = scene.add.rectangle(detailX + 175, detailY + 185, 360, 390, 0x111e2b, 0.85).setStrokeStyle(1, 0x36546d, 0.7);

    this.detailTitle = scene.add.text(detailX + 20, detailY + 25, 'Selecione um item', {
      fontFamily: 'Cinzel',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#f3e5c9',
      wordWrap: { width: 330 },
    });

    this.detailKind = scene.add.text(detailX + 20, detailY + 60, '', {
      fontFamily: 'DM Sans',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#8ab4ce',
      letterSpacing: 1,
    });

    this.detailDesc = scene.add.text(detailX + 20, detailY + 95, 'Seus itens, memórias e documentos coletados aparecerão aqui.', {
      fontFamily: 'DM Sans',
      fontSize: '13px',
      color: '#c4d3df',
      wordWrap: { width: 320 },
      lineSpacing: 6,
    });

    // Read Document Button
    this.readBtn = scene.add.rectangle(detailX + 180, detailY + 340, 240, 38, 0x243e54, 0.95).setStrokeStyle(1.5, 0xd4bc82).setInteractive({ useHandCursor: true }).setVisible(false);
    this.readBtnText = scene.add.text(detailX + 180, detailY + 340, 'LER DOCUMENTO', {
      fontFamily: 'Cinzel',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#f5edd8',
      letterSpacing: 1,
    }).setOrigin(0.5).setVisible(false);



    // Close button
    const closeBtn = scene.add.rectangle(width / 2 + modalW / 2 - 40, height / 2 - modalH / 2 + 20, 28, 28, 0x182a3a).setStrokeStyle(1, 0xd4bc82).setInteractive({ useHandCursor: true });
    const closeTxt = scene.add.text(width / 2 + modalW / 2 - 40, height / 2 - modalH / 2 + 20, '✕', { fontFamily: 'Cinzel', fontSize: '13px', color: '#f3e5c9' }).setOrigin(0.5);


    // Footer
    const footerTxt = scene.add.text(width / 2, height / 2 + modalH / 2 - 20, 'CLIQUE NO ÍCONE PARA FECHAR', {
      fontFamily: 'DM Sans',
      fontSize: '11px',
      color: '#7e909e',
      letterSpacing: 1,
    }).setOrigin(0.5);

    this.container = scene.add.container(0, 0, [
      dimmer,
      frame,
      headerBar,
      title,
      this.itemsListContainer,
      detailPanel,
      this.detailTitle,
      this.detailKind,
      this.detailDesc,
      this.readBtn,
      this.readBtnText,
      closeBtn,
      closeTxt,
      footerTxt,
    ]);
    this.container.setScrollFactor(0).setDepth(400).setVisible(false);
    const fit = Math.min(1, (width - 24) / modalW, (height - 24) / modalH);
    const offsetX = width / 2 * (1 - fit);
    const offsetY = height / 2 * (1 - fit);
    if (fit < 1) this.container.setScale(fit).setPosition(offsetX, offsetY);
    scene.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.container.visible || this.documentModal?.visible) return;
      const x = (pointer.x - offsetX) / fit;
      const y = (pointer.y - offsetY) / fit;
      const closeX = width / 2 + modalW / 2 - 40;
      const closeY = height / 2 - modalH / 2 + 20;
      if (Math.abs(x - closeX) <= 22 && Math.abs(y - closeY) <= 22) { this.close(); return; }
      const detailX = width / 2 + 40;
      const detailY = height / 2 - modalH / 2 + 75;
      if (this.readBtn.visible && Math.abs(x - (detailX + 180)) <= 125 && Math.abs(y - (detailY + 340)) <= 22) {
        const item = this.selectedItemId ? ITEMS[this.selectedItemId] : undefined;
        if (item?.text) this.showDocument(item.name, item.text);
        return;
      }
      const listX = width / 2 - modalW / 2 + 30;
      const listY = height / 2 - modalH / 2 + 65;
      state.inventory.forEach((itemId, idx) => {
        const cx = listX + (idx % 4) * 97 + 42.5;
        const cy = listY + Math.floor(idx / 4) * 97 + 42.5;
        if (Math.abs(x - cx) <= 44 && Math.abs(y - cy) <= 44) {
          this.selectItem(itemId);
          this.renderItems();
        }
      });
    });
  }

  public open(): void {
    sound.playInteract();
    this.renderItems();
    this.container.setVisible(true);
  }

  public close(): void {
    if (this.documentModal) {
      this.documentModal.destroy();
      this.documentModal = null;
    }
    sound.playInteract();
    this.container.setVisible(false);
  }

  public get isOpen(): boolean {
    return this.container.visible;
  }

  private renderItems(): void {
    this.itemsListContainer.removeAll(true);
    const list = state.inventory;

    if (list.length === 0) {
      const empty = this.scene.add.text(190, 180, 'Nenhum item na mochila ainda.\nExplore Asterion para encontrar ecos.', {
        fontFamily: 'DM Sans',
        fontSize: '13px',
        color: '#718494',
        align: 'center',
      }).setOrigin(0.5);
      this.itemsListContainer.add(empty);
      this.selectedItemId = null;
      this.detailTitle.setText('Mochila Vazia');
      this.detailKind.setText('');
      this.detailDesc.setText('Você ainda não coletou artefatos, fragmentos ou documentos.');
      this.readBtn.setVisible(false);
      this.readBtnText.setVisible(false);
      return;
    }

    const cols = 4;
    const cardSize = 85;
    const gap = 12;

    list.forEach((itemId, idx) => {
      const def = ITEMS[itemId];
      if (!def) return;

      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = col * (cardSize + gap) + cardSize / 2;
      const y = row * (cardSize + gap) + cardSize / 2;

      const card = this.scene.add.rectangle(x, y, cardSize, cardSize, 0x132230, 0.95).setStrokeStyle(1.5, this.selectedItemId === itemId ? 0xffdf88 : 0x3e5e78).setInteractive({ useHandCursor: true });

      // Icon badge
      const iconSymbol = def.kind === 'fragment' ? '✦' : def.kind === 'document' ? '📜' : '◈';
      const iconTxt = this.scene.add.text(x, y - 10, iconSymbol, {
        fontSize: '24px',
        color: def.kind === 'fragment' ? '#ffe08a' : '#cde4f7',
      }).setOrigin(0.5);

      const labelTxt = this.scene.add.text(x, y + 24, def.name, {
        fontFamily: 'Cinzel',
        fontSize: '8px',
        color: '#dfebf5',
        align: 'center',
        wordWrap: { width: cardSize - 10 },
      }).setOrigin(0.5);

      card.on('pointerdown', () => {
        sound.playInteract();
        this.selectItem(itemId);
        this.renderItems();
      });

      this.itemsListContainer.add([card, iconTxt, labelTxt]);
    });

    if (!this.selectedItemId && list.length > 0) {
      this.selectItem(list[0]);
    }
  }

  private selectItem(itemId: string): void {
    this.selectedItemId = itemId;
    const def = ITEMS[itemId];
    if (!def) return;

    this.detailTitle.setText(def.name);
    const kindLabel = def.kind === 'fragment' ? '✦  FRAGMENTO DE MEMÓRIA' : def.kind === 'document' ? '📜  DOCUMENTO HISTÓRICO' : '◈  OBJETO ESPECIAL';
    this.detailKind.setText(kindLabel);
    this.detailDesc.setText(def.description);

    const hasText = !!def.text;
    this.readBtn.setVisible(hasText);
    this.readBtnText.setVisible(hasText);
  }

  private showDocument(title: string, text: string): void {
    const { width, height } = this.scene.scale;
    const docDim = this.scene.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8).setInteractive();
    const docFrame = this.scene.add.rectangle(width / 2, height / 2, 600, 480, 0x181410, 0.98).setStrokeStyle(2, 0xd4bc82);
    const docBar = this.scene.add.rectangle(width / 2, height / 2 - 200, 520, 2, 0xd4bc82, 0.5);

    const docTitle = this.scene.add.text(width / 2, height / 2 - 215, title, {
      fontFamily: 'Cinzel',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#f5e3ba',
      letterSpacing: 1,
    }).setOrigin(0.5);

    const docBody = this.scene.add.text(width / 2, height / 2 - 20, text, {
      fontFamily: 'DM Sans',
      fontSize: '13px',
      color: '#ebd6b5',
      wordWrap: { width: 500 },
      lineSpacing: 8,
    }).setOrigin(0.5);

    const closeBtn = this.scene.add.rectangle(width / 2, height / 2 + 205, 140, 34, 0x33281c).setStrokeStyle(1.5, 0xd4bc82).setInteractive({ useHandCursor: true });
    const closeTxt = this.scene.add.text(width / 2, height / 2 + 205, 'FECHAR', { fontFamily: 'Cinzel', fontSize: '11px', color: '#f5edd8' }).setOrigin(0.5);

    closeBtn.on('pointerdown', () => {
      sound.playInteract();
      if (this.documentModal) {
        this.documentModal.destroy();
        this.documentModal = null;
      }
    });

    this.documentModal = this.scene.add.container(0, 0, [docDim, docFrame, docBar, docTitle, docBody, closeBtn, closeTxt]).setDepth(450);
  }
}
