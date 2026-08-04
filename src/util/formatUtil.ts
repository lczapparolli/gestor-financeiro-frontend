const formatoMoeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency', currency: 'BRL',
  minimumFractionDigits: 2
});

const formatoNumero = new Intl.NumberFormat('pt-BR', {
  currency: 'BRL',
  minimumFractionDigits: 2
});

const formatoData = new Intl.DateTimeFormat('pt-BR', { timeZone: 'GMT' });

export const formatarNumero = (valor: number | undefined | null): string => {
  if (!valor) return formatoNumero.format(0);

  return formatoNumero.format(valor);
}

export const formatarMoeda = (valor: number | undefined | null): string => {
  if (!valor) return formatoMoeda.format(0);

  return formatoMoeda.format(valor);
}

export const parseNumber = (valor: string | undefined | null): number => {
  if (!valor) return 0;

  const textoLimpo = valor.trim();

  const formatoValido = /^-?\s*(\d{1,3}(\.\d{3})*|\d+)(,\d+)?$/;
  if (!formatoValido.test(textoLimpo)) {
    throw new Error(`Formato numérico inválido: "${valor}"`);
  }

  const textoNormalizado = textoLimpo
    .replace('R$', '')   // Remove o indicador de moeda
    .replace(/\s+/g, '') // Remove espaços internos (ex: "- 50,25" -> "-50,25")
    .replace(/\./g, '')  // Remove pontos de milhar
    .replace(',', '.');  // Substitui vírgula decimal por ponto

  const numero = parseFloat(textoNormalizado);

  if (isNaN(numero)) {
    throw new Error(`Não foi possível converter "${valor}" em um número válido.`);
  }

  return Math.round(numero * 100) / 100;
}

export const formatarData = (valor: Date | undefined | null): string => {
  if (!valor) return '';

  return formatoData.format(valor);
}

export const parseData = (valor: string | undefined | null): Date | undefined => {
  if (!valor) return undefined;

  const regexYMD = /^(?<ano>\d{4})-(?<mes>\d{2})-(?<dia>\d{2})$/;
  const regexDMY = /^(?<dia>\d{2})\/(?<mes>\d{2})\/(?<ano>\d{4})$/;
  let match = regexYMD.exec(valor);

  if (!match || !match.groups)
    match = regexDMY.exec(valor);

  if (!match || !match.groups)
    return undefined;

  const { ano, mes, dia } = match.groups;

  return new Date(parseInt(ano ?? ''), parseInt(mes ?? '') - 1, parseInt(dia ?? ''));
}
