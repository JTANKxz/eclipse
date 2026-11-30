import { ItemDef, MemoryDef } from '../types';

export const ITEMS: Record<string, ItemDef> = {
  memory_fragment_1: {
    id: 'memory_fragment_1',
    name: 'Fragmento: O Primeiro Eco',
    kind: 'fragment',
    icon: 'icon_fragment',
    description: 'Um fragmento dourado de memória que pulsa como um coração. Guarda a primeira lembrança do viajante.',
  },
  echo_shard_1: {
    id: 'echo_shard_1',
    name: 'Eco Disperso I',
    kind: 'fragment',
    icon: 'icon_shard',
    description: 'Um cristal azul que vibra levemente. Ressoa com a ilha do rio e com a lanterna de alguém que esperou demais.',
  },
  echo_shard_2: {
    id: 'echo_shard_2',
    name: 'Eco Disperso II',
    kind: 'fragment',
    icon: 'icon_shard',
    description: 'Um cristal azul que sussurra risos de crianças. Estava ao pé de uma árvore que ninguém mais lembrava de ter plantado.',
  },
  echo_shard_3: {
    id: 'echo_shard_3',
    name: 'Eco Disperso III',
    kind: 'fragment',
    icon: 'icon_shard',
    description: 'O último cristal, frio e silencioso. Estava selado atrás de uma porta que só obedece ao presente.',
  },
  elias_medallion: {
    id: 'elias_medallion',
    name: 'Medalhão de Maren',
    kind: 'object',
    icon: 'icon_medallion',
    description: 'Um medalhão de prata, gasto pelo tempo. Há um nome gravado: Maren.',
  },
  vault_letter: {
    id: 'vault_letter',
    name: 'Carta do Cartógrafo',
    kind: 'document',
    icon: 'icon_letter',
    description: 'Uma carta intacta, escrita à mão. A caligrafia é estranhamente familiar.',
    text:
      'Para quem encontrar isto — talvez eu mesmo.\n\n' +
      'O Esquecimento não vem como uma tempestade. Vem como uma maré silenciosa: primeiro os nomes, depois os rostos, depois os lugares.\n\n' +
      'Para que Asterion não se perdesse por inteiro, desenhei o Mundo Lembrado: um segundo mapa sobre o primeiro, onde o que foi esquecido ainda respira.\n\n' +
      'O preço é simples: aquele que desenha o mapa não pode ser lembrado por ele.\n\n' +
      'Se você está lendo isto, o preço foi pago. Siga os Ecos. Eles levam ao Coração do Mundo.\n\n' +
      '— O Cartógrafo',
  },
};

export const MEMORIES: Record<string, MemoryDef> = {
  mem_first_echo: {
    id: 'mem_first_echo',
    title: 'O Primeiro Eco',
    text: 'Um salão de pedra e luz. Suas mãos estão sobre o altar. Uma voz que você conhece sussurra: "Se o mundo esquecer, que ao menos um eco permaneça." O altar se abre como uma ferida de luz.',
  },
  mem_plaza: {
    id: 'mem_plaza',
    title: 'A Praça Antes do Silêncio',
    text: 'Sinos, risadas, cheiro de pão quente. Alguém chama um nome — o seu — mas o som se perde antes de chegar até você.',
  },
  mem_bridge: {
    id: 'mem_bridge',
    title: 'A Ponte dos Despedidos',
    text: 'Dizem que quem cruza esta ponte leva consigo uma lembrança e deixa outra para trás. Cada tábua guarda um adeus que ninguém teve coragem de dizer.',
  },
  mem_sigils: {
    id: 'mem_sigils',
    title: 'A Ordem dos Sigilos',
    text: 'Primeiro a Lua, que guarda o silêncio. Depois o Sol, que desperta. Por fim a Estrela, que lembra. Assim os guardiões selaram o cofre do santuário.',
  },
  mem_shard_1: {
    id: 'mem_shard_1',
    title: 'O Eco da Ilha',
    text: 'Uma mulher de capa violeta acende uma lanterna à beira do rio, para guiar quem se perdeu. Ela esperou muito tempo. Ainda espera.',
  },
  mem_shard_2: {
    id: 'mem_shard_2',
    title: 'O Eco da Clareira',
    text: 'Crianças plantaram uma árvore e prometeram voltar. A árvore ainda espera — e cresce a cada lembrança que alguém lhe dedica.',
  },
  mem_shard_3: {
    id: 'mem_shard_3',
    title: 'O Eco do Cofre',
    text: 'Você, de joelhos sobre o chão frio, desenhando um mapa que não leva a lugar algum: um mapa de tudo o que o mundo não podia esquecer.',
  },
  mem_maren: {
    id: 'mem_maren',
    title: 'A Risada de Maren',
    text: 'Maren corria pela praça, o medalhão balançando no pescoço. Na noite do Esquecimento ela o segurou com tanta força que ele guardou o nome dela.',
  },
};
