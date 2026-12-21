import { business, type Professional } from '@/config/business';

/**
 * Construtores de dados estruturados (JSON-LD / schema.org).
 *
 * Regras:
 * - Somente fatos confirmados entram nas marcações.
 * - Nunca emitimos `Review` nem `AggregateRating` (avaliação da própria empresa).
 * - Nenhuma propriedade é preenchida por suposição (CNPJ, endereço completo,
 *   horários, coordenadas, preço, certificações).
 */

type JsonNode = Record<string, unknown>;

const base = business.domain;

export const schemaIds = {
  organization: `${base}/#organization`,
  website: `${base}/#website`,
  julio: `${base}/#julio-rebello`,
  rosana: `${base}/#rosana-rebello`,
} as const;

/** Resolve um caminho do site para URL absoluta (canônica, com barra final). */
export function absoluteUrl(path: string): string {
  return new URL(path, base).href;
}

export function organizationNode(): JsonNode {
  return {
    // Organization (e não LocalBusiness/ProfessionalService): não há endereço
    // público confirmado nem horário de atendimento, e a marcação de negócio
    // local exige esses dados reais. A localidade entra como `areaServed`.
    // Quando o Perfil da Empresa no Google confirmar endereço/horários, o tipo
    // especializado pode ser adicionado sem alterar o @id.
    '@type': 'Organization',
    '@id': schemaIds.organization,
    name: business.name,
    alternateName: 'Íntegra',
    url: `${base}/`,
    // Cópia pública do arquivo oficial da marca, gerada por
    // scripts/generate-favicons.mjs (512×512).
    logo: {
      '@type': 'ImageObject',
      url: absoluteUrl('/logo-integra.jpg'),
      width: 512,
      height: 512,
    },
    description:
      'Gestão profissional de condomínios em Teresópolis, RJ: sindicatura profissional e atuação de conselheira profissional.',
    telephone: business.contact.phoneE164,
    areaServed: {
      '@type': 'City',
      name: business.location.city,
      containedInPlace: {
        '@type': 'State',
        name: business.location.stateName,
      },
    },
    // Canais oficiais da organização. O LinkedIn é perfil pessoal de Júlio
    // Rebello e entra apenas como `sameAs` da Person correspondente.
    sameAs: [business.social.instagram.url, business.social.googleProfile.url],
  };
}

export function websiteNode(): JsonNode {
  return {
    '@type': 'WebSite',
    '@id': schemaIds.website,
    url: `${base}/`,
    name: business.name,
    inLanguage: business.language,
    publisher: { '@id': schemaIds.organization },
  };
}

export function personNode(professional: Professional): JsonNode {
  const node: JsonNode = {
    '@type': 'Person',
    '@id': schemaIds[professional.id as keyof typeof schemaIds] ?? `${base}/#${professional.id}`,
    name: professional.name,
    jobTitle: professional.role,
    worksFor: { '@id': schemaIds.organization },
  };

  if (professional.links.length > 0) {
    node.sameAs = professional.links.map((link) => link.href);
  }

  return node;
}

export function personNodes(): JsonNode[] {
  return business.professionals.map((professional) => personNode(professional));
}

export function webPageNode(input: {
  path: string;
  name: string;
  description: string;
  type?: 'WebPage' | 'AboutPage' | 'ContactPage';
}): JsonNode {
  const url = absoluteUrl(input.path);
  return {
    '@type': input.type ?? 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: input.name,
    description: input.description,
    inLanguage: business.language,
    isPartOf: { '@id': schemaIds.website },
    about: { '@id': schemaIds.organization },
  };
}

export function serviceNode(input: {
  path: string;
  name: string;
  description: string;
  serviceType: string;
  providerId: string;
}): JsonNode {
  const url = absoluteUrl(input.path);
  return {
    '@type': 'Service',
    '@id': `${url}#service`,
    name: input.name,
    serviceType: input.serviceType,
    description: input.description,
    url,
    provider: { '@id': input.providerId },
    areaServed: {
      '@type': 'City',
      name: business.location.city,
    },
  };
}

export function breadcrumbNode(items: { name: string; path: string }[]): JsonNode {
  const last = items[items.length - 1];
  return {
    '@type': 'BreadcrumbList',
    '@id': `${absoluteUrl(last.path)}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** Monta o documento JSON-LD final com um único `@graph`. */
export function buildGraph(nodes: JsonNode[]): JsonNode {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes,
  };
}
