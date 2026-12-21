/**
 * Dados institucionais INTERNOS — não autorizados para publicação.
 *
 * Regra: este módulo não pode ser importado por componentes executados no
 * navegador (ilhas React) nem por `src/lib/whatsapp.ts`. Ele existe para que
 * informação não pública não viaje junto com o JavaScript distribuído ao
 * visitante — e é verificado por `tests/e2e/public-bundle.spec.ts`, que falha
 * se qualquer valor daqui aparecer em `dist/`.
 *
 * Quando o proprietário autorizar a publicação de um dado, mova-o para
 * `src/config/business.ts` (ou `contact.ts`, se for de contato) e registre a
 * decisão em `docs/CHECKLIST_PRE_PUBLICACAO.md`.
 */
export const internal = {
  contactEmail: {
    /** E-mail informado no WhatsApp Business; publicação não confirmada. */
    address: 'juliocunharebello@gmail.com',
    publicUseConfirmed: false,
  },
} as const;

export type Internal = typeof internal;
