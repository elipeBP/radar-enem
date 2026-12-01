import { useEffect, useRef, useState } from 'react';

import { UFS, notaInicial, ufInicial } from '../../auth/perfil';
import { consultarNotaUF } from '../../services/api';

const AREAS = [
  { valor: 'MT', curto: 'Matemática', chave: 'mt' },
  { valor: 'CN', curto: 'Natureza', chave: 'cn' },
  { valor: 'CH', curto: 'Humanas', chave: 'ch' },
  { valor: 'LC', curto: 'Linguagens', chave: 'lc' },
  { valor: 'REDACAO', curto: 'Redação', chave: 'redacao' },
];

function fmt(v, casas = 1) {
  return Number(v).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

/**
 * "E se eu tirasse...?": recalcula o percentil ao vivo pela rota real
 * /api/dados/uf conforme o slider anda (com debounce para não disparar
 * uma requisição por pixel).
 */
function Simulador({ usuario }) {
  const [uf, setUf] = useState(() => ufInicial(usuario));
  const [area, setArea] = useState('MT');
  const [nota, setNota] = useState(() => Number(notaInicial(usuario, 'mt')) || 650);
  // Cada resposta guarda a chave (uf|área|nota) a que se refere: "carregando"
  // é derivado de a última resposta não bater com o que está na tela.
  const [resposta, setResposta] = useState(null);
  const [base, setBase] = useState(null);
  const pedido = useRef(0);

  const chave = AREAS.find((a) => a.valor === area)?.chave;
  const notaReal = notaInicial(usuario, chave);
  const chaveAtual = `${uf}|${area}|${nota}`;
  const chaveBase = `${uf}|${area}|${notaReal}`;

  useEffect(() => {
    const id = ++pedido.current;
    const t = setTimeout(() => {
      consultarNotaUF({ estado: uf, area, nota })
        .then((r) => id === pedido.current && setResposta({ chave: `${uf}|${area}|${nota}`, dados: r.dados }))
        .catch((e) => id === pedido.current && setResposta({ chave: `${uf}|${area}|${nota}`, erro: e.message }));
    }, 320);
    return () => clearTimeout(t);
  }, [uf, area, nota]);

  useEffect(() => {
    if (notaReal === '') return undefined;
    let ativo = true;
    consultarNotaUF({ estado: uf, area, nota: Number(notaReal) })
      .then((r) => ativo && setBase({ chave: `${uf}|${area}|${notaReal}`, p: r.dados.percentil_usuario }))
      .catch(() => {});
    return () => { ativo = false; };
  }, [uf, area, notaReal]);

  const carregando = resposta?.chave !== chaveAtual;
  const resultado = resposta?.dados;
  const erro = resposta?.erro;
  const p = resultado?.percentil_usuario;
  const pBase = notaReal !== '' && base?.chave === chaveBase ? base.p : null;
  const delta = p != null && pBase != null ? p - pBase : null;

  return (
    <article className="relative overflow-hidden rounded-[28px] border border-ink-900/10 bg-white/80 p-7 md:p-9 dark:border-white/10 dark:bg-white/[0.03]">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="eyebrow text-sinal-600 dark:text-sinal-400">Simulador</p>
          <h3 className="mt-2 font-display text-3xl text-ink-900 dark:text-paper">
            E se eu tirasse… <em className="text-brand-600 dark:text-brand-500">{fmt(nota, 0)}</em>?
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-ink-500 dark:text-ink-400">
            Arraste a nota e veja na hora onde ela ficaria entre os participantes reais.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={uf}
            onChange={(e) => setUf(e.target.value)}
            aria-label="Unidade da federação"
            className="rounded-full border border-ink-900/15 bg-transparent px-3 py-1.5 text-sm font-semibold text-ink-800 focus:outline-none dark:border-white/15 dark:text-ink-100"
          >
            {UFS.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
          <div role="radiogroup" aria-label="Área" className="flex flex-wrap gap-1">
            {AREAS.map((a) => (
              <button
                key={a.valor}
                type="button"
                role="radio"
                aria-checked={area === a.valor}
                onClick={() => setArea(a.valor)}
                className={`rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  area === a.valor
                    ? 'bg-ink-900 text-paper dark:bg-paper dark:text-ink-950'
                    : 'text-ink-500 hover:bg-ink-900/5 hover:text-ink-900 dark:text-ink-400 dark:hover:bg-white/5 dark:hover:text-paper'
                }`}
              >
                {a.curto}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 items-end gap-8 lg:grid-cols-[1fr_auto]">
        <div>
          <input
            type="range"
            min="0"
            max="1000"
            step="5"
            value={nota}
            onChange={(e) => setNota(Number(e.target.value))}
            aria-label="Nota simulada"
            className="h-2 w-full cursor-pointer accent-brand-500"
          />
          <div className="mt-2 flex justify-between font-mono text-[11px] text-ink-400">
            <span>0</span>
            <span>250</span>
            <span>500</span>
            <span>750</span>
            <span>1000</span>
          </div>
        </div>

        <div className={`min-w-[260px] transition-opacity duration-200 ${carregando ? 'opacity-50' : ''}`}>
          {erro ? (
            <p className="text-sm text-ink-500">{erro}</p>
          ) : (
            <>
              <p className="text-[64px] font-bold leading-none tracking-[-0.05em] tabular text-ink-900 dark:text-paper">
                {p != null ? fmt(p) : '—'}
                <span className="text-3xl text-brand-600 dark:text-brand-500">%</span>
              </p>
              <p className="mt-2 text-sm text-ink-600 dark:text-ink-300">
                acima dos participantes de <strong className="font-semibold">{uf}</strong> em {AREAS.find((a) => a.valor === area)?.curto}
              </p>
              {delta != null && (
                <p className="mt-2 font-mono text-xs text-ink-500 dark:text-ink-400">
                  sua nota real ({fmt(notaReal, 0)}): {fmt(pBase)}% ·{' '}
                  <span className={delta >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-brand-600 dark:text-brand-400'}>
                    {delta >= 0 ? '+' : ''}{fmt(delta)} p.p.
                  </span>
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
}

export default Simulador;
