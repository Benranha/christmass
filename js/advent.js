// Calendário do Advento: mensagens do dia 1 ao 24 de dezembro, e o Natal no dia 25.

export const MESSAGES = {
  1: { title: 'A contagem começou', text: 'Hoje acende a primeira luz do Advento. Que os próximos dias tragam calma, abraços e boas surpresas.' },
  2: { title: 'Um pedido no globo', text: 'Balance o globo e faça um pedido para alguém que você ama. Depois, conte para essa pessoa o que pediu.' },
  3: { title: 'Gratidão', text: 'Escreva três coisas boas que aconteceram neste ano. Pode ser coisa pequena: elas também contam.' },
  4: { title: 'Lembrei de você', text: 'Mande uma mensagem para alguém com quem você não fala há tempo. Um "lembrei de você" já basta.' },
  5: { title: 'Luzes acesas', text: 'Dia de enfeitar: uma luz na janela, uma vela na mesa ou um laço na porta. A casa também sente o Natal.' },
  6: { title: 'Doce de dezembro', text: 'Faça ou compre um docinho e divida com alguém. Natal tem gosto de partilha.' },
  7: { title: 'Trilha sonora', text: 'Coloque sua música de Natal favorita e cante junto, mesmo desafinado. Ninguém está julgando.' },
  8: { title: 'Mãos que ajudam', text: 'Separe uma roupa, um brinquedo ou um alimento para doar. Alguém vai sentir esse carinho.' },
  9: { title: 'Natal de antigamente', text: 'Procure uma foto de um Natal passado e mande para quem aparece nela.' },
  10: { title: 'Bilhete escondido', text: 'Escreva um bilhete à mão para alguém da sua casa e deixe num lugar inesperado.' },
  11: { title: 'Pausa', text: 'Fique dez minutos longe da tela, respire fundo e olhe o céu. A pressa pode esperar um pouco.' },
  12: { title: 'Receita de família', text: 'Pergunte a alguém mais velho sobre uma receita ou tradição de Natal da família. Anote antes que se perca.' },
  13: { title: 'Elogio de graça', text: 'Elogie alguém hoje: o porteiro, um colega, quem te atender no mercado. Custa nada e ilumina o dia.' },
  14: { title: 'Sessão pipoca', text: 'Escolha um filme de Natal, faça pipoca e chame alguém para assistir junto.' },
  15: { title: 'Deixar ir', text: 'Natal é recomeço. Se tem alguma mágoa guardada, que tal deixar ela ir hoje?' },
  16: { title: 'Estrela-guia', text: 'À noite, procure a estrela mais brilhante do céu. Que ela guie seus próximos passos.' },
  17: { title: 'Presente sem embrulho', text: 'Dê seu tempo: uma conversa sem celular vale mais que muito presente.' },
  18: { title: 'Mesa posta', text: 'Planeje a ceia: quem vem, o que cada um traz e quem vai contar as histórias de sempre.' },
  19: { title: 'Gentileza secreta', text: 'Faça uma gentileza sem contar para ninguém. O segredo deixa tudo mais especial.' },
  20: { title: 'Cheiro de Natal', text: 'Canela, cravo, panetone, rabanada... Qual cheiro te lembra o Natal? Vá atrás dele hoje.' },
  21: { title: 'O dia mais longo', text: 'Começa o verão e hoje é o dia mais longo do ano no Brasil. Aproveite a luz extra para fazer algo ao ar livre.' },
  22: { title: 'Desejos para o ano novo', text: 'Escreva três desejos para o próximo ano e guarde num lugar especial. Em dezembro que vem, você confere.' },
  23: { title: 'Quase lá', text: 'Amanhã é véspera! Termine os últimos preparativos, mas não esqueça de descansar.' },
  24: { title: 'Véspera de Natal', text: 'Hoje a casa se enche. Que a ceia seja leve, as conversas longas e os abraços bem apertados.' },
  25: { title: 'Feliz Natal!', text: 'Que a paz deste dia fique com você o ano inteiro. Obrigado por contar os dias com a gente. Feliz Natal! 🎄' },
};

const CYCLE_SCENES = ['boneco', 'arvore', 'cabana', 'vila', 'rena', 'pinguins', 'presentes', 'aurora'];
const CYCLE_SNOW = ['neve', 'neve', 'dourada', 'neve', 'estrelas', 'neve', 'colorida', 'neve'];
const CYCLE_BASE = ['vermelho', 'madeira', 'azul', 'vermelho', 'madeira', 'prata', 'vermelho', 'azul'];

/** Configuração do globo de cada dia. */
export function adventGlobe(day) {
  if (day >= 25) {
    return { scene: 'natal', snow: 'natal', base: 'dourado', plaque: 'FELIZ NATAL', special: true };
  }
  const i = (day - 1) % CYCLE_SCENES.length;
  return {
    scene: day === 24 ? 'vila' : CYCLE_SCENES[i],
    snow: day === 24 ? 'estrelas' : CYCLE_SNOW[i],
    base: CYCLE_BASE[i],
    plaque: `DIA ${day}`,
    special: false,
  };
}

export function sceneForDay(day) {
  return adventGlobe(day).scene;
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
