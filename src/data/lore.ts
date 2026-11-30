import { DialogueEntry, HintDef, RegionDef, ZoneDef } from '../types';

const N = (text: string) => ({ speaker: '', text });

/** Pickups: diálogo curto + efeitos (item, memória, flags). */
export const PICKUPS: Record<string, DialogueEntry> = {
  memory_fragment_1: {
    id: 'pick_fragment',
    lines: [
      N('O fragmento dourado pulsa sobre o altar como um coração que se recusa a parar.'),
      N('Ao tocá-lo, o santuário se dissolve. Um salão de pedra e luz. Suas mãos sobre o altar. Uma voz que você conhece: "Se o mundo esquecer, que ao menos um eco permaneça."'),
      N('A visão se parte em mil faíscas. Você sabe agora que já esteve aqui antes.'),
    ],
    effects: [
      { giveItem: 'memory_fragment_1' },
      { memory: 'mem_first_echo' },
      { log: 'Toquei o Primeiro Eco no santuário e tive uma visão: eu já estive aqui antes.' },
      { fire: 'interact:memory_fragment_1' },
    ],
  },
  echo_shard_1: {
    id: 'pick_shard_1',
    lines: [N('Entre as pedras da ilha, um cristal azul vibra em silêncio. Ao tocá-lo, você ouve uma lanterna sendo acesa.')],
    effects: [{ giveItem: 'echo_shard_1' }, { memory: 'mem_shard_1' }, { log: 'Encontrei o Eco Disperso I na ilha do rio.' }],
  },
  echo_shard_2: {
    id: 'pick_shard_2',
    lines: [N('Ao pé da árvore antiga, um cristal azul cintila. Você ouve risos de crianças e o farfalhar de uma promessa.')],
    effects: [{ giveItem: 'echo_shard_2' }, { memory: 'mem_shard_2' }, { log: 'Encontrei o Eco Disperso II na clareira escondida.' }],
  },
  echo_shard_3: {
    id: 'pick_shard_3',
    lines: [N('No centro do cofre, o último cristal repousa sobre a pedra. Ao tocá-lo, você se vê de joelhos, desenhando um mapa sem fim.')],
    effects: [{ giveItem: 'echo_shard_3' }, { memory: 'mem_shard_3' }, { log: 'Recuperei o Eco Disperso III no cofre selado do santuário.' }],
  },
  elias_medallion: {
    id: 'pick_medallion',
    lines: [N('Entre as flores fantasmas do jardim, um medalhão de prata ainda brilha. Gravado nele, um nome: Maren.')],
    effects: [{ giveItem: 'elias_medallion' }, { log: 'Achei o medalhão de Maren na antiga casa de Elias (apenas no Mundo Lembrado).' }],
  },
  vault_letter: {
    id: 'pick_letter',
    lines: [N('Sobre a mesa de pedra repousa uma carta intacta, como se o tempo a respeitasse. A letra é a sua.')],
    effects: [{ giveItem: 'vault_letter' }, { log: 'Encontrei no cofre uma carta escrita por mim mesmo: a Carta do Cartógrafo.' }],
  },
};

/** Textos de exame de objetos do cenário, por realidade. */
export const EXAMINE: Record<string, { living?: string[]; remembered?: string[] }> = {
  well: {
    living: ['O poço secou há muito tempo. Do fundo vem apenas um som distante, como risadas abafadas.'],
    remembered: ['O poço transborda de luz. Dentro dele, vozes antigas cantam uma canção de ninar.'],
  },
  sign: {
    living: ['Uma placa torta: "← Floresta Esquecida · ↑ Santuário · → Ponte (destruída)". A seta da esquerda foi riscada.'],
    remembered: ['A placa brilha: "← Trilha dos Esquecidos · ↑ Santuário · → Ponte dos Despedidos". Existe um caminho a oeste que o presente esqueceu.'],
  },
  board: {
    living: ['Papéis ilegíveis, comidos pela umidade. Apenas um desenho resiste: um mapa dentro de um mapa.'],
    remembered: ['"FESTIVAL DAS LANTERNAS — Praça de Asterion, ao anoitecer. Que ninguém esqueça de acender a sua luz."'],
  },
  campfire: {
    living: ['Restos de uma fogueira. As cinzas ainda estão mornas: alguém esteve aqui. Ou foi você?'],
    remembered: ['O fogo azul queima sem lenha. Ele lembra de ter sido aceso.'],
  },
  grave: {
    living: ['A pedra não tem nome. Quem foi enterrado aqui foi esquecido antes mesmo de morrer.'],
    remembered: ['Um nome surge na pedra por um instante e some. Você quase consegue lê-lo.'],
  },
  bridge: {
    living: ['Restos de uma ponte. Do outro lado do rio, uma luz parece acesa. Se a ponte existe em algum lugar, é na lembrança.'],
    remembered: ['A ponte inteira, banhada em luz. Cada tábua guarda um adeus.'],
  },
  cairn: {
    living: ['Uma pilha de pedras empilhadas com cuidado. Alguém marcou este lugar para não esquecê-lo.'],
    remembered: ['As pedras da pilha brilham. Cada uma é uma lembrança que alguém deixou aqui.'],
  },
  inscription: {
    living: ['Runas gastas pelo tempo. Há algo escrito aqui, mas apenas a lembrança consegue lê-lo.'],
  },
  pedestal_remembered: {
    remembered: ['O sigilo brilha, mas não responde. Estranho: parece que apenas no presente a pedra se move.'],
  },
};

export const INSCRIPTION_ENTRY: DialogueEntry = {
  id: 'inscription_read',
  lines: [
    N('As runas se acendem em dourado, uma a uma:'),
    N('"Primeiro a Lua, que guarda o silêncio. Depois o Sol, que desperta. Por fim a Estrela, que lembra."'),
    N('"Que os sigilos sejam tocados no mundo presente, pois só ele obedece à pedra."'),
  ],
  effects: [{ memory: 'mem_sigils' }, { log: 'Li a inscrição do santuário: a ordem dos sigilos é Lua, Sol, Estrela (ativados no Mundo Vivo).' }, { fire: 'read:sigils' }],
};

export const ZONES: ZoneDef[] = [
  { id: 'village', rect: [24, 17, 40, 28], flag: 'zone:village' },
  { id: 'shrine', rect: [25, 10, 38, 17], flag: 'zone:shrine' },
  { id: 'shrine_remembered', rect: [25, 2, 38, 17], realm: 'remembered', flag: 'zone:shrine_remembered' },
  { id: 'fragment_seen', rect: [27, 3, 36, 7], realm: 'remembered', flag: 'zone:fragment_seen' },
  { id: 'plaza_remembered', rect: [26, 19, 37, 26], realm: 'remembered', flag: 'zone:plaza_remembered', effects: [{ memory: 'mem_plaza' }] },
  { id: 'bridge', rect: [41, 22, 44, 28], realm: 'living', flag: 'zone:bridge' },
  {
    id: 'bridge_remembered',
    rect: [44, 22, 51, 28],
    realm: 'remembered',
    flag: 'zone:bridge_remembered',
    effects: [{ memory: 'mem_bridge' }],
  },
  { id: 'island', rect: [51, 14, 59, 35], flag: 'zone:island' },
  { id: 'glade', rect: [4, 2, 15, 12], flag: 'zone:glade' },
  { id: 'vault', rect: [39, 9, 44, 13], flag: 'zone:vault' },
];

export const REGIONS: RegionDef[] = [
  { name: 'Cofre Selado', rect: [38, 8, 45, 14] },
  { name: 'Santuário Antigo', rect: [24, 2, 39, 14] },
  { name: 'Clareira Esquecida', rect: [3, 1, 16, 13] },
  { name: 'Ilha do Rio', rect: [50, 14, 60, 35] },
  { name: 'Ponte dos Despedidos', rect: [43, 22, 51, 28] },
  { name: 'Vilarejo de Asterion', rect: [20, 14, 42, 34] },
  { name: 'Clareira do Despertar', rect: [4, 26, 16, 35] },
];

export const HINTS: HintDef[] = [
  { on: 'intro:done', id: 'h_intro', text: 'Hm? Você acordou! Toque em mim quando quiser conversar.' },
  { on: 'zone:village', id: 'h_village', text: 'Asterion... já foi uma cidade viva. Sinto ecos nestas pedras.' },
  { on: 'zone:shrine', id: 'h_shrine', text: 'O santuário! O portão interno está soterrado. Será que o Mundo Lembrado o guarda inteiro? Use o amuleto de realidade no canto da tela.' },
  { on: 'realm:remembered_used', id: 'h_realm', text: 'Sentiu? O mesmo lugar, outra lembrança. Caminhos, objetos e pessoas mudam entre os mundos.' },
  { on: 'zone:fragment_seen', id: 'h_fragment', text: 'Ali! Um fragmento de memória pulsando. Aproxime-se e use o botão de interação.' },
  { on: 'zone:bridge', id: 'h_bridge_living', text: 'A ponte está partida... mas ela deve existir em outra lembrança. Use o amuleto de realidade.' },
  { on: 'zone:bridge_remembered', id: 'h_bridge', text: 'Uma ponte inteira! Só lembranças atravessam rios esquecidos. Não troque de mundo no meio dela!' },
  { on: 'zone:island', id: 'h_island', text: 'Há alguém ali. Sinto um eco muito antigo.' },
  { on: 'zone:glade', id: 'h_glade', text: 'Uma clareira que a floresta escondeu... procure algo que brilhe.' },
  { on: 'read:sigils', id: 'h_sigils', text: 'Lua, Sol, Estrela... mas as pedras só se movem no presente! Volte ao Mundo Vivo e toque os pedestais.' },
  { on: 'puzzle:sigils_solved', id: 'h_vault', text: 'O cofre se abriu! Entre — mas o brilho verdadeiro só aparece na lembrança.' },
];
