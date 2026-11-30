export type Realm = 'living' | 'remembered';
export type Dir = 'down' | 'left' | 'right' | 'up';
export type GameMode = 'play' | 'dialogue' | 'menu' | 'cutscene';
export type QuestStatus = 'inactive' | 'active' | 'completed';
export type ItemKind = 'fragment' | 'document' | 'object';

export interface Settings {
  music: number;
  sfx: number;
  hints: boolean;
}

export interface QuestRef {
  id: string;
  status?: QuestStatus;
  minStage?: number;
}

/** Condição declarativa usada por diálogos e dicas. */
export interface Condition {
  flags?: string[];
  notFlags?: string[];
  realm?: Realm;
  quest?: QuestRef;
  hasItem?: string;
  notHasItem?: string;
}

/** Efeito declarativo aplicado ao final de um diálogo / ao entrar em uma zona. */
export interface Effect {
  fire?: string;
  startQuest?: string;
  giveItem?: string;
  removeItem?: string;
  memory?: string;
  notify?: string;
  sfx?: string;
  log?: string;
}

export interface DialogueLine {
  speaker: string;
  text: string;
}

export interface DialogueEntry {
  id: string;
  when?: Condition;
  lines: DialogueLine[];
  effects?: Effect[];
}

export interface QuestStageDef {
  flag: string;
  text: string;
  /** Se verdadeiro, só conclui com um evento novo (ignora flags antigas). */
  fresh?: boolean;
}

export interface QuestReward {
  title: string;
  text: string;
  items?: string[];
  memories?: string[];
}

export interface QuestDef {
  id: string;
  title: string;
  kind: 'main' | 'side';
  summary: string;
  stages: QuestStageDef[];
  reward: QuestReward;
}

export interface QuestProgress {
  status: QuestStatus;
  stage: number;
}

export interface ItemDef {
  id: string;
  name: string;
  kind: ItemKind;
  icon: string;
  description: string;
  text?: string;
}

export interface MemoryDef {
  id: string;
  title: string;
  text: string;
}

export interface ZoneDef {
  id: string;
  /** [x0, y0, x1, y1) em tiles */
  rect: [number, number, number, number];
  realm?: Realm;
  flag: string;
  effects?: Effect[];
}

export interface RegionDef {
  name: string;
  rect: [number, number, number, number];
}

export interface HintDef {
  on: string;
  id: string;
  text: string;
  when?: Condition;
}

export interface DiaryEntry {
  text: string;
  at: number;
}

export interface SaveData {
  version: 1;
  savedAt: number;
  flags: string[];
  quests: Record<string, QuestProgress>;
  inventory: string[];
  memories: string[];
  diary: DiaryEntry[];
  realm: Realm;
  player: { x: number; y: number; dir: Dir };
  playTime: number;
}
