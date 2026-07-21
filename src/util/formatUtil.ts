const formatoNumero = new Intl.NumberFormat('pt-BR', {
  style: 'currency', currency: 'BRL',
  minimumFractionDigits: 2
});

const formatoData = new Intl.DateTimeFormat('pt-BR', { timeZone: 'GMT' });

export const formatarMoeda = (valor: number | undefined | null): string => {
  if (!valor) return formatoNumero.format(0);

  return formatoNumero.format(valor);
}

export const formatarData = (valor: Date | undefined | null): string => {
  if (!valor) return '';

  return formatoData.format(valor);
}
