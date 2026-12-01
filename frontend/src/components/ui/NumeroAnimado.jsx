import { useEffect, useState } from 'react';

import { prefereMenosMovimento } from '../../utils/movimento';

/**
 * Conta de 0 até `valor` ao montar (ou quando `valor` muda).
 * Respeita "reduzir movimento": nesse caso mostra o valor final direto.
 * O número animado fica oculto para leitores de tela, que leem só o valor final.
 */
function NumeroAnimado({ valor, formatar, duracao = 700, className = '' }) {
  const alvo = Number(valor);
  const animar = Number.isFinite(alvo) && !prefereMenosMovimento();
  const [atual, setAtual] = useState(0);

  useEffect(() => {
    if (!animar) return undefined;

    let quadro;
    let inicio = null;
    const passo = (agora) => {
      // O início é o primeiro quadro: o timestamp do rAF pode ser anterior a
      // performance.now(), o que daria t negativo (e número negativo na tela).
      if (inicio === null) inicio = agora;
      const t = Math.min(Math.max((agora - inicio) / duracao, 0), 1);
      const suavizado = 1 - (1 - t) ** 3; // ease-out cúbico
      setAtual(alvo * suavizado);
      if (t < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [alvo, animar, duracao]);

  return (
    <span className={className}>
      <span aria-hidden="true">{formatar(animar ? atual : valor)}</span>
      <span className="sr-only">{formatar(valor)}</span>
    </span>
  );
}

export default NumeroAnimado;
