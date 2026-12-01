import { useId } from 'react';

const PONTOS_PADRAO = [
  { angulo: 300, raio: 0.62, atraso: 0 },
  { angulo: 205, raio: 0.55, atraso: 0.6 },
  { angulo: 80, raio: 0.72, atraso: 1.2 },
  { angulo: 135, raio: 0.5, atraso: 1.8 },
  { angulo: 20, raio: 0.42, atraso: 0.9 },
  { angulo: 245, raio: 0.85, atraso: 1.5 },
];

const C = 200;
const R = 190;

function polar(anguloGraus, raioRel) {
  const a = ((anguloGraus - 90) * Math.PI) / 180;
  return [C + Math.cos(a) * R * raioRel, C + Math.sin(a) * R * raioRel];
}

/**
 * Radar decorativo no estilo do slide: anéis, mira, varredura girando e
 * pontos de sinal. `voce` marca um ponto em laranja (ex.: o usuário).
 */
function Radar({ className = '', pontos = PONTOS_PADRAO, voce = { angulo: 30, raio: 0.6 }, varrer = true }) {
  // id único por instância: com vários radares na página, um id repetido
  // faz o gradiente sumir quando a primeira instância está oculta.
  const gradiente = `radar-varredura-${useId().replace(/:/g, '')}`;
  const [vx, vy] = polar(voce.angulo, voce.raio);
  const [bx, by] = polar(45, 1);

  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradiente} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#ff6b3d" stopOpacity="0" />
          <stop offset="100%" stopColor="#ff6b3d" stopOpacity="0.38" />
        </linearGradient>
      </defs>

      <g fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1">
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <circle key={f} cx={C} cy={C} r={R * f} />
        ))}
        <line x1={C - R} y1={C} x2={C + R} y2={C} />
        <line x1={C} y1={C - R} x2={C} y2={C + R} />
      </g>

      {varrer && (
        <g className="animate-varredura motion-reduce:animate-none" style={{ transformOrigin: `${C}px ${C}px` }}>
          <path d={`M ${C} ${C} L ${C} ${C - R} A ${R} ${R} 0 0 1 ${bx} ${by} Z`} fill={`url(#${gradiente})`} />
          <line x1={C} y1={C} x2={bx} y2={by} stroke="#ff6b3d" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {pontos.map((p, i) => {
        const [x, y] = polar(p.angulo, p.raio);
        return (
          <g key={i}>
            <circle
              cx={x}
              cy={y}
              r="5"
              fill="#4cc9f5"
              className="animate-blip motion-reduce:animate-none"
              style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${p.atraso}s` }}
            />
            <circle cx={x} cy={y} r="4.5" fill="#4cc9f5" />
          </g>
        );
      })}

      <circle cx={vx} cy={vy} r="16" fill="none" stroke="#ff6b3d" strokeOpacity="0.55" strokeWidth="2" />
      <circle cx={vx} cy={vy} r="9" fill="#ff6b3d" />
      <circle cx={C} cy={C} r="5" fill="currentColor" />
    </svg>
  );
}

export default Radar;
