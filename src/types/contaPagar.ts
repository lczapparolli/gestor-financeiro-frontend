import { type Categoria, TipoCategoria } from "./categoria";

export interface ContaPagar {
  id?: number;
  descricao: string;
  valor: number;
  vencimento?: Date;
  categoria: Categoria;
  periodo: Date;
}

export interface ContaPagarRaw {
  id: number;
  descricao: string;
  valor: number;
  vencimento?: string;
  categoria: {
    id: number;
    descricao: string;
    cumulativo: boolean;
    tipo: string;
  };
  periodo: string;
}

export interface ContaPagarComSaldo {
  id: number;
  descricao: string;
  valor: number;
  vencimento?: Date;
  categoria: Categoria;
  periodo: Date;
  saldo: number;
}

export interface ContaPagarComSaldoRaw {
  id: number;
  descricao: string;
  valor: number;
  vencimento?: string;
  categoria: {
    id: number;
    descricao: string;
    cumulativo: boolean;
    tipo: string;
  };
  periodo: string;
  saldo: number;
}

export const converterRaw = (raw: ContaPagarRaw): ContaPagar => {
  return {
    id: raw.id,
    categoria: {
      id: raw.categoria.id,
      descricao: raw.categoria.descricao,
      cumulativo: raw.categoria.cumulativo,
      tipo: TipoCategoria[raw.categoria.tipo as keyof typeof TipoCategoria]
    },
    descricao: raw.descricao,
    vencimento: raw.vencimento ? new Date(`${raw.vencimento}T00:00:00`) : undefined,
    periodo: new Date(`${raw.periodo}T00:00:00`),
    valor: raw.valor
  }
}

export const converterComSaldoRaw = (raw: ContaPagarComSaldoRaw): ContaPagarComSaldo => {
  return {
    id: raw.id,
    categoria: {
      id: raw.categoria.id,
      descricao: raw.categoria.descricao,
      cumulativo: raw.categoria.cumulativo,
      tipo: TipoCategoria[raw.categoria.tipo as keyof typeof TipoCategoria]
    },
    descricao: raw.descricao,
    vencimento: raw.vencimento ? new Date(`${raw.vencimento}T00:00:00`) : undefined,
    periodo: new Date(`${raw.periodo}T00:00:00`),
    valor: raw.valor,
    saldo: raw.saldo
  }
}

export const criarVazio = (periodo: Date): ContaPagar => {
  return {
    descricao: '',
    categoria: { descricao: '', cumulativo: false, tipo: TipoCategoria.OUTROS },
    valor: 0,
    vencimento: undefined,
    periodo: periodo
  };
}

