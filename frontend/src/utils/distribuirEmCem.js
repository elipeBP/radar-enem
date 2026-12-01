/**
 * Distribui 100 células entre categorias pelo método dos maiores restos.
 *
 * Só completa as sobras até a soma original arredondada (ex.: 79,13 + 20,87 = 100
 * vira 79 + 21). Valores nulos/inválidos contam como 0; se nada for válido,
 * todas as categorias ficam com 0 — nunca inventa células.
 */
export function distribuirEmCem(percentuais) {
  const valores = percentuais.map((p) => {
    const numero = Number(p);
    return p !== null && p !== undefined && p !== '' && Number.isFinite(numero) ? Math.min(Math.max(numero, 0), 100) : 0;
  });

  const resultado = valores.map((valor) => Math.floor(valor));
  const somaInteiros = resultado.reduce((total, valor) => total + valor, 0);
  const somaOriginal = Math.min(Math.round(valores.reduce((total, valor) => total + valor, 0)), 100);
  const faltam = Math.max(0, somaOriginal - somaInteiros);

  const ordem = valores
    .map((valor, indice) => ({ indice, resto: valor - Math.floor(valor) }))
    .filter((item) => item.resto > 0)
    .sort((a, b) => b.resto - a.resto);

  for (let i = 0; i < faltam && i < ordem.length; i += 1) {
    resultado[ordem[i].indice] += 1;
  }
  return resultado;
}
