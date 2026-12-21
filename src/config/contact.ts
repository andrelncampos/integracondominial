/**
 * Dados de contato PÚBLICOS — os únicos dados institucionais que podem entrar
 * no JavaScript executado no navegador.
 *
 * Este módulo é a fonte única do telefone/WhatsApp: `business.ts` o reutiliza
 * e `src/lib/whatsapp.ts` o importa. Componentes de navegador (ilhas React)
 * devem importar daqui — nunca de `business.ts` nem de `internal.ts`.
 */
export const publicContact = {
  phoneDisplay: '+55 21 98040-9593',
  phoneE164: '+5521980409593',
  whatsappNumber: '5521980409593',
  whatsappBaseUrl: 'https://wa.me/5521980409593',
} as const;

export type PublicContact = typeof publicContact;
