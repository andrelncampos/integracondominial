import { business } from '../src/config/business';

/** Páginas públicas indexáveis do site. */
export const PAGES = [
  { path: '/', name: 'home' },
  { path: '/sindico-profissional/', name: 'sindico-profissional' },
  { path: '/conselheira-profissional/', name: 'conselheira-profissional' },
  { path: '/guias/', name: 'guias' },
  { path: '/guias/quanto-custa-sindico-profissional/', name: 'guia-custo' },
  { path: '/guias/troca-de-gestao-condominial/', name: 'guia-troca' },
  { path: '/sobre/', name: 'sobre' },
  { path: '/contato/', name: 'contato' },
  { path: '/privacidade/', name: 'privacidade' },
] as const;

export const SITE = 'https://integracondominial.com.br';
export const WHATSAPP_BASE = business.contact.whatsappBaseUrl;

export const EXPECTED_WHATSAPP_REGEX = /^https:\/\/wa\.me\/5521980409593(\?text=.+)?$/;

export const HOME_WHATSAPP_MESSAGE =
  'Olá! Conheci a Íntegra Gestão Condominial pelo site e gostaria de conversar sobre a gestão do meu condomínio.';
