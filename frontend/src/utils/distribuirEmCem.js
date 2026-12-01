/**
 * Distribui 100 células entre categorias pelo método dos maiores restos,
 * garantindo soma exata de 100 a partir de percentuais arredondados.
 */
export function distribuirEmCem(percentuais) {
  const base = percentuais.map((p) => {
    const valor = Number.isFinite(Number(p)) ? Math.max(Number(p), 0) : 0;
    return { inteiro: Math.floor(valor), resto: valor - Math.floor(valor) };
  });
  const soma = base.reduce((total, item) => total + item.inteiro, 0);
  const faltam = Math.max(0, Math.min(100, 100 - soma));

  const ordem = base
    .map((item, indice) => ({ indice, resto: item.resto }))
    .sort((a, b) => b.resto - a.resto);

  const resultado = base.map((item) => item.inteiro);
  for (let i = 0; i < faltam && i < ordem.length; i += 1) {
    resultado[ordem[i].indice] += 1;
  }
  return resultado;
}
