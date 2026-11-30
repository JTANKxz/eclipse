import { DialogueEntry, DialogueLine } from '../types';

const N = (text: string): DialogueLine => ({ speaker: '', text });
const NEMO = (text: string): DialogueLine => ({ speaker: 'NEMO', text });
const ELIAS = (text: string): DialogueLine => ({ speaker: 'Elias', text });
const LYRA = (text: string): DialogueLine => ({ speaker: 'Lyra', text });
const MAREN = (text: string): DialogueLine => ({ speaker: 'Maren', text });

const ALL_SHARDS = ['item:echo_shard_1', 'item:echo_shard_2', 'item:echo_shard_3'];

export const INTRO: DialogueEntry = {
  id: 'intro',
  lines: [
    N('Você abre os olhos. O céu tem a cor de algo que esqueceu o próprio nome.'),
    N('Não há lembrança de onde você veio, nem de quem você é. Apenas o vento... e uma presença pequena e luminosa, pairando ao seu lado.'),
    N('Use o controle de movimento. Toque em NEMO para conversar e no amuleto para alternar entre os mundos.'),
  ],
  effects: [{ fire: 'intro:done' }],
};

/* ------------------------------------------------------------------ NEMO */
export const NEMO_DIALOGUES: DialogueEntry[] = [
  {
    id: 'nemo_intro',
    when: { notFlags: ['talk:nemo_intro'] },
    lines: [
      NEMO('Ah... você acordou. Tive medo de que o mundo tivesse esquecido você também.'),
      NEMO('Eu sou NEMO. Não sei quem você é, mas sinto o seu eco. É fraco... só que existe.'),
      NEMO('Há algo escondido no antigo santuário, ao norte, depois do vilarejo. Algo que pertence a você.'),
      NEMO('E lembre-se: pressione Q. Este mundo tem duas faces. Uma é o que existe agora. A outra é o que ainda é lembrado.'),
    ],
    effects: [
      { fire: 'talk:nemo_intro' },
      { notify: 'NEMO agora acompanha você.' },
      { log: 'Conheci NEMO, uma criatura luminosa que sente os ecos do mundo. Ele me falou de um santuário ao norte.' },
    ],
  },
  {
    id: 'nemo_chapter_done',
    when: { flags: ['chapter:complete'] },
    lines: [NEMO('Pela primeira vez em um século, o mundo está inteiro. Mas o Coração de Asterion ainda guarda segredos. Vamos?')],
  },
  {
    id: 'nemo_shards_all',
    when: { flags: ALL_SHARDS, notFlags: ['chapter:complete'] },
    lines: [NEMO('Os três Ecos estão cantando juntos na sua bolsa! Leve-os até Lyra, do outro lado do rio.')],
  },
  {
    id: 'nemo_side_bridge',
    when: { flags: ['quest:completed:first_echo'], notFlags: ['talk:lyra_met'] },
    lines: [
      NEMO('Do outro lado do rio eu sinto outra presença. Uma luz acesa, esperando.'),
      NEMO('A ponte só existe na lembrança. Atravesse no Mundo Lembrado — e não troque de mundo no meio do caminho!'),
    ],
  },
  {
    id: 'nemo_side_generic',
    when: { flags: ['quest:completed:first_echo'] },
    lines: [
      NEMO('Os ecos continuam espalhados. Procure o que só brilha no Mundo Lembrado.'),
      NEMO('E lembre-se: algumas portas só obedecem ao presente. Outras só abrem para a lembrança.'),
    ],
  },
  {
    id: 'nemo_return',
    when: { flags: ['item:memory_fragment_1'], notFlags: ['talk:elias_revelation'] },
    lines: [NEMO('Você viu aquilo? Era a sua voz... Volte ao vilarejo. Elias olhou para você como quem viu um fantasma.')],
  },
  {
    id: 'nemo_gate',
    when: { flags: ['zone:shrine'], notFlags: ['item:memory_fragment_1'] },
    lines: [
      NEMO('O portão interno está soterrado por escombros... mas no Mundo Lembrado ele ainda está de pé.'),
      NEMO('Use o amuleto de realidade e procure o brilho dourado.'),
    ],
  },
  {
    id: 'nemo_to_shrine',
    lines: [NEMO('O santuário fica ao norte do vilarejo. Siga o caminho de terra pela praça.')],
  },
];

/* ----------------------------------------------------------------- ELIAS */
export const ELIAS_DIALOGUES: DialogueEntry[] = [
  {
    id: 'elias_revelation',
    when: { flags: ['item:memory_fragment_1'], notFlags: ['talk:elias_revelation'] },
    lines: [
      ELIAS('Você trouxe de volta o Primeiro Eco... Então não era um sonho de velho.'),
      ELIAS('Há cem anos, Asterion foi tomada pelo Esquecimento. Primeiro sumiram os nomes. Depois os rostos. Por fim, as casas.'),
      ELIAS('Mas alguém subiu ao santuário e desenhou o Mundo Lembrado: um mapa sobre o mapa, para que o apagado ainda tivesse onde existir. Chamavam essa pessoa de Cartógrafo.'),
      ELIAS('Eu conheço o seu rosto das estátuas quebradas do santuário. Viajante... você não perdeu a memória. Você a entregou. Foi o preço do mapa.'),
      NEMO('Então o eco que eu senti não era fraco. Era um preço pago.'),
      ELIAS('Se quiser saber mais, procure os Ecos que se espalharam. E, se puder... encontre o que restou da minha filha, Maren. Ela desapareceu naquela noite.'),
    ],
    effects: [
      { log: 'Elias revelou: eu sou o Cartógrafo que entregou a própria memória para criar o Mundo Lembrado.' },
      { fire: 'talk:elias_revelation' },
      { startQuest: 'medallion' },
    ],
  },
  {
    id: 'elias_medallion_return',
    when: { hasItem: 'elias_medallion', notFlags: ['talk:elias_medallion_return'] },
    lines: [
      N('Elias segura o medalhão com as mãos trêmulas. Por um instante, a praça inteira parece prender a respiração.'),
      ELIAS('Maren... Ela usava isto na noite em que o Esquecimento chegou. Eu nem lembrava mais do nome dela. Agora lembro.'),
      ELIAS('Obrigado, viajante. Você devolveu mais do que um objeto. Devolveu uma filha.'),
    ],
    effects: [
      { removeItem: 'elias_medallion' },
      { fire: 'talk:elias_medallion_return' },
      { log: 'Devolvi o medalhão a Elias. Ele lembrou o nome de Maren.' },
    ],
  },
  {
    id: 'elias_waiting_medallion',
    when: { quest: { id: 'medallion', status: 'active' } },
    lines: [
      ELIAS('A casa onde moramos ficava ao sul da praça. O fogo a levou... mas dizem que, na lembrança, ela ainda está de pé.'),
      ELIAS('Se o medalhão de Maren ficou em algum lugar, foi lá.'),
    ],
  },
  {
    id: 'elias_after',
    when: { flags: ['talk:elias_revelation'] },
    lines: [ELIAS('Todas as noites eu acendo uma vela na janela, mesmo sem saber por quê. Agora sei: é para os que ainda voltam.')],
  },
  {
    id: 'elias_again',
    when: { flags: ['talk:elias_met'] },
    lines: [ELIAS('Eu conheço esses olhos... mas é impossível. Volte quando tiver uma lembrança para me mostrar.')],
  },
  {
    id: 'elias_first',
    lines: [
      ELIAS('Um forasteiro? Faz décadas que ninguém passa por Asterion.'),
      ELIAS('Cuidado com o santuário, ao norte. O que o mundo esquece costuma voltar... diferente.'),
      ELIAS('Há algo em você. Eu conheço esses olhos. Mas é impossível. Volte quando tiver uma lembrança para me mostrar.'),
    ],
    effects: [{ fire: 'talk:elias_met' }],
  },
];

/* ------------------------------------------------------------------ LYRA */
export const LYRA_DIALOGUES: DialogueEntry[] = [
  {
    id: 'lyra_finale',
    when: { flags: [...ALL_SHARDS, 'quest:completed:first_echo'], notFlags: ['chapter:complete'] },
    lines: [
      LYRA('Os três Ecos... e o Primeiro, que você carrega. Eu os sinto cantando juntos, como um coro que esperou um século.'),
      LYRA('Agora eu me lembro. Eu era sua aprendiz. Fui eu quem acendeu a lanterna na noite em que você desenhou o mapa.'),
      LYRA('Você não pediu para ser lembrado. Pediu que o mundo fosse. Mas eu me recuso a esquecer você.'),
      NEMO('E eu me recuso a deixar vocês dois sozinhos outra vez.'),
      N('Os Ecos se fundem em uma luz que atravessa o rio, o vilarejo e o santuário. Em algum lugar além de Asterion, um novo caminho se abre.'),
      LYRA('O Coração do Mundo nos espera. Mas isso... é outra jornada.'),
    ],
    effects: [
      { fire: 'talk:lyra_finale' },
      { log: 'Lyra se lembrou: era minha aprendiz. Os Ecos se reuniram e um novo caminho se abriu.' },
      { fire: 'chapter:complete' },
    ],
  },
  {
    id: 'lyra_wait_main',
    when: { flags: ALL_SHARDS, notFlags: ['quest:completed:first_echo'] },
    lines: [
      LYRA('Os três Ecos ressoam... mas falta algo. O Primeiro Eco, no coração do santuário. Traga-o primeiro.'),
      LYRA('Depois, fale com Elias. Ele sabe mais do que diz.'),
    ],
  },
  {
    id: 'lyra_after',
    when: { flags: ['chapter:complete'] },
    lines: [LYRA('O mundo ainda se lembra de nós. Isso basta... por enquanto.')],
  },
  {
    id: 'lyra_first_remembered',
    when: { realm: 'remembered', notFlags: ['talk:lyra_met'] },
    lines: [
      LYRA('Você atravessou a ponte que o mundo esqueceu. Poucos conseguem.'),
      LYRA('Meu nome é Lyra. Eu lembro de coisas que nunca aconteceram: uma noite sem estrelas, um mapa desenhado em luz... e um rosto igual ao seu.'),
      LYRA('Quando o mundo esqueceu, os Ecos se partiram. Há um aqui, na ilha. Outro numa clareira que a floresta escondeu. E o último dorme atrás de um selo no santuário.'),
      LYRA('Reúna os três e traga-os a mim. Talvez então eu me lembre de quem você é — e por que ainda me lembro de você.'),
    ],
    effects: [{ fire: 'talk:lyra_met' }, { startQuest: 'shards' }, { log: 'Conheci Lyra, na ilha do rio. Ela me pediu para reunir três Ecos dispersos.' }],
  },
  {
    id: 'lyra_first_living',
    when: { realm: 'living', notFlags: ['talk:lyra_met'] },
    lines: [
      LYRA('Você está deste lado do rio? Mas a ponte não existe... Ah. Você a atravessou como lembrança e voltou como presente. Esperto.'),
      LYRA('Meu nome é Lyra. Quando o mundo esqueceu, os Ecos se partiram em três: um aqui na ilha, outro numa clareira escondida e o último atrás de um selo no santuário.'),
      LYRA('Os Ecos só aparecem no Mundo Lembrado. Reúna-os e traga-os a mim. Talvez então eu me lembre de quem você é.'),
    ],
    effects: [{ fire: 'talk:lyra_met' }, { startQuest: 'shards' }, { log: 'Conheci Lyra, na ilha do rio. Ela me pediu para reunir três Ecos dispersos.' }],
  },
  {
    id: 'lyra_hint_vault',
    when: { flags: ['item:echo_shard_1', 'item:echo_shard_2'], notFlags: ['item:echo_shard_3'] },
    lines: [
      LYRA('Falta o último, atrás do selo do santuário. As pedras do pátio só se movem no presente — mas as runas só falam na lembrança.'),
      LYRA('Mundo e lembrança precisam concordar.'),
    ],
  },
  {
    id: 'lyra_hint',
    when: { flags: ['talk:lyra_met'] },
    lines: [
      LYRA('Ainda faltam Ecos. A ilha, a clareira escondida, o selo do santuário.'),
      LYRA('Onde a lembrança brilha, o presente costuma guardar a chave.'),
    ],
  },
];

/* ----------------------------------------------------------------- MAREN */
export const MAREN_DIALOGUES: DialogueEntry[] = [
  {
    id: 'maren_after',
    when: { flags: ['talk:elias_medallion_return'] },
    lines: [MAREN('Ele acendeu a vela de novo! Daqui eu consigo ver a luz da janela. Obrigada, viajante.')],
  },
  {
    id: 'maren_has_item',
    when: { hasItem: 'elias_medallion' },
    lines: [MAREN('É o meu medalhão! Ele brilha tanto... Leve ao meu pai, por favor. Ele está na praça, no mundo de vocês.')],
  },
  {
    id: 'maren_waiting',
    when: { flags: ['talk:maren_met'] },
    lines: [MAREN('O medalhão brilha quando alguém lembra dele. Procure perto da casa, ao sul da praça. Só na lembrança ela existe.')],
  },
  {
    id: 'maren_first',
    lines: [
      N('Uma menina translúcida está sentada à beira do poço, balançando os pés sobre o nada.'),
      MAREN('Você consegue me ver? Ninguém me vê há muito tempo.'),
      MAREN('Perdi meu medalhão perto da nossa casa, ao sul da praça. Mas lá só existe a lembrança da casa — o resto o fogo levou.'),
      MAREN('Se você encontrar... leve ao meu pai, Elias. Ele acende uma vela na janela todas as noites.'),
    ],
    effects: [{ fire: 'talk:maren_met' }, { startQuest: 'medallion' }],
  },
];
