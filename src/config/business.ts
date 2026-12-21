/**
 * Fonte única de verdade para os dados institucionais PÚBLICOS da Íntegra
 * Gestão Condominial. Páginas, dados estruturados e testes consomem este
 * módulo — nunca replique telefone, URLs ou nomes em outros arquivos.
 *
 * Regra editorial: só entram aqui informações confirmadas e autorizadas para
 * publicação. Dados não autorizados (ex.: e-mail ainda não confirmado) ficam em
 * `src/config/internal.ts` e não podem ser importados por componentes de
 * navegador. Contato público (telefone/WhatsApp) vive em `src/config/contact.ts`.
 */
import { publicContact } from '@/config/contact';

export interface Professional {
  id: string;
  name: string;
  role: string;
  /** Iniciais usadas no avatar tipográfico (não há foto oficial disponível). */
  initials: string;
  /** Resumo factual, sem atribuições não confirmadas. */
  summary: string;
  links: { label: string; href: string }[];
}

export interface SocialProfile {
  label: string;
  url: string;
  handle?: string;
  note?: string;
}

export const business = {
  name: 'Íntegra Gestão Condominial',
  shortName: 'Íntegra',
  /** Assinatura de marca usada em títulos e chamadas. */
  tagline: 'Gestão com integridade, transparência e compromisso.',
  domain: 'https://integracondominial.com.br',
  locale: 'pt-BR',
  language: 'pt-BR',

  location: {
    city: 'Teresópolis',
    stateCode: 'RJ',
    stateName: 'Rio de Janeiro',
    countryCode: 'BR',
    countryName: 'Brasil',
    /** Rótulo público da região de atendimento confirmada. */
    serviceAreaLabel: 'Teresópolis, RJ',
  },

  professionals: [
    {
      id: 'julio-rebello',
      name: 'Júlio Rebello',
      role: 'Síndico Profissional',
      initials: 'JR',
      summary:
        'Síndico profissional responsável pela sindicatura profissional da Íntegra Gestão Condominial, com atuação em Teresópolis, RJ.',
      links: [
        {
          label: 'LinkedIn de Júlio Rebello',
          href: 'https://www.linkedin.com/in/julio-cesar-da-cunha-rebello-108642146/',
        },
      ],
    },
    {
      id: 'rosana-rebello',
      name: 'Rosana Rebello',
      role: 'Conselheira Profissional',
      initials: 'RR',
      summary:
        'Conselheira profissional da Íntegra Gestão Condominial, com atuação institucional junto à governança dos condomínios atendidos.',
      links: [],
    },
  ] satisfies Professional[],

  // Dados de contato públicos: fonte única em `src/config/contact.ts`.
  // Informação não autorizada para publicação vive em `src/config/internal.ts`
  // e nunca é importada por componentes de navegador.
  contact: { ...publicContact },

  social: {
    instagram: {
      label: 'Instagram da Íntegra Gestão Condominial',
      handle: '@integra_gestaocondominial',
      url: 'https://www.instagram.com/integra_gestaocondominial/',
    },
    linkedin: {
      label: 'LinkedIn de Júlio Rebello',
      url: 'https://www.linkedin.com/in/julio-cesar-da-cunha-rebello-108642146/',
      note: 'Perfil profissional pessoal de Júlio Rebello, não uma página institucional da empresa.',
    },
    googleProfile: {
      label: 'Íntegra Gestão Condominial no Google',
      url: 'https://www.google.com/maps/search/?api=1&query=%C3%8Dntegra+Gest%C3%A3o+Condominial+Teres%C3%B3polis&query_place_id=ChIJCeopzJzsX6YR95vcMB4DOq4',
    },
  } satisfies Record<string, SocialProfile>,

  /**
   * Reputação verificável. Valores históricos consultados em 20/12/2026.
   * Atualize aqui e no texto de data exibido sempre que houver nova consulta.
   */
  reputation: {
    ratingValue: 5.0,
    ratingDisplay: '5,0',
    reviewCount: 16,
    sourceName: 'Perfil da Empresa no Google',
    consultedAt: '2026-12-20',
    consultedAtDisplay: '20/12/2026',
    url: 'https://www.google.com/maps/search/?api=1&query=%C3%8Dntegra+Gest%C3%A3o+Condominial+Teres%C3%B3polis&query_place_id=ChIJCeopzJzsX6YR95vcMB4DOq4',
  },
} satisfies Record<string, unknown>;

export type Business = typeof business;
