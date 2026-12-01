import { useEffect, useState } from 'react';

const CHAVE_ARMAZENAMENTO = 'radar-enem-tema';
const EVENTO = 'radar-enem:tema';

function lerPreferenciaInicial() {
  try {
    return localStorage.getItem(CHAVE_ARMAZENAMENTO) !== 'claro';
  } catch {
    return true;
  }
}

/**
 * Tema persistido em localStorage, já aplicado no <html> antes do primeiro
 * paint por um script inline em index.html (evita flash do tema errado).
 * O padrão é o marinho da identidade visual. Várias instâncias do hook
 * (menu, mapa...) ficam sincronizadas por um evento de janela.
 */
export function useTheme() {
  const [escuro, setEscuro] = useState(lerPreferenciaInicial);

  useEffect(() => {
    function sincronizar(evento) {
      setEscuro(evento.detail);
    }
    window.addEventListener(EVENTO, sincronizar);
    return () => window.removeEventListener(EVENTO, sincronizar);
  }, []);

  function alternarTema() {
    const novo = !escuro;
    document.documentElement.classList.toggle('dark', novo);
    try {
      localStorage.setItem(CHAVE_ARMAZENAMENTO, novo ? 'escuro' : 'claro');
    } catch {
      // Sem persistência disponível -- o tema ainda funciona nesta sessão.
    }
    window.dispatchEvent(new CustomEvent(EVENTO, { detail: novo }));
  }

  return { escuro, alternarTema };
}
