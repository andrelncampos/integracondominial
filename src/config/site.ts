import { business } from '@/config/business';

/**
 * Configuração do site: metadados padrão, navegação e mensuração opcional.
 * Dados institucionais (telefone, redes, profissionais) ficam em `business.ts`.
 */

export interface NavItem {
  label: string;
  href: string;
}

const env = (import.meta as { env?: Record<string, string | undefined> }).env ?? {};

const ga4Id = (env.PUBLIC_GA4_MEASUREMENT_ID ?? '').trim();

/**
 * Google Analytics 4 — desabilitado por padrão.
 * Só é ativado quando AMBAS as condições são verdadeiras:
 *   1. PUBLIC_ANALYTICS_ENABLED === 'true' (aprovação do responsável);
 *   2. PUBLIC_GA4_MEASUREMENT_ID tem formato válido de identificador GA4.
 * Sem isso, nenhum script de terceiros é carregado.
 */
const analyticsEnabled =
  env.PUBLIC_ANALYTICS_ENABLED === 'true' && /^G-[A-Z0-9]{4,}$/.test(ga4Id);

export const site = {
  url: business.domain,
  name: business.name,
  defaultTitle: 'Gestão Condominial em Teresópolis | Íntegra Gestão Condominial',
  titleTemplate: '%s | Íntegra Gestão Condominial',
  description:
    'Gestão condominial em Teresópolis, RJ: sindicatura profissional com Júlio Rebello e atuação de conselheira profissional com Rosana Rebello. Fale com a Íntegra pelo WhatsApp.',
  ogImage: '/og-image.png',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: 'Íntegra Gestão Condominial — gestão profissional de condomínios em Teresópolis, RJ',
  themeColor: '#0c2842',
  locale: 'pt_BR',

  nav: [
    { label: 'Início', href: '/' },
    { label: 'Síndico profissional', href: '/sindico-profissional/' },
    { label: 'Conselheira profissional', href: '/conselheira-profissional/' },
    { label: 'Sobre', href: '/sobre/' },
    { label: 'Contato', href: '/contato/' },
  ] satisfies NavItem[],

  legalNav: [{ label: 'Política de Privacidade', href: '/privacidade/' }] satisfies NavItem[],

  analytics: {
    enabled: analyticsEnabled,
    measurementId: analyticsEnabled ? ga4Id : '',
  },
} as const;
