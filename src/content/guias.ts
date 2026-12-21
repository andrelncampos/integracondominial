/**
 * Área editorial: guias práticos para quem precisa decidir sobre a gestão do
 * condomínio. Cada guia tem uma intenção de busca própria e não repete o
 * conteúdo das páginas comerciais.
 *
 * Regra editorial: sem preços inventados, sem prazos genéricos, sem números de
 * mercado e sem autoria atribuída a profissionais que não revisaram o texto.
 */

export interface GuideSummary {
  /** Identificador estável usado em listas e testes. */
  slug: string;
  /** URL canônica do guia (com barra final). */
  path: string;
  /** `<title>` único do guia. */
  title: string;
  /** Descrição meta, única e natural. */
  description: string;
  /** Título principal visível (h1). */
  h1: string;
  /** Frase de abertura exibida no cabeçalho e no índice. */
  summary: string;
}

export const guides: GuideSummary[] = [
  {
    slug: 'quanto-custa-sindico-profissional',
    path: '/guias/quanto-custa-sindico-profissional/',
    title: 'Quanto custa um síndico profissional? | Íntegra Gestão Condominial',
    description:
      'Entenda quais fatores influenciam o valor de um síndico profissional, o que costuma estar incluído na proposta e como comparar orçamentos antes de decidir.',
    h1: 'Quanto custa um síndico profissional?',
    summary:
      'O valor varia conforme o condomínio e o escopo contratado. Veja o que costuma pesar na proposta, o que normalmente está incluído e como comparar orçamentos com critério.',
  },
  {
    slug: 'troca-de-gestao-condominial',
    path: '/guias/troca-de-gestao-condominial/',
    title: 'Como preparar a troca de gestão do condomínio | Íntegra Gestão Condominial',
    description:
      'O que separar, decidir e combinar antes de trocar a gestão do condomínio: documentos, assembleia, comunicação aos moradores e passagem de acessos.',
    h1: 'Como preparar a troca de gestão do condomínio',
    summary:
      'Uma troca de gestão organizada evita retrabalho, documentos perdidos e ruído na comunicação. Veja o que levantar antes da assembleia e o que combinar na transição.',
  },
];

/** Caminho do índice editorial. */
export const guidesIndexPath = '/guias/';
