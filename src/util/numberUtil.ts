export const ajustarDecimais = (valor: number): number => {
  return Math.round(valor * 100) / 100;
}
