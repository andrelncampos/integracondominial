/**
 * Serviços apresentados publicamente. Cada item aponta para a página que
 * detalha o assunto e é renderizado como linha editorial em `ServicesSection`.
 */

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  href: string;
  linkLabel: string;
}

export const services: ServiceItem[] = [
  {
    id: 'sindicatura-profissional',
    title: 'Sindicatura profissional',
    description:
      'Júlio Rebello atua como síndico profissional: uma gestão organizada, com prestação de contas, comunicação clara e atenção à preservação do patrimônio coletivo.',
    href: '/sindico-profissional/',
    linkLabel: 'Conhecer a sindicatura profissional',
  },
  {
    id: 'conselheira-profissional',
    title: 'Conselheira profissional',
    description:
      'Rosana Rebello integra a Íntegra como conselheira profissional, contribuindo para uma governança condominial atenta às decisões colegiadas e ao interesse coletivo.',
    href: '/conselheira-profissional/',
    linkLabel: 'Conhecer a atuação de conselheira',
  },
  {
    id: 'gestao-condominial',
    title: 'Gestão condominial',
    description:
      'Da rotina administrativa ao relacionamento com moradores: uma gestão conduzida com transparência, responsabilidade e proximidade com o condomínio.',
    href: '/contato/',
    linkLabel: 'Conversar sobre o seu condomínio',
  },
];
