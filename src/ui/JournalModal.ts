import Phaser from 'phaser';
import { state } from '../systems/GameState';
import { QUESTS } from '../data/quests';
import { MEMORIES } from '../data/items';
import { sound } from '../systems/SoundSystem';

type Tab = 'quests' | 'memories' | 'diary';

export class JournalModal {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private contentContainer: Phaser.GameObjects.Container;
  private activeTab: Tab = 'quests';
  private tabButtons: Record<Tab, { bg: Phaser.GameObjects.Rectangle; txt: Phaser.GameObjects.Text }>;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    const { width, height } = scene.scale;

    const modalW = 900;
    const modalH = 560;

    const dimmer = scene.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.75);
    const frame = scene.add.rectangle(width / 2, height / 2, modalW, modalH, 0x0a141e, 0.98).setStrokeStyle(2, 0xd4bc82, 0.95);

    const title = scene.add.text(width / 2, height / 2 - modalH / 2 + 22, 'DIÁRIO DO CARTÓGRAFO  •  CRÔNICAS DE ASTERION', {
      fontFamily: 'Cinzel',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#f0dfbe',
      letterSpacing: 2,
    }).setOrigin(0.5);

    // Tab buttons
    const tabY = height / 2 - modalH / 2 + 60;
    const tabQuests = this.createTabButton(width / 2 - 180, tabY, 'MISSÕES');
    const tabMems = this.createTabButton(width / 2, tabY, 'MEMÓRIAS');
    const tabDiary = this.createTabButton(width / 2 + 180, tabY, 'CRÔNICAS');

    this.tabButtons = {
      quests: tabQuests,
      memories: tabMems,
      diary: tabDiary,
    };



    // Divider line
    const divider = scene.add.rectangle(width / 2, tabY + 24, modalW - 40, 2, 0xd4bc82, 0.4);

    // Content area
    this.contentContainer = scene.add.container(width / 2 - modalW / 2 + 35, tabY + 45);

    // Close button
    const closeBtn = scene.add.rectangle(width / 2 + modalW / 2 - 40, height / 2 - modalH / 2 + 22, 28, 28, 0x182a3a).setStrokeStyle(1, 0xd4bc82).setInteractive({ useHandCursor: true });
    const closeTxt = scene.add.text(width / 2 + modalW / 2 - 40, height / 2 - modalH / 2 + 22, '✕', { fontFamily: 'Cinzel', fontSize: '13px', color: '#f3e5c9' }).setOrigin(0.5);


    const footerTxt = scene.add.text(width / 2, height / 2 + modalH / 2 - 20, 'CLIQUE NO ÍCONE PARA FECHAR', {
      fontFamily: 'DM Sans',
      fontSize: '11px',
      color: '#7e909e',
      letterSpacing: 1,
    }).setOrigin(0.5);

    this.container = scene.add.container(0, 0, [
      dimmer,
      frame,
      title,
      tabQuests.bg,
      tabQuests.txt,
      tabMems.bg,
      tabMems.txt,
      tabDiary.bg,
      tabDiary.txt,
      divider,
      this.contentContainer,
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
      if (!this.container.visible) return;
      const x = (pointer.x - offsetX) / fit;
      const y = (pointer.y - offsetY) / fit;
      if (Math.abs(y - tabY) <= 22) {
        if (Math.abs(x - (width / 2 - 180)) <= 75) this.switchTab('quests');
        else if (Math.abs(x - width / 2) <= 75) this.switchTab('memories');
        else if (Math.abs(x - (width / 2 + 180)) <= 75) this.switchTab('diary');
      }
      const closeX = width / 2 + modalW / 2 - 40;
      const closeY = height / 2 - modalH / 2 + 22;
      if (Math.abs(x - closeX) <= 20 && Math.abs(y - closeY) <= 20) this.close();
    });
  }

  private createTabButton(x: number, y: number, text: string) {
    const bg = this.scene.add.rectangle(x, y, 140, 32, 0x152535, 0.9).setStrokeStyle(1.5, 0x486b8a).setInteractive({ useHandCursor: true });
    const txt = this.scene.add.text(x, y, text, {
      fontFamily: 'Cinzel',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#cfdee8',
      letterSpacing: 1,
    }).setOrigin(0.5);

    return { bg, txt };
  }

  public open(tab: Tab = 'quests'): void {
    sound.playInteract();
    this.switchTab(tab);
    this.container.setVisible(true);
  }

  public close(): void {
    sound.playInteract();
    this.container.setVisible(false);
  }

  public get isOpen(): boolean {
    return this.container.visible;
  }

  private switchTab(tab: Tab): void {
    sound.playInteract();
    this.activeTab = tab;

    // Update tab visual states
    (Object.keys(this.tabButtons) as Tab[]).forEach((t) => {
      const active = t === tab;
      this.tabButtons[t].bg.setFillStyle(active ? 0x243e54 : 0x111e2b, 0.95);
      this.tabButtons[t].bg.setStrokeStyle(1.5, active ? 0xd4bc82 : 0x3b5368);
      this.tabButtons[t].txt.setColor(active ? '#f5edd8' : '#8fa2b2');
    });

    this.contentContainer.removeAll(true);

    if (tab === 'quests') {
      this.renderQuests();
    } else if (tab === 'memories') {
      this.renderMemories();
    } else {
      this.renderDiary();
    }
  }

  private renderQuests(): void {
    let curY = 0;
    const questsList = ['first_echo', 'medallion', 'shards'];

    questsList.forEach((qId) => {
      const def = QUESTS[qId];
      const prog = state.quests[qId];
      if (!def) return;

      const isCompleted = prog?.status === 'completed';
      const isActive = prog?.status === 'active' || (!prog && qId === 'first_echo');

      const cardW = 830;
      const cardH = 105;
      const cardBg = this.scene.add.rectangle(cardW / 2, curY + cardH / 2, cardW, cardH, 0x101d2a, 0.85).setStrokeStyle(1, isCompleted ? 0x6ab987 : isActive ? 0xd4bc82 : 0x324759);

      const titleTxt = this.scene.add.text(25, curY + 16, def.title, {
        fontFamily: 'Cinzel',
        fontSize: '14px',
        fontStyle: 'bold',
        color: isCompleted ? '#8ee2ad' : isActive ? '#f5e4c4' : '#8899a6',
      });

      const badgeColor = isCompleted ? '#8ee2ad' : isActive ? '#f0cf8e' : '#738391';
      const badgeText = isCompleted ? 'CONCLUÍDA' : isActive ? 'EM ANDAMENTO' : 'BLOQUEADA';
      const badge = this.scene.add.text(cardW - 30, curY + 16, badgeText, {
        fontFamily: 'Cinzel',
        fontSize: '10px',
        fontStyle: 'bold',
        color: badgeColor,
        letterSpacing: 1,
      }).setOrigin(1, 0);

      const summaryTxt = this.scene.add.text(25, curY + 42, def.summary, {
        fontFamily: 'DM Sans',
        fontSize: '12px',
        color: '#b6c6d4',
        wordWrap: { width: cardW - 50 },
      });

      let currentObjective = '';
      if (isCompleted) {
        currentObjective = `✦ ${def.reward.title}: ${def.reward.text}`;
      } else if (isActive) {
        const stageIdx = prog ? prog.stage : 0;
        const stage = def.stages[Math.min(stageIdx, def.stages.length - 1)];
        currentObjective = `➤ Objetivo Atual: ${stage ? stage.text : 'Explore'}`;
      } else {
        currentObjective = 'Desbloqueie conversando com os habitantes de Asterion.';
      }

      const objTxt = this.scene.add.text(25, curY + 74, currentObjective, {
        fontFamily: 'DM Sans',
        fontSize: '11px',
        fontStyle: 'italic',
        color: isCompleted ? '#a8ebc2' : '#e4caa0',
        wordWrap: { width: cardW - 50 },
      });

      this.contentContainer.add([cardBg, titleTxt, badge, summaryTxt, objTxt]);
      curY += cardH + 15;
    });
  }

  private renderMemories(): void {
    const list = state.memories;
    const countTxt = this.scene.add.text(10, 0, `Memórias Resgatadas: ${list.length} / 8`, {
      fontFamily: 'Cinzel',
      fontSize: '13px',
      color: '#ecd6a2',
      letterSpacing: 1,
    });
    this.contentContainer.add(countTxt);

    if (list.length === 0) {
      const empty = this.scene.add.text(415, 160, 'Nenhuma memória recuperada ainda.\nAlterne para o Mundo Lembrado (Q) nos altares e marcos de Asterion.', {
        fontFamily: 'DM Sans',
        fontSize: '13px',
        color: '#768897',
        align: 'center',
      }).setOrigin(0.5);
      this.contentContainer.add(empty);
      return;
    }

    let curY = 30;
    list.forEach((memId) => {
      const mem = MEMORIES[memId];
      if (!mem) return;

      const cardW = 830;
      const cardH = 80;
      const bg = this.scene.add.rectangle(cardW / 2, curY + cardH / 2, cardW, cardH, 0x111c28, 0.9).setStrokeStyle(1, 0x9378c2);

      const t = this.scene.add.text(20, curY + 12, `✧  ${mem.title}`, {
        fontFamily: 'Cinzel',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#e5d3ff',
      });

      const body = this.scene.add.text(20, curY + 36, mem.text, {
        fontFamily: 'DM Sans',
        fontSize: '12px',
        color: '#cbd6e2',
        wordWrap: { width: cardW - 40 },
        lineSpacing: 4,
      });

      this.contentContainer.add([bg, t, body]);
      curY += cardH + 12;
    });
  }

  private renderDiary(): void {
    const list = state.diary;
    const header = this.scene.add.text(10, 0, 'Crônicas do Cartógrafo', {
      fontFamily: 'Cinzel',
      fontSize: '13px',
      color: '#ecd6a2',
    });
    this.contentContainer.add(header);

    if (list.length === 0) {
      const empty = this.scene.add.text(415, 160, 'Nenhuma anotação registrada ainda.\nConverse com os NPCs para registrar novas notas.', {
        fontFamily: 'DM Sans',
        fontSize: '13px',
        color: '#768897',
        align: 'center',
      }).setOrigin(0.5);
      this.contentContainer.add(empty);
      return;
    }

    let curY = 30;
    list.forEach((entry, idx) => {
      const cardW = 830;
      const cardH = 55;
      const bg = this.scene.add.rectangle(cardW / 2, curY + cardH / 2, cardW, cardH, 0x111d29, 0.85).setStrokeStyle(1, 0x3f5c76);

      const num = this.scene.add.text(20, curY + 12, `[Registro #${idx + 1}]`, {
        fontFamily: 'Cinzel',
        fontSize: '11px',
        color: '#d4bc82',
      });

      const txt = this.scene.add.text(20, curY + 28, entry.text, {
        fontFamily: 'DM Sans',
        fontSize: '12px',
        color: '#ccd9e6',
        wordWrap: { width: cardW - 40 },
      });

      this.contentContainer.add([bg, num, txt]);
      curY += cardH + 10;
    });
  }
}
