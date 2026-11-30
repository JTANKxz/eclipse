import { QuestDef } from '../types';

export const QUESTS: Record<string, QuestDef> = {
  first_echo: {
    id: 'first_echo',
    title: 'THE FIRST ECHO',
    kind: 'main',
    summary:
      'Você despertou em Asterion sem lembrar de quem é. NEMO, uma pequena criatura luminosa, afirma que o antigo santuário guarda algo que pertence a você.',
    stages: [
      { flag: 'zone:village', text: 'Explore Asterion e chegue ao vilarejo abandonado.' },
      { flag: 'talk:nemo_intro', text: 'Converse com NEMO.' },
      { flag: 'zone:shrine', text: 'Descubra o antigo santuário, ao norte do vilarejo.' },
      { flag: 'zone:shrine_remembered', text: 'No santuário, alterne para o Mundo Lembrado (Q).' },
      { flag: 'zone:fragment_seen', text: 'Encontre um fragmento de memória no coração do santuário.' },
      { flag: 'interact:memory_fragment_1', text: 'Interaja com o fragmento de memória.' },
      { flag: 'zone:village', fresh: true, text: 'Retorne ao vilarejo.' },
      { flag: 'talk:elias_revelation', text: 'Converse com Elias.' },
    ],
    reward: {
      title: 'A Primeira Revelação',
      text:
        'Você não perdeu a memória: você a entregou. Foi o preço para desenhar o Mundo Lembrado e impedir que Asterion desaparecesse por completo. O mundo esqueceu o Cartógrafo — mas os ecos ainda sabem o seu nome.',
    },
  },

  medallion: {
    id: 'medallion',
    title: 'O Medalhão de Maren',
    kind: 'side',
    summary:
      'Elias perdeu a filha na noite do Esquecimento. O medalhão dela deve ter ficado na antiga casa da família, ao sul da praça — uma casa que só existe na lembrança.',
    stages: [
      { flag: 'item:elias_medallion', text: 'Encontre o medalhão perto da antiga casa de Elias (Mundo Lembrado).' },
      { flag: 'talk:elias_medallion_return', text: 'Devolva o medalhão a Elias.' },
    ],
    reward: {
      title: 'Uma Filha Lembrada',
      text: 'Elias lembrou o nome da filha. Em algum lugar do Mundo Lembrado, uma vela volta a brilhar na janela.',
      memories: ['mem_maren'],
    },
  },

  shards: {
    id: 'shards',
    title: 'Ecos Dispersos',
    kind: 'side',
    summary:
      'Quando o mundo esqueceu, os Ecos se partiram em três fragmentos. Lyra, do outro lado do rio, acredita que reuni-los trará de volta o que foi perdido.',
    stages: [
      { flag: 'item:echo_shard_1', text: 'Encontre o Eco Disperso I na ilha do rio (Mundo Lembrado).' },
      { flag: 'item:echo_shard_2', text: 'Encontre o Eco Disperso II junto ao arco antigo.' },
      { flag: 'talk:lyra_finale', text: 'Leve os dois fragmentos até Lyra, na clareira oriental.' },
    ],
    reward: {
      title: 'O Coro dos Ecos',
      text: 'Os três Ecos cantam juntos pela primeira vez em um século. Lyra se lembra de você — e o caminho para o Coração do Mundo começa a se abrir.',
    },
  },
};
