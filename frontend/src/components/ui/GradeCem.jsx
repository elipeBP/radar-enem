/**
 * Grade 10 × 10 ("de cada 100 pessoas…").
 * Recebe exatamente 100 classes de cor, uma por célula, na ordem de leitura.
 * A descrição para leitores de tela vem em `rotulo`.
 */
function GradeCem({ cores, rotulo, forma = 'circulo', className = '' }) {
  const arredondamento = forma === 'circulo' ? 'rounded-full' : 'rounded-[3px]';

  return (
    <div role="img" aria-label={rotulo} className={`grid grid-cols-10 gap-1 ${className}`}>
      {cores.slice(0, 100).map((cor, indice) => (
        <span key={indice} className={`aspect-square ${arredondamento} ${cor}`} />
      ))}
    </div>
  );
}

export default GradeCem;
