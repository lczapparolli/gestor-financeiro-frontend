export interface Conta {
  id?: number;
  descricao: string;
}

export interface ContaComSaldo {
  id: number;
  descricao: string;
  saldoInicial: number;
  saldoFinal: number;
}
