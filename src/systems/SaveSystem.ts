import { SAVE_KEY } from '../config';
import { SaveData } from '../types';
import { bus } from './Events';
import { state } from './GameState';

export const SaveSystem = {
  hasSave(): boolean {
    try {
      return localStorage.getItem(SAVE_KEY) !== null;
    } catch {
      return false;
    }
  },

  save(silent = false): boolean {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state.snapshot()));
      if (!silent) bus.emit('save:done');
      return true;
    } catch {
      bus.emit('notify', 'Não foi possível salvar o jogo neste navegador.', 'warn');
      return false;
    }
  },

  load(): boolean {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw) as SaveData;
      if (data.version !== 1) return false;
      state.restore(data);
      return true;
    } catch {
      return false;
    }
  },

  clear(): void {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      /* ignora */
    }
  },
};
