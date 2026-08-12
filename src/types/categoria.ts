export interface Categoria {
  id?: number;
  descricao: string;
  cumulativo: boolean;
  tipo: TipoCategoria;
}

export const criarVazia = (): Categoria => {
  return {
    descricao: '',
    cumulativo: false,
    tipo: TipoCategoria.OUTROS
  };
}

export enum TipoCategoria {
  RECEITAS = 'RECEITAS',
  ESSENCIAIS = 'ESSENCIAIS',
  DIVERSAO = 'DIVERSAO',
  IMPREVISTOS = 'IMPREVISTOS',
  OUTROS = 'OUTROS'
}

export const DescricaoTipoCategoria: Record<TipoCategoria, string> = {
  [TipoCategoria.RECEITAS]: 'Receitas',
  [TipoCategoria.ESSENCIAIS]: 'Essenciais',
  [TipoCategoria.DIVERSAO]: 'Diversão',
  [TipoCategoria.IMPREVISTOS]: 'Imprevistos',
  [TipoCategoria.OUTROS]: 'Outros'
};
