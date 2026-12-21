/** Tipos do verificador de dados internos no pacote público. */
export interface DadoProibido {
  categoria: string;
  valor: string;
}

export interface Achado {
  categoria: string;
  arquivo: string;
}

export interface ResultadoVarredura {
  arquivos: number;
  achados: Achado[];
}

export function dadosProibidos(): Promise<DadoProibido[]>;
export function varrerPacote(pacote: string, proibidos: DadoProibido[]): ResultadoVarredura;
