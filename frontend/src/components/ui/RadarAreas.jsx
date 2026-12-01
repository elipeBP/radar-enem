const CURTO = {
  'Ciências da Natureza': 'Natureza',
  'Ciências Humanas': 'Humanas',
  Linguagens: 'Linguagens',
  'Matemática': 'Matemática',
  'Redação': 'Redação',
};

// Ordem fixa dos eixos -- a API devolve as áreas ordenadas por percentil,
// o que faria o polígono "girar" de um aluno para outro.
const ORDEM = ['Matemática', 'Ciências da Natureza', 'Ciências Humanas', 'Linguagens', 'Redação'];

const C = 160;
const R = 112;

function ponto(indice, total, raioRel) {
  const a = ((360 / total) * indice - 90) * (Math.PI / 180);
  return [C + Math.cos(a) * R * raioRel, C + Math.sin(a) * R * raioRel];
}

/** Gráfico radar dos percentis por área (0 no centro, 100 na borda). */
function RadarAreas({ areas, destaque }) {
  const porNome = Object.fromEntries(areas.map((a) => [a.area, a]));
  const eixos = ORDEM.filter((nome) => porNome[nome]);
  const n = eixos.length;

  const vertices = eixos.map((nome, i) => {
    const p = Math.min(100, Math.max(0, Number(porNome[nome].percentil))) / 100;
    return ponto(i, n, p);
  });

  return (
    // viewBox mais largo que o gráfico: os rótulos laterais (Natureza,
    // Redação) ficam fora do círculo e eram cortados num 320x320.
    <svg viewBox="-60 0 440 320" className="w-full max-w-[420px]" role="img" aria-label="Gráfico radar dos percentis por área do conhecimento">
      <g fill="none" stroke="currentColor" strokeOpacity="0.16">
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <polygon key={f} points={eixos.map((_, i) => ponto(i, n, f).join(',')).join(' ')} />
        ))}
        {eixos.map((_, i) => {
          const [x, y] = ponto(i, n, 1);
          return <line key={i} x1={C} y1={C} x2={x} y2={y} />;
        })}
      </g>

      {[25, 50, 75].map((v) => (
        <text key={v} x={C + 4} y={C - R * (v / 100) + 3} fontSize="8" fill="currentColor" fillOpacity="0.45" fontFamily="DM Mono, monospace">
          {v}
        </text>
      ))}

      <polygon
        points={vertices.map((v) => v.join(',')).join(' ')}
        fill="#ff6b3d"
        fillOpacity="0.22"
        stroke="#ff6b3d"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {eixos.map((nome, i) => {
        const [x, y] = vertices[i];
        const [lx, ly] = ponto(i, n, 1.24);
        const ehDestaque = nome === destaque;
        const ancora = Math.abs(lx - C) < 8 ? 'middle' : lx > C ? 'start' : 'end';
        return (
          <g key={nome}>
            <circle cx={x} cy={y} r={ehDestaque ? 6 : 4} fill={ehDestaque ? '#ff6b3d' : '#4cc9f5'} stroke="currentColor" strokeOpacity="0.2" />
            <text x={lx} y={ly - 4} textAnchor={ancora} fontSize="11" fontWeight="700" fill="currentColor">
              {CURTO[nome] ?? nome}
            </text>
            <text x={lx} y={ly + 9} textAnchor={ancora} fontSize="10" fill="currentColor" fillOpacity="0.55" fontFamily="DM Mono, monospace">
              {Number(porNome[nome].percentil).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default RadarAreas;
