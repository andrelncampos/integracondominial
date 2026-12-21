/**
 * Perguntas frequentes por página. Respostas factuais e cuidadosas: sem
 * interpretação jurídica categórica, sem promessas e sem dados inventados.
 */

export interface FaqItem {
  question: string;
  answer: string;
}

export const homeFaqs: FaqItem[] = [
  {
    question: 'Quando um condomínio deve considerar a contratação de um síndico profissional?',
    answer:
      'Quando a gestão passa a exigir uma dedicação que um síndico morador não consegue oferecer, quando há dificuldade de manter rotinas e prestação de contas em dia ou quando o condomínio busca uma gestão mais organizada e transparente. A necessidade varia conforme o porte, a estrutura e o momento de cada condomínio.',
  },
  {
    question: 'Como funciona a sindicatura profissional?',
    answer:
      'O síndico profissional assume a gestão do condomínio conforme o escopo definido com o condomínio e formalizado em contrato, respeitando a convenção, o regimento e as deliberações da assembleia. A Íntegra conversa com moradores e conselhos para entender a realidade do condomínio antes de apresentar uma proposta.',
  },
  {
    question: 'Como escolher um síndico profissional?',
    answer:
      'Avalie a clareza da proposta, o escopo de atuação, a forma de comunicação e a transparência sobre o que será feito. Também vale conversar com pessoas que acompanham o trabalho do profissional e consultar avaliações públicas, como as do perfil da empresa no Google.',
  },
  {
    question: 'Qual é a diferença entre sindicatura profissional e administração condominial?',
    answer:
      'De forma geral, a administradora presta serviços administrativos previstos em contrato, enquanto o síndico profissional responde pela gestão do condomínio: representa o condomínio, coordena rotinas, presta contas e acompanha as deliberações da assembleia. As duas funções podem ser complementares, e o escopo de cada uma é definido em contrato.',
  },
  {
    question: 'Como solicitar uma proposta para o meu condomínio?',
    answer:
      'Fale com a Íntegra pelo WhatsApp comercial e conte o que o condomínio precisa. A partir dessa conversa, a empresa entende a demanda e apresenta uma proposta personalizada, sem compromisso.',
  },
  {
    question: 'A Íntegra atende apenas em Teresópolis?',
    answer:
      'A atuação confirmada da Íntegra Gestão Condominial é em Teresópolis, RJ. Para outros municípios, consulte a empresa pelo WhatsApp antes de enviar detalhes do condomínio.',
  },
];

export const sindicoFaqs: FaqItem[] = [
  {
    question: 'O síndico profissional precisa morar no condomínio?',
    answer:
      'Não necessariamente. O síndico profissional é contratado pelo condomínio para exercer a função de síndico, e a forma de atuação é definida no contrato e nas deliberações da assembleia.',
  },
  {
    question: 'Quais são as atribuições do síndico profissional?',
    answer:
      'As atribuições seguem a convenção, o regimento interno, a legislação aplicável e o contrato firmado com o condomínio. O escopo é definido antes do início do trabalho, de forma clara para moradores, conselho e gestão.',
  },
  {
    question: 'O síndico profissional substitui a administradora?',
    answer:
      'Não necessariamente. Muitos condomínios mantêm a administradora e contratam o síndico profissional para a gestão. As funções de cada um são definidas em contrato, sem sobreposição.',
  },
  {
    question: 'Como é feita a prestação de contas?',
    answer:
      'A prestação de contas segue a periodicidade e o formato definidos com o condomínio, a convenção e o contrato. Transparência com moradores e conselho é um dos valores que orientam o trabalho da Íntegra.',
  },
  {
    question: 'Quanto custa um síndico profissional?',
    answer:
      'O valor depende do porte do condomínio, do escopo de atuação e da complexidade da gestão. A Íntegra não trabalha com tabela fixa: a proposta é personalizada depois da conversa inicial, com o escopo descrito de forma clara para o conselho e a assembleia avaliarem.',
  },
];

export const conselheiraFaqs: FaqItem[] = [
  {
    question: 'O que faz uma conselheira profissional?',
    answer:
      'A conselheira profissional atua junto ao conselho do condomínio, dentro das atribuições definidas pela convenção, pelo regimento e pela assembleia. As atividades variam conforme a estrutura de governança de cada condomínio.',
  },
  {
    question: 'A conselheira profissional substitui o conselho eleito?',
    answer:
      'Não. A composição e o papel do conselho seguem a convenção e as deliberações da assembleia. A conselheira profissional contribui com a sua atuação dentro da estrutura de governança existente.',
  },
  {
    question: 'Como saber se o meu condomínio precisa de uma conselheira profissional?',
    answer:
      'Se o conselho tem dificuldade de acompanhar as decisões da gestão ou se o condomínio busca mais organização na sua governança, vale conversar com a Íntegra para entender o que faz sentido para a sua realidade.',
  },
];
