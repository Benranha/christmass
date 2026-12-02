// Calendário do Advento cristão.
//
// As quatro semanas seguem as velas da coroa do Advento (Esperança, Paz,
// Alegria e Amor) e o dia 25 é a vela de Cristo. Os dias seguem a tradição
// da Árvore de Jessé: a história da salvação, da Criação até Belém.
//
// Versículos: tradução de João Ferreira de Almeida (domínio público),
// com a ortografia atualizada e o texto mantido.

export const WEEKS = [
  { name: 'Esperança', week: 'Semana da esperança', candle: 'Vela da Profecia' },
  { name: 'Paz', week: 'Semana da paz', candle: 'Vela de Belém' },
  { name: 'Alegria', week: 'Semana da alegria', candle: 'Vela dos Pastores' },
  { name: 'Amor', week: 'Semana do amor', candle: 'Vela dos Anjos' },
  { name: 'Cristo', week: 'Natal', candle: 'Vela de Cristo' },
];

export const DAYS = {
  1: {
    title: 'No princípio',
    scene: 'criacao',
    ref: 'Gênesis 1:1',
    verse: 'No princípio criou Deus os céus e a terra.',
    reflection: 'Antes de tudo existir, Deus já estava lá. O Natal começa aqui: o mesmo Criador do céu e da terra escolheu entrar na própria criação como um bebê.',
    practice: 'Olhe o céu por um minuto e agradeça a Deus por uma coisa que ele criou e que você ama.',
  },
  2: {
    title: 'A primeira promessa',
    scene: 'promessa',
    ref: 'Gênesis 3:15',
    verse: 'E porei inimizade entre ti e a mulher, e entre a tua semente e a sua semente: esta te ferirá a cabeça, e tu lhe ferirás o calcanhar.',
    reflection: 'Logo depois da primeira desobediência, Deus já fez uma promessa: um descendente da mulher venceria o mal. É o primeiro anúncio do Salvador na Bíblia, e o Advento é a espera por ele.',
    practice: 'Pense num erro seu e lembre: Deus não desiste de quem erra. Peça perdão a quem você magoou.',
  },
  3: {
    title: 'O arco nas nuvens',
    scene: 'arca',
    ref: 'Gênesis 9:13',
    verse: 'O meu arco tenho posto na nuvem: este será por sinal do concerto entre mim e a terra.',
    reflection: 'Depois do dilúvio, Deus pôs o arco-íris como sinal de que cumpre o que promete. Todas as promessas de Deus apontam para Jesus, que veio cumprir cada uma delas.',
    practice: 'Cumpra hoje uma promessa pequena que você fez a alguém.',
  },
  4: {
    title: 'Conte as estrelas',
    scene: 'estrelas',
    ref: 'Gênesis 15:5',
    verse: 'Então o levou fora, e disse: Olha agora para os céus, e conta as estrelas, se as podes contar. E disse-lhe: Assim será a tua semente.',
    reflection: 'Abraão era velho e não tinha filhos, mas creu quando Deus disse que sua família seria como as estrelas. Dessa família nasceria Jesus, a bênção prometida para todas as nações.',
    practice: 'À noite, tente contar as estrelas e entregue a Deus algo que parece impossível para você.',
  },
  5: {
    title: 'A escada até o céu',
    scene: 'escada',
    ref: 'Gênesis 28:15',
    verse: 'E eis que estou contigo, e te guardarei por onde quer que fores, e te farei tornar a esta terra: porque te não deixarei, até que te haja feito o que te tenho dito.',
    reflection: 'Fugindo de casa, Jacó sonhou com uma escada que ligava a terra ao céu. Jesus disse que ele mesmo é essa ligação (João 1:51). Em Belém, o céu desceu até nós.',
    practice: 'Escreva num papel "Deus está comigo" e leve no bolso o dia todo.',
  },
  6: {
    title: 'O mal virou bem',
    scene: 'tunica',
    ref: 'Gênesis 50:20',
    verse: 'Vós bem intentastes mal contra mim, porém Deus o intentou para bem, para fazer como está neste dia, para conservar em vida a um povo grande.',
    reflection: 'Vendido pelos próprios irmãos, José viu Deus transformar o mal em bem e salvar muitas vidas. Deus usa até os caminhos difíceis para cumprir seu plano de salvação, que chega ao ponto alto em Jesus.',
    practice: 'Perdoe alguém hoje, como José perdoou os irmãos.',
  },
  7: {
    title: 'Um caminho no mar',
    scene: 'mar',
    ref: 'Êxodo 14:14',
    verse: 'O Senhor pelejará por vós, e vos calareis.',
    reflection: 'Diante do mar, o povo não tinha para onde fugir, e Deus abriu um caminho. Jesus veio fazer o mesmo por nós: abrir caminho onde sozinhos não conseguiríamos passar.',
    practice: 'Fique dois minutos em silêncio e entregue a Deus uma preocupação.',
  },
  8: {
    title: 'O teu Deus é o meu Deus',
    scene: 'trigo',
    ref: 'Rute 1:16',
    verse: 'Aonde quer que tu fores irei eu, e onde quer que pousares à noite ali pousarei eu; o teu povo é o meu povo, o teu Deus é o meu Deus.',
    reflection: 'Rute era estrangeira e escolheu, por amor, ficar com o povo de Deus. Ela se tornou bisavó do rei Davi e entrou na família de Jesus. No Natal, todos são convidados.',
    practice: 'Acolha alguém que está sozinho: um convite, uma ligação, um lugar à mesa.',
  },
  9: {
    title: 'O pastor de Belém',
    scene: 'pastor',
    ref: 'Salmo 23:1',
    verse: 'O Senhor é o meu pastor, nada me faltará.',
    reflection: 'Davi cuidava de ovelhas em Belém quando Deus o escolheu para ser rei. Cerca de mil anos depois, na mesma cidade, nasceu Jesus, que se chamou de Bom Pastor.',
    practice: 'Leia o Salmo 23 inteiro em voz alta.',
  },
  10: {
    title: 'Um menino nos nasceu',
    scene: 'profecia',
    ref: 'Isaías 9:6',
    verse: 'Porque um menino nos nasceu, um filho se nos deu, e o principado está sobre os seus ombros, e o seu nome se chama Maravilhoso, Conselheiro, Deus forte, Pai da eternidade, Príncipe da paz.',
    reflection: 'Cerca de setecentos anos antes de Belém, o profeta Isaías anunciou um menino com nomes que só cabem a Deus. Esse menino é Jesus.',
    practice: 'Escolha um desses nomes e use-o para conversar com Deus hoje.',
  },
  11: {
    title: 'O broto de Jessé',
    scene: 'tronco',
    ref: 'Isaías 11:1',
    verse: 'Porque sairá uma vara do tronco de Jessé, e um renovo crescerá das suas raízes.',
    reflection: 'Da família de Jessé, pai do rei Davi, parecia ter sobrado só um toco. Mas Deus prometeu um broto novo, e Jesus nasceu dessa raiz. Daqui vem a tradição da Árvore de Jessé.',
    practice: 'Lembre algo que parecia acabado e que Deus fez brotar de novo. Agradeça.',
  },
  12: {
    title: 'O lobo e o cordeiro',
    scene: 'lobo',
    ref: 'Isaías 11:6',
    verse: 'E morará o lobo com o cordeiro, e o leopardo com o cabrito se deitará, e o bezerro, e o filho de leão e o animal cevado andarão juntos, e um menino pequeno os guiará.',
    reflection: 'Isaías viu um mundo onde até inimigos naturais vivem em paz. É a paz que Jesus veio trazer: primeiro entre nós e Deus, depois entre as pessoas.',
    practice: 'Faça as pazes com alguém, ou dê o primeiro passo.',
  },
  13: {
    title: 'A pequena Belém',
    scene: 'belem',
    ref: 'Miqueias 5:2',
    verse: 'E tu, Belém-Efrata, ainda que és pequena entre os milhares de Judá, de ti me sairá o que será Senhor em Israel, e cujas saídas são desde os tempos antigos, desde os dias da eternidade.',
    reflection: 'Belém era uma cidade pequena e sem importância, mas o profeta Miqueias anunciou que dali viria o Senhor de Israel. Deus gosta de começar pelo que é pequeno.',
    practice: 'Dê atenção hoje a uma pessoa que costuma passar despercebida.',
  },
  14: {
    title: 'Preparem o caminho',
    scene: 'deserto',
    ref: 'Isaías 40:3',
    verse: 'Voz do que clama no deserto: Aparelhai o caminho do Senhor: endireitai no ermo vereda a nosso Deus.',
    reflection: 'Antes de Jesus começar sua missão, João Batista preparou o caminho chamando o povo a mudar de vida. O Advento é esse tempo de preparar o coração.',
    practice: 'Arrume um canto da casa enquanto pede a Deus que arrume o seu coração.',
  },
  15: {
    title: 'O sim de Maria',
    scene: 'anunciacao',
    ref: 'Lucas 1:38',
    verse: 'Disse então Maria: Eis aqui a serva do Senhor; cumpra-se em mim segundo a tua palavra.',
    reflection: 'O anjo Gabriel anunciou a Maria que ela seria mãe do Filho de Deus. Ela não entendia tudo, mas confiou e disse sim.',
    practice: 'Diga sim a algo bom que você vem adiando.',
  },
  16: {
    title: 'O cântico de Maria',
    scene: 'cantico',
    ref: 'Lucas 1:46-47',
    verse: 'Disse então Maria: A minha alma engrandece ao Senhor, e o meu espírito se alegra em Deus meu Salvador.',
    reflection: 'Grávida, Maria cantou de alegria porque Deus olha para os humildes. A alegria verdadeira do Natal é saber que Deus se lembrou de nós.',
    practice: 'Escreva três motivos de gratidão e agradeça em voz alta.',
  },
  17: {
    title: 'O sonho de José',
    scene: 'sonho',
    ref: 'Mateus 1:21',
    verse: 'E dará à luz um filho e chamarás o seu nome Jesus; porque ele salvará o seu povo dos seus pecados.',
    reflection: 'José, o carpinteiro, pensou em deixar Maria em segredo, mas um anjo lhe falou em sonho. O menino se chamaria Jesus, que quer dizer "o Senhor salva".',
    practice: 'Descubra o significado do seu nome e agradeça a Deus pela sua vida.',
  },
  18: {
    title: 'Deus conosco',
    scene: 'emanuel',
    ref: 'Mateus 1:23',
    verse: 'Eis que a virgem conceberá e dará à luz um filho, e chamá-lo-ão pelo nome Emanuel, que traduzido é: Deus conosco.',
    reflection: 'Emanuel quer dizer Deus conosco. No Natal, Deus não ficou distante: veio morar perto, no meio da nossa vida comum.',
    practice: 'Acenda uma luz à noite e lembre: Deus está com você.',
  },
  19: {
    title: 'A caminho de Belém',
    scene: 'viagem',
    ref: 'Lucas 2:4',
    verse: 'E subiu também José da Galileia, da cidade de Nazaré, à Judeia, à cidade de Davi, chamada Belém (porque era da casa e família de Davi).',
    reflection: 'Por causa de um recenseamento, José e Maria viajaram cerca de 150 quilômetros, com ela grávida, de Nazaré até Belém. Assim se cumpriu a profecia de Miqueias.',
    practice: 'Ajude hoje alguém que está cansado.',
  },
  20: {
    title: 'Não havia lugar',
    scene: 'estalagem',
    ref: 'Lucas 2:7',
    verse: 'E deu à luz a seu filho primogênito, e envolveu-o em panos, e deitou-o numa manjedoura, porque não havia lugar para eles na estalagem.',
    reflection: 'Não havia lugar na hospedaria, e o Rei nasceu entre os animais, deitado numa manjedoura. O Natal pergunta: tem lugar para Jesus em mim?',
    practice: 'Abra espaço no seu dia para um tempo de oração.',
  },
  21: {
    title: 'Pastores no campo',
    scene: 'pastores',
    ref: 'Lucas 2:8',
    verse: 'Ora havia naquela mesma comarca pastores que estavam no campo, e guardavam durante as vigílias da noite o seu rebanho.',
    reflection: 'Os primeiros a saber do nascimento foram pastores, gente simples trabalhando no turno da noite. A boa notícia é para todos.',
    practice: 'Agradeça a quem trabalha enquanto você descansa.',
  },
  22: {
    title: 'Glória nas alturas',
    scene: 'anjos',
    ref: 'Lucas 2:13-14',
    verse: 'E, no mesmo instante, apareceu com o anjo uma multidão dos exércitos celestiais, louvando a Deus, e dizendo: Glória a Deus nas alturas, paz na terra, boa vontade para os homens.',
    reflection: 'O céu inteiro celebrou: uma multidão de anjos louvou a Deus e anunciou paz na terra. Antes de tudo, o Natal é motivo de adoração.',
    practice: 'Cante um hino de Natal com a família.',
  },
  23: {
    title: 'A estrela dos magos',
    scene: 'magos',
    ref: 'Mateus 2:10',
    verse: 'E, vendo eles a estrela, alegraram-se muito com grande alegria.',
    reflection: 'Os magos vieram de longe seguindo a estrela e se encheram de alegria quando ela parou sobre o lugar onde estava o menino. Quem procura Jesus de verdade, encontra.',
    practice: 'Separe um presente para alguém que não pode retribuir.',
  },
  24: {
    title: 'Uma grande luz',
    scene: 'luz',
    ref: 'Isaías 9:2',
    verse: 'O povo que andava em trevas, viu uma grande luz, e sobre os que habitavam na terra da sombra de morte resplandeceu uma luz.',
    reflection: 'É véspera de Natal. A luz que Isaías anunciou está chegando. Mais tarde, Jesus diria: "Eu sou a luz do mundo" (João 8:12).',
    practice: 'Antes da ceia, leia em família Lucas 2:1-20.',
  },
  25: {
    title: 'Nasceu o Salvador',
    scene: 'natal',
    ref: 'Lucas 2:10-11',
    verse: 'Não temais, porque eis aqui vos dou novas de grande alegria, que será para todo o povo: Que hoje, na cidade de Davi, vos nasceu o Salvador, que é Cristo, o Senhor.',
    reflection: 'Este é o verdadeiro significado do Natal: "Porque Deus amou o mundo de tal maneira, que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna" (João 3:16).',
    practice: 'Conte para alguém por que Jesus é a razão do Natal.',
  },
};

/** Semana do Advento (0 a 3) ou 4 para o Natal. */
export function weekOf(day) {
  if (day >= 25) return 4;
  return Math.min(3, Math.floor((day - 1) / 6));
}

// cores litúrgicas: roxo nas semanas, rosa na semana da alegria, dourado no Natal
const WEEK_BASE = ['roxo', 'roxo', 'rosa', 'roxo'];
const STARRY = new Set(['estrelas', 'escada', 'anjos', 'magos', 'pastores']);

/** Configuração do globo de cada dia. */
export function adventGlobe(day) {
  const d = DAYS[Math.max(1, Math.min(25, day))];
  if (day >= 25) {
    return { scene: d.scene, snow: 'natal', base: 'dourado', plaque: 'FELIZ NATAL', special: true };
  }
  return {
    scene: d.scene,
    snow: STARRY.has(d.scene) ? 'estrelas' : 'neve',
    base: WEEK_BASE[weekOf(day)],
    plaque: `DIA ${day}`,
    special: false,
  };
}

export function sceneForDay(day) {
  return DAYS[Math.max(1, Math.min(25, day))].scene;
}

const DAY_MS = 86400000;

function midnight(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/**
 * Em que ponto do Advento estamos.
 * phase: 'advent' (1 a 24/12), 'natal' (25/12 a 6/1) ou 'espera' (resto do ano).
 * today: dia liberado hoje (1 a 25) ou 0 na espera.
 */
export function adventInfo(now = new Date(), override = null) {
  if (override) {
    const d = Math.max(1, Math.min(25, override));
    return { phase: d === 25 ? 'natal' : 'advent', today: d, daysToChristmas: 25 - d, daysToAdvent: 0 };
  }
  const m = now.getMonth();
  const d = now.getDate();
  if (m === 11 && d <= 24) return { phase: 'advent', today: d, daysToChristmas: 25 - d, daysToAdvent: 0 };
  if ((m === 11 && d >= 25) || (m === 0 && d <= 6)) return { phase: 'natal', today: 25, daysToChristmas: 0, daysToAdvent: 0 };
  const dec1 = new Date(now.getFullYear(), 11, 1);
  const days = Math.round((dec1 - midnight(now)) / DAY_MS);
  return { phase: 'espera', today: 0, daysToChristmas: days + 24, daysToAdvent: days };
}

/** Dias do Advento cujo globo já foi liberado no Freestyle. */
export function releasedDays(info) {
  // fora da época, a coleção do ano fica completa
  const last = info.phase === 'espera' ? 25 : info.today;
  return Array.from({ length: last }, (_, i) => i + 1);
}
