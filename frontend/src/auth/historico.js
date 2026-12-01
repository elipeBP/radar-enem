const PREFIXO = 'radar-enem-historico:';
const LIMITE = 8;

export function lerHistorico(email) {
  if (!email) return [];
  try {
    const bruto = localStorage.getItem(PREFIXO + email);
    return bruto ? JSON.parse(bruto) : [];
  } catch {
    return [];
  }
}

/**
 * Guarda um resumo da consulta para a "Atividade recente" da tela inicial.
 * Só o texto do resultado -- nada é enviado ao servidor.
 */
export function registrarConsulta(email, { rota, filtro, resumo }) {
  if (!email) return;
  const item = { id: `${Date.now()}`, rota, filtro, resumo, quando: new Date().toISOString() };
  try {
    const atual = lerHistorico(email);
    localStorage.setItem(PREFIXO + email, JSON.stringify([item, ...atual].slice(0, LIMITE)));
  } catch {
    // Sem espaço/permissão no localStorage -- o histórico é só conveniência.
  }
}

export function limparHistorico(email) {
  try {
    localStorage.removeItem(PREFIXO + email);
  } catch {
    // ignora
  }
}

export function tempoRelativo(iso) {
  const segundos = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (segundos < 60) return 'agora';
  const minutos = Math.floor(segundos / 60);
  if (minutos < 60) return `há ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `há ${horas} h`;
  const dias = Math.floor(horas / 24);
  return dias === 1 ? 'ontem' : `há ${dias} dias`;
}

export function pct(valor) {
  return `${Number(valor).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
}
