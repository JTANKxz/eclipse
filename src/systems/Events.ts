import Phaser from 'phaser';

/**
 * Barramento de eventos global. Eventos usados:
 *  flag(flag)                 – uma flag de progresso foi disparada
 *  notify(text, kind)         – mostrar notificação
 *  dialogue:open(entry)       – abrir caixa de diálogo
 *  dialogue:closed(entry)
 *  realm:changed(realm)
 *  quest:started(def) / quest:stage(def, index) / quest:completed(def)
 *  item:added(id) / item:removed(id) / memory:added(id)
 *  region(name)               – região atual mudou
 *  prompt(text | null)        – indicador de interação
 *  save:done
 */
export const bus = new Phaser.Events.EventEmitter();
