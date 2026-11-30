import { DiaryEntry, Dir, GameMode, QuestProgress, Realm, SaveData, Settings } from '../types';
import { SETTINGS_KEY, SPAWN } from '../config';
import { bus } from './Events';

const DEFAULT_SETTINGS: Settings = { music: 0.55, sfx: 0.8, hints: true };

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<Settings>) };
  } catch {
    /* ignora armazenamento indisponível */
  }
  return { ...DEFAULT_SETTINGS };
}

class GameState {
  flags = new Set<string>();
  quests: Record<string, QuestProgress> = {};
  inventory: string[] = [];
  memories: string[] = [];
  diary: DiaryEntry[] = [];
  realm: Realm = 'living';
  player: { x: number; y: number; dir: Dir } = { x: SPAWN.x, y: SPAWN.y, dir: 'up' };
  playTime = 0;
  mode: GameMode = 'play';
  settings: Settings = loadSettings();
  private lockUntil = 0;

  reset(): void {
    this.flags.clear();
    this.quests = {};
    this.inventory = [];
    this.memories = [];
    this.diary = [];
    this.realm = 'living';
    this.player = { x: SPAWN.x, y: SPAWN.y, dir: 'up' };
    this.playTime = 0;
    this.mode = 'play';
    this.lockUntil = 0;
  }

  has(flag: string): boolean {
    return this.flags.has(flag);
  }

  /** Marca a flag (se ainda não existir) e sempre emite o evento (necessário para etapas "fresh"). */
  fire(flag: string): void {
    this.flags.add(flag);
    bus.emit('flag', flag);
  }

  hasItem(id: string): boolean {
    return this.inventory.includes(id);
  }

  addItem(id: string): boolean {
    if (this.inventory.includes(id)) return false;
    this.inventory.push(id);
    bus.emit('item:added', id);
    this.fire(`item:${id}`);
    return true;
  }

  removeItem(id: string): void {
    const i = this.inventory.indexOf(id);
    if (i < 0) return;
    this.inventory.splice(i, 1);
    bus.emit('item:removed', id);
  }

  addMemory(id: string): boolean {
    if (this.memories.includes(id)) return false;
    this.memories.push(id);
    bus.emit('memory:added', id);
    this.fire(`memory:${id}`);
    return true;
  }

  addDiary(text: string): void {
    this.diary.push({ text, at: Math.floor(this.playTime) });
  }

  lockInput(ms: number): void {
    this.lockUntil = performance.now() + ms;
  }

  get inputLocked(): boolean {
    return performance.now() < this.lockUntil;
  }

  snapshot(): SaveData {
    return {
      version: 1,
      savedAt: Date.now(),
      flags: [...this.flags],
      quests: JSON.parse(JSON.stringify(this.quests)) as Record<string, QuestProgress>,
      inventory: [...this.inventory],
      memories: [...this.memories],
      diary: this.diary.map((d) => ({ ...d })),
      realm: this.realm,
      player: { ...this.player },
      playTime: this.playTime,
    };
  }

  restore(d: SaveData): void {
    this.reset();
    d.flags.forEach((f) => this.flags.add(f));
    this.quests = d.quests ?? {};
    this.inventory = d.inventory ?? [];
    this.memories = d.memories ?? [];
    this.diary = d.diary ?? [];
    this.realm = d.realm ?? 'living';
    this.player = { ...d.player };
    this.playTime = d.playTime ?? 0;
  }

  saveSettings(): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
    } catch {
      /* ignora */
    }
  }
}

export const state = new GameState();
