/** Etapas de início de conversa comercial (sem promessas de prazo). */

export interface StepItem {
  title: string;
  description: string;
}

export const steps: StepItem[] = [
  {
    title: 'Conversa inicial',
    description:
      'Você conta pelo WhatsApp o momento do condomínio e o que precisa. Sem formulário e sem compromisso.',
  },
  {
    title: 'Entendimento das necessidades',
    description:
      'A Íntegra faz perguntas para entender porte, estrutura, prioridades e a realidade de cada condomínio.',
  },
  {
    title: 'Proposta personalizada',
    description:
      'A empresa apresenta o escopo de atuação e as condições para o seu condomínio, para você avaliar com calma.',
  },
];
