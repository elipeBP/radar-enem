import { useEffect, useRef, useState } from 'react';

import { useAuth } from '../../auth/useAuth';
import { notaInicial } from '../../auth/perfil';
import PageHeader from '../../components/ui/PageHeader';
import GradeCem from '../../components/ui/GradeCem';
import { distribuirEmCem } from '../../utils/distribuirEmCem';
import NumeroAnimado from '../../components/ui/NumeroAnimado';
import { prefereMenosMovimento } from '../../utils/movimento';
import { consultarEscola } from '../../services/api';
import { pct, registrarConsulta } from '../../auth/historico';

const UFS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
  'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
  'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

const NOTA_MIN = 0;
const NOTA_MAX = 1000;
const PADRAO_NOTA = /^\d{1,4}([.,]\d{1,2})?$/;

const CORES_CATEGORIA = {
  publica: 'bg-brand-600',
  privada: 'bg-amber-500',
};
const CORES_LEGENDA = {
  publica: 'bg-brand-600',
  privada: 'bg-amber-500',
};

function formatarNumero(valor, casas = 2) {
  if (valor === null || valor === undefined || valor === '' || !Number.isFinite(Number(valor))) {
    return '—';
  }
  return Number(valor).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

function formatarInteiro(valor) {
  if (valor === null || valor === undefined || valor === '' || !Number.isFinite(Number(valor))) {
    return '—';
  }
  return Number(valor).toLocaleString('pt-BR', { maximumFractionDigits: 0 });
}

function validarCampos(estado, notaTexto) {
  const erros = {};

  if (!estado || !UFS.includes(estado)) {
    erros.estado = 'Selecione uma UF.';
  }

  const texto = notaTexto.trim();

  if (texto === '') {
    erros.nota = 'Informe sua nota de Matemática.';
  } else if (!PADRAO_NOTA.test(texto)) {
    erros.nota = 'Use apenas números, com até 2 casas decimais (ex.: 720,5).';
  } else {
    const valor = Number(texto.replace(',', '.'));
    if (!Number.isFinite(valor) || valor < NOTA_MIN || valor > NOTA_MAX) {
      erros.nota = `A nota deve estar entre ${NOTA_MIN} e ${NOTA_MAX} pontos.`;
    }
  }

  return erros;
}

const MARCOS_PERCENTIL = [
  { valor: 25, rotulo: '25' },
  { valor: 50, rotulo: 'mediana' },
  { valor: 75, rotulo: '75' },
];

function SalaDeCem({ percentil, valido, uf }) {
  if (!valido) return null;

  // Quantos, de cada 100, ficaram abaixo da sua nota. A sua cadeira é a seguinte.
  const atras = Math.min(Math.max(Math.floor(percentil), 0), 99);
  const cores = Array.from({ length: 100 }, (_, indice) => {
    if (indice < atras) return 'bg-brand-200 dark:bg-brand-900';
    if (indice === atras) return 'bg-brand-600 ring-2 ring-brand-600/40 dark:bg-brand-400 dark:ring-brand-400/40';
    return 'bg-ink-200 dark:bg-ink-700';
  });

  return (
    <div className="mt-6 flex flex-col gap-5 rounded-xl border border-ink-200 p-4 sm:flex-row sm:items-center dark:border-ink-800">
      <GradeCem
        cores={cores}
        rotulo={`Grade de 100 candidatos: você ficaria à frente de ${atras} deles.`}
        className="w-full max-w-[168px] shrink-0 self-center"
      />
      <div>
        <h3 className="text-xs font-semibold text-ink-500 dark:text-ink-400">Numa sala com 100 candidatos</h3>
        <p className="mt-1 text-sm text-ink-600 dark:text-ink-400">
          Se 100 pessoas que fizeram a prova em {uf} estivessem na mesma sala, você ficaria à frente de{' '}
          <strong className="text-ink-900 dark:text-ink-50">{atras}</strong> delas.
        </p>
        <ul className="mt-3 space-y-1 text-xs text-ink-500 dark:text-ink-400">
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-brand-600 dark:bg-brand-400" /> Você
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-brand-200 dark:bg-brand-900" /> Atrás de você
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-ink-200 dark:bg-ink-700" /> À sua frente
          </li>
        </ul>
        <p className="mt-3 text-xs text-ink-400 dark:text-ink-500">
          Valor exato: {formatarNumero(percentil)}%. Notas iguais à sua contam pela metade.
        </p>
      </div>
    </div>
  );
}

const cardClasses = 'rounded-[22px] border border-ink-900/10 bg-white/80 p-6 dark:border-white/10 dark:bg-white/[0.03]';

function CartaoPercentil({ desempenho, uf, ano }) {
  // A barra começa em 0 e cresce junto com o número animado (sem animação se "reduzir movimento").
  const [barraPronta, setBarraPronta] = useState(prefereMenosMovimento);
  useEffect(() => {
    if (barraPronta) return undefined;
    const quadro = requestAnimationFrame(() => setBarraPronta(true));
    return () => cancelAnimationFrame(quadro);
  }, [barraPronta]);

  if (!desempenho) return null;

  const valorPercentil = Number(desempenho.percentil_usuario);
  const percentilValido = Number.isFinite(valorPercentil);
  const largura = percentilValido ? Math.min(Math.max(valorPercentil, 0), 100) : 0;

  return (
    <article aria-labelledby="titulo-percentil" className={`h-full ${cardClasses}`}>
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-wide text-brand-600 dark:text-brand-400">
            ANÁLISE A · DESEMPENHO NA UF
          </p>
          <h2 id="titulo-percentil" className="mt-1 font-semibold text-ink-900 dark:text-ink-50">
            Seu percentil em {desempenho.area_referencia} · {uf}
          </h2>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
            Sua posição relativa entre as notas válidas de Matemática na unidade da Federação selecionada.
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-ink-100 px-2.5 py-1 text-xs font-semibold text-ink-600 dark:bg-ink-800 dark:text-ink-300">
          ENEM {ano}
        </span>
      </header>

      <div className="mt-5 flex flex-col gap-4 rounded-xl bg-ink-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:bg-ink-800/60">
        <div>
          <span className="text-xs font-semibold text-ink-500 dark:text-ink-400">Seu percentil</span>
          <p className="mt-1 flex items-baseline gap-1">
            <NumeroAnimado
              valor={desempenho.percentil_usuario}
              formatar={(v) => formatarNumero(v)}
              className="text-5xl font-semibold tracking-[-0.03em] tabular text-ink-900 dark:text-ink-50"
            />
            <span className="text-lg font-semibold text-ink-400 dark:text-ink-500">º</span>
          </p>
          <span className="text-xs text-ink-500 dark:text-ink-400">Escala de 0 a 100</span>
        </div>

        <div className="sm:text-right">
          <span className="text-xs font-semibold text-ink-500 dark:text-ink-400">Nota informada</span>
          <p className="mt-1 text-3xl font-semibold tracking-[-0.02em] tabular text-ink-900 dark:text-ink-50">{formatarNumero(desempenho.nota_usuario)}</p>
          <span className="text-xs text-ink-500 dark:text-ink-400">pontos em Matemática</span>
        </div>
      </div>

      <div className="mt-6">
        {/* Marcador "você" acima da barra */}
        <div className="relative h-6" aria-hidden="true">
          {percentilValido && (
            <>
              {/* O texto desliza proporcionalmente para nunca sair do card nas pontas (0 ou 100) */}
              <span
                className="absolute top-0 whitespace-nowrap text-[11px] font-bold leading-none text-brand-600 dark:text-brand-400"
                style={{ left: `${largura}%`, transform: `translateX(-${largura}%)` }}
              >
                você
              </span>
              {/* A seta fica sempre exatamente sobre a posição */}
              <span
                className="absolute bottom-0 size-0 -translate-x-1/2 border-x-4 border-t-[5px] border-x-transparent border-t-brand-600 dark:border-t-brand-400"
                style={{ left: `${largura}%` }}
              />
            </>
          )}
        </div>

        <div className="relative mt-1">
          <div
            role="progressbar"
            aria-label="Percentil da nota informada"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={largura}
            className="h-2.5 w-full overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800"
          >
            <div
              className="h-full rounded-full bg-brand-600 transition-[width] duration-700 ease-out motion-reduce:transition-none"
              style={{ width: `${barraPronta ? largura : 0}%` }}
            />
          </div>
          {MARCOS_PERCENTIL.map((marco) => (
            <span
              key={marco.valor}
              aria-hidden="true"
              className="absolute -top-0.5 h-3.5 w-px bg-white/80 dark:bg-ink-950/80"
              style={{ left: `${marco.valor}%` }}
            />
          ))}
        </div>

        <div className="relative mt-1.5 h-4 text-[11px] text-ink-400 dark:text-ink-500" aria-hidden="true">
          <span className="absolute left-0">0</span>
          {MARCOS_PERCENTIL.map((marco) => (
            <span key={marco.valor} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${marco.valor}%` }}>
              {marco.rotulo}
            </span>
          ))}
          <span className="absolute right-0">100</span>
        </div>
      </div>

      <SalaDeCem percentil={valorPercentil} valido={percentilValido} uf={uf} />

      <div className="mt-5 border-t border-ink-200 pt-4 dark:border-ink-800">
        <h3 className="text-xs font-semibold text-ink-500 dark:text-ink-400">Base e metodologia</h3>
        <dl className="mt-2 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-ink-500 dark:text-ink-400">Base de comparação</dt>
            <dd className="text-ink-900 dark:text-ink-50">
              {formatarInteiro(desempenho.total_notas_validas_uf)} notas válidas ({desempenho.variavel_nota})
            </dd>
          </div>
          <div>
            <dt className="text-ink-500 dark:text-ink-400">Registros sem nota válida</dt>
            <dd className="text-ink-900 dark:text-ink-50">{formatarInteiro(desempenho.registros_sem_nota_valida_uf)}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-ink-500 dark:text-ink-400">Método</dt>
            <dd className="text-ink-900 dark:text-ink-50">{desempenho.metodo_percentil} · Edição {ano}.</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}

function CartaoComposicao({ composicao, uf }) {
  if (!composicao) return null;

  const categorias = composicao.categorias ?? [];

  const celulasPorCategoria = distribuirEmCem(categorias.map((categoria) => categoria.percentual_validos));
  const coresGrade = categorias.flatMap((categoria, indice) =>
    Array(celulasPorCategoria[indice]).fill(CORES_CATEGORIA[categoria.chave] ?? 'bg-ink-400'),
  );
  while (coresGrade.length < 100) coresGrade.push('bg-ink-100 dark:bg-ink-800');

  // Sem nenhum registro válido (percentuais nulos), não há o que desenhar.
  const temDistribuicao = celulasPorCategoria.some((quantidade) => quantidade > 0);

  const descricaoGrade = categorias
    .map((categoria, indice) => `${celulasPorCategoria[indice]} ${String(categoria.rotulo ?? '').toLowerCase()}`)
    .join(', ');

  const indicePublica = categorias.findIndex((categoria) => categoria.chave === 'publica');
  const fraseGrade = indicePublica >= 0 && temDistribuicao
    ? `De cada 100 alunos com escola identificada em ${uf}, ${celulasPorCategoria[indicePublica]} vieram da rede pública.`
    : '';

  return (
    <article aria-labelledby="titulo-composicao" className={`h-full ${cardClasses}`}>
      <header>
        <p className="text-xs font-bold tracking-wide text-brand-600 dark:text-brand-400">ANÁLISE B · PERFIL DA UF</p>
        <h2 id="titulo-composicao" className="mt-1 font-semibold text-ink-900 dark:text-ink-50">
          Composição por tipo de escola · {uf}
        </h2>
        <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
          Distribuição dos registros com dependência administrativa classificada como pública ou privada.
        </p>
      </header>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <span className="text-xs font-semibold text-ink-500 dark:text-ink-400">Registros válidos</span>
          <p className="mt-1 text-2xl font-semibold tracking-[-0.02em] tabular text-ink-900 dark:text-ink-50">{formatarInteiro(composicao.total_validos)}</p>
          <span className="text-xs text-ink-500 dark:text-ink-400">Com escola identificada</span>
        </div>
        <div>
          <span className="text-xs font-semibold text-ink-500 dark:text-ink-400">Total de registros da UF</span>
          <p className="mt-1 text-2xl font-semibold tracking-[-0.02em] tabular text-ink-900 dark:text-ink-50">{formatarInteiro(composicao.total_registros_uf)}</p>
          <span className="text-xs text-ink-500 dark:text-ink-400">Base agregada da unidade</span>
        </div>
        <div>
          <span className="text-xs font-semibold text-ink-500 dark:text-ink-400">Cobertura</span>
          <p className="mt-1 text-2xl font-semibold tracking-[-0.02em] tabular text-ink-900 dark:text-ink-50">
            {composicao.cobertura == null ? '—' : `${formatarNumero(composicao.cobertura)}%`}
          </p>
          <span className="text-xs text-ink-500 dark:text-ink-400">Parcela com classificação disponível</span>
        </div>
      </div>

      {!composicao.mapeamento_confirmado && (
        <div role="note" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
          <strong>Composição provisória.</strong> {composicao.fonte_mapeamento}
        </div>
      )}

      <div role="note" className="mt-4 rounded-lg bg-ink-50 p-3 text-sm text-ink-600 dark:bg-ink-800/60 dark:text-ink-400">
        A classificação usa a <strong className="text-ink-900 dark:text-ink-50">dependência administrativa</strong> da escola de
        conclusão: pública (Federal, Estadual ou Municipal) e privada. A composição cobre apenas os registros com escola
        identificada no Censo Escolar. A cobertura indica essa parcela e não representa todos os inscritos ou presentes da UF.
      </div>

      <section className="mt-6">
        <h3 className="font-semibold text-ink-900 dark:text-ink-50">Distribuição dos registros válidos</h3>
        <p className="text-sm text-ink-500 dark:text-ink-400">Percentuais calculados sobre o total válido.</p>

        {categorias.length > 0 && temDistribuicao ? (
          <>
            <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
              <GradeCem
                forma="quadrado"
                cores={coresGrade}
                rotulo={`De cada 100 registros válidos: ${descricaoGrade}`}
                className="w-full max-w-[168px] shrink-0 self-center"
              />

              <div>
                {fraseGrade && (
                  <p className="text-sm text-ink-600 dark:text-ink-400">{fraseGrade}</p>
                )}
                <ul className="mt-3 space-y-1.5">
                  {categorias.map((categoria, indice) => (
                    <li key={categoria.chave} className="flex items-center gap-2 text-sm">
                      <span className={`size-2.5 rounded-[3px] ${CORES_LEGENDA[categoria.chave] ?? 'bg-ink-400'}`} aria-hidden="true" />
                      <span className="text-ink-600 dark:text-ink-400">{categoria.rotulo}</span>
                      <strong className="text-ink-900 dark:text-ink-50">{formatarNumero(categoria.percentual_validos)}%</strong>
                      <span className="text-xs text-ink-400 dark:text-ink-500">({celulasPorCategoria[indice]} de 100)</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        ) : (
          <p className="mt-4 text-sm text-ink-500 dark:text-ink-400">Não há categorias válidas disponíveis para esta UF.</p>
        )}
      </section>

    </article>
  );
}

function CartaoDetalhamento({ composicao, uf }) {
  if (!composicao) return null;

  const categorias = composicao.categorias ?? [];
  const excluidos = composicao.excluidos ?? [];

  return (
    <article aria-labelledby="titulo-detalhamento" className={cardClasses}>
      <section>
        <p className="text-xs font-bold tracking-wide text-brand-600 dark:text-brand-400">ANÁLISE B · DETALHAMENTO</p>
        <h3 id="titulo-detalhamento" className="mt-1 font-semibold text-ink-900 dark:text-ink-50">Detalhamento por categoria · {uf}</h3>
        <p className="text-sm text-ink-500 dark:text-ink-400">Quantidade de registros e participação relativa na base.</p>

        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <div>
        <div className="overflow-x-auto rounded-lg border border-ink-200 dark:border-ink-800">
          <table className="w-full min-w-[480px] text-left text-sm">
            <caption className="sr-only">
              Quantidade e percentual de participantes por tipo de escola em {uf}
            </caption>
            <thead className="bg-ink-50 text-xs font-semibold text-ink-500 dark:bg-ink-800/60 dark:text-ink-400">
              <tr>
                <th scope="col" className="px-4 py-2.5">Categoria</th>
                <th scope="col" className="px-4 py-2.5">Participantes</th>
                <th scope="col" className="px-4 py-2.5">% dos válidos</th>
                <th scope="col" className="px-4 py-2.5">% do total da UF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
              {categorias.map((categoria) => (
                <tr key={categoria.chave}>
                  <th scope="row" className="px-4 py-2.5 font-medium text-ink-900 dark:text-ink-50">{categoria.rotulo}</th>
                  <td className="px-4 py-2.5 text-ink-600 dark:text-ink-400">{formatarInteiro(categoria.quantidade)}</td>
                  <td className="px-4 py-2.5 font-semibold text-ink-900 dark:text-ink-50">{formatarNumero(categoria.percentual_validos)}%</td>
                  <td className="px-4 py-2.5 text-ink-600 dark:text-ink-400">{formatarNumero(categoria.percentual_total)}%</td>
                </tr>
              ))}
              <tr className="bg-ink-50 font-semibold dark:bg-ink-800/60">
                <th scope="row" className="px-4 py-2.5 text-ink-900 dark:text-ink-50">Total válido</th>
                <td className="px-4 py-2.5 text-ink-900 dark:text-ink-50">{formatarInteiro(composicao.total_validos)}</td>
                <td className="px-4 py-2.5 text-ink-900 dark:text-ink-50">100%</td>
                <td className="px-4 py-2.5 text-ink-400">—</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="mt-2 text-xs text-ink-500 dark:text-ink-500">
          * A soma dos percentuais exibidos pode diferir de 100% em até 0,01 ponto por arredondamento.
        </p>
        </div>

      <details open className="rounded-lg border border-ink-200 p-3 text-sm dark:border-ink-800">
        <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-ink-700 dark:text-ink-300">
          <span>Registros fora do denominador válido</span>
          <strong className="text-ink-900 dark:text-ink-50">{formatarInteiro(composicao.total_excluidos)}</strong>
        </summary>

        {excluidos.length > 0 ? (
          <ul className="mt-3 space-y-2 border-t border-ink-100 pt-3 dark:border-ink-800">
            {excluidos.map((item) => (
              <li key={`${item.chave}-${item.codigo ?? 'nulo'}`} className="flex justify-between text-ink-600 dark:text-ink-400">
                <span>{item.rotulo}</span>
                <span className="text-ink-900 dark:text-ink-50">
                  {formatarInteiro(item.quantidade)}
                  <small className="ml-1 text-ink-500 dark:text-ink-500">({formatarNumero(item.percentual_total)}% do total)</small>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-ink-500 dark:text-ink-400">Não há detalhes de exclusão disponíveis.</p>
        )}
      </details>
        </div>
      </section>
    </article>
  );
}

async function copiarTexto(texto) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(texto);
    return;
  }
  // Alternativa para navegadores sem a API de área de transferência (ou fora de HTTPS)
  const campo = document.createElement('textarea');
  campo.value = texto;
  campo.setAttribute('readonly', '');
  campo.style.position = 'fixed';
  campo.style.opacity = '0';
  document.body.appendChild(campo);
  try {
    campo.select();
    if (!document.execCommand('copy')) throw new Error('copy failed');
  } finally {
    campo.remove();
  }
}

function BotaoCopiarResultado({ resultado }) {
  const [status, setStatus] = useState('ocioso'); // ocioso | copiado | erro
  const timer = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);

  const percentil = Number(resultado?.desempenho?.percentil_usuario);
  if (!Number.isFinite(percentil)) return null;

  const texto =
    `Fiquei no percentil ${Math.floor(percentil)} em Matemática em ${resultado.estado_referencia} ` +
    `no ENEM ${resultado.ano_referencia} 📊 ${window.location.origin}`;

  async function handleCopiar() {
    try {
      await copiarTexto(texto);
      setStatus('copiado');
    } catch {
      setStatus('erro');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus('ocioso'), 2500);
  }

  const rotulos = {
    ocioso: 'Copiar resultado',
    copiado: 'Copiado!',
    erro: 'Não foi possível copiar',
  };

  return (
    <button
      type="button"
      onClick={handleCopiar}
      title={texto}
      className={`inline-flex shrink-0 items-center gap-2 self-start rounded-lg border px-4 py-2 text-sm font-semibold transition-colors sm:self-auto ${
        status === 'copiado'
          ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
          : 'border-ink-300 bg-white text-ink-700 hover:border-brand-500 hover:text-brand-700 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-200 dark:hover:text-brand-300'
      }`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {status === 'copiado' ? (
          <path d="M5 12l5 5L20 7" />
        ) : (
          <>
            <rect x="9" y="9" width="11" height="11" rx="2" />
            <path d="M5 15V5a2 2 0 0 1 2-2h10" />
          </>
        )}
      </svg>
      <span aria-live="polite">{rotulos[status]}</span>
    </button>
  );
}

const campoBase =
  'w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-ink-900 focus:outline-none focus:ring-2 ' +
  'dark:bg-ink-800 dark:text-ink-50';
const campoNormal = 'border-ink-300 focus:border-brand-500 focus:ring-brand-500/30 dark:border-ink-700';
const campoErro = 'border-red-400 focus:border-red-500 focus:ring-red-500/30 dark:border-red-700';

function Escola() {
  const { usuario } = useAuth();
  const [estado, setEstado] = useState(() => usuario?.perfil?.uf ?? '');
  const [nota, setNota] = useState(() => notaInicial(usuario, 'mt').replace('.', ','));
  const [errosCampos, setErrosCampos] = useState({});
  const [resultado, setResultado] = useState(null);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setErro('');

    const erros = validarCampos(estado, nota);
    setErrosCampos(erros);

    if (Object.keys(erros).length > 0) {
      return;
    }

    setResultado(null);
    setLoading(true);

    try {
      const resposta = await consultarEscola({
        estado,
        nota_matematica: Number(nota.trim().replace(',', '.')),
      });
      setResultado(resposta.dados);
      const publica = resposta.dados.composicao_escolar?.categorias?.find((c) => c.chave === 'publica');
      registrarConsulta(usuario?.email, {
        rota: '/escola',
        filtro: 'Tipo de Escola',
        resumo: `Percentil ${pct(resposta.dados.desempenho.percentil_usuario)} · ${resposta.dados.estado_referencia}${
          publica ? ` · ${pct(publica.percentual_validos)} rede pública` : ''
        }`,
      });
    } catch (error) {
      setErro(error?.message || 'Não foi possível calcular a análise. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:px-10 md:py-14">
      <PageHeader
        numero="04"
        titulo="Tipo de escola:"
        destaque="pública × privada"
        descricao="Consulte sua posição relativa em Matemática na UF da prova e visualize, separadamente, a distribuição agregada das escolas de conclusão identificadas entre as redes pública e privada."
      />

      <section aria-labelledby="titulo-parametros" className={`mt-8 ${cardClasses}`}>
        <div className="mb-5 flex items-start gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
            01
          </span>
          <div>
            <h2 id="titulo-parametros" className="font-semibold text-ink-900 dark:text-ink-50">Parâmetros da consulta</h2>
            <p className="text-sm text-ink-500 dark:text-ink-400">Todos os campos são obrigatórios.</p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1.4fr_auto] lg:items-start"
        >
          <div>
            <label htmlFor="uf-escola" className="mb-1.5 block text-sm font-medium text-ink-900 dark:text-ink-50">
              UF onde você realizou a prova
            </label>

            <select
              id="uf-escola"
              value={estado}
              onChange={(event) => setEstado(event.target.value)}
              aria-invalid={Boolean(errosCampos.estado)}
              aria-describedby={errosCampos.estado ? 'erro-uf-escola' : undefined}
              className={`${campoBase} ${errosCampos.estado ? campoErro : campoNormal}`}
            >
              <option value="">Selecione a UF</option>
              {UFS.map((uf) => (
                <option value={uf} key={uf}>{uf}</option>
              ))}
            </select>

            {errosCampos.estado && (
              <p id="erro-uf-escola" className="mt-1 text-xs text-red-600 dark:text-red-400">{errosCampos.estado}</p>
            )}
          </div>

          <div>
            <label htmlFor="nota-escola" className="mb-1.5 block text-sm font-medium text-ink-900 dark:text-ink-50">
              Sua nota de Matemática
            </label>

            <input
              id="nota-escola"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={nota}
              onChange={(event) => setNota(event.target.value)}
              placeholder="Ex.: 720,5"
              aria-invalid={Boolean(errosCampos.nota)}
              aria-describedby={errosCampos.nota ? 'erro-nota-escola ajuda-nota-escola' : 'ajuda-nota-escola'}
              className={`${campoBase} ${errosCampos.nota ? campoErro : campoNormal}`}
            />

            <p id="ajuda-nota-escola" className="mt-1 text-xs text-ink-500 dark:text-ink-400">
              Informe um valor entre 0 e 1000 pontos.
            </p>

            {errosCampos.nota && (
              <p id="erro-nota-escola" className="mt-1 text-xs text-red-600 dark:text-red-400">{errosCampos.nota}</p>
            )}
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            {/* Espaçador com a altura do rótulo, para alinhar o botão aos campos */}
            <span aria-hidden="true" className="mb-1.5 hidden text-sm lg:block">&nbsp;</span>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors
                hover:bg-brand-700 disabled:cursor-wait disabled:opacity-70 lg:w-auto"
            >
              {loading ? 'Calculando análise…' : 'Calcular análise'}
            </button>
          </div>
        </form>

        <div className="mt-5 flex flex-col gap-1 border-t border-ink-200 pt-4 text-xs text-ink-500 md:flex-row md:gap-6 dark:border-ink-800 dark:text-ink-400">
          <p>
            <strong className="font-semibold text-ink-700 dark:text-ink-300">Referência:</strong> microdados do ENEM 2025
            (INEP). A UF considerada é a do local de prova.
          </p>
          <p>A composição por tipo de escola é um indicador agregado da UF, sem ligação individual com a nota informada.</p>
        </div>
      </section>

      <section aria-live="polite" aria-busy={loading} className="mt-10 space-y-6">
        {erro && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-950/40">
            <strong className="text-red-800 dark:text-red-300">Não foi possível concluir a análise</strong>
            <p className="mt-1 text-sm text-red-700 dark:text-red-400">{erro}</p>
          </div>
        )}

        {!resultado && !erro && !loading && (
          <div className="rounded-2xl border border-dashed border-ink-300 bg-white p-10 text-center dark:border-ink-700 dark:bg-ink-900">
            <span className="mx-auto flex size-8 items-center justify-center rounded-full bg-ink-100 text-xs font-bold text-ink-500 dark:bg-ink-800 dark:text-ink-400">
              02
            </span>
            <h2 className="mt-3 font-semibold text-ink-900 dark:text-ink-50">Sua análise aparecerá aqui</h2>
            <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
              Escolha a UF e informe sua nota de Matemática para visualizar
              seu percentil e a composição por tipo de escola.
            </p>
          </div>
        )}

        {loading && (
          <div role="status" className="flex items-center gap-4 rounded-[22px] border border-ink-900/10 bg-white/80 p-6 dark:border-white/10 dark:bg-white/[0.03]">
            <span className="size-8 shrink-0 animate-spin rounded-full border-2 border-ink-200 border-t-brand-600 motion-reduce:animate-none dark:border-ink-700" />
            <div>
              <strong className="text-ink-900 dark:text-ink-50">Calculando sua análise</strong>
              <p className="text-sm text-ink-500 dark:text-ink-400">Processando os dados de referência do ENEM 2025…</p>
            </div>
          </div>
        )}

        {resultado && (
          <>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold tracking-widest text-emerald-600 dark:text-emerald-400">ANÁLISE CONCLUÍDA</p>
                <h2 className="mt-1 font-display text-3xl tracking-tight text-ink-900 dark:text-ink-50">Resultados da consulta</h2>
                <p className="text-sm text-ink-500 dark:text-ink-400">
                  Referência: {resultado.estado_referencia} · ENEM {resultado.ano_referencia}
                </p>
              </div>
              <BotaoCopiarResultado resultado={resultado} />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <CartaoPercentil desempenho={resultado.desempenho} uf={resultado.estado_referencia} ano={resultado.ano_referencia} />
              <CartaoComposicao composicao={resultado.composicao_escolar} uf={resultado.estado_referencia} />
            </div>

            <CartaoDetalhamento composicao={resultado.composicao_escolar} uf={resultado.estado_referencia} />

            <aside className="rounded-xl bg-ink-50 p-4 text-sm dark:bg-ink-800/60">
              <span className="text-xs font-semibold text-ink-500 dark:text-ink-400">Como interpretar</span>
              <p className="mt-1 text-ink-600 dark:text-ink-400">
                {resultado.nota_metodologica} As duas análises não devem ser interpretadas como comparação de desempenho
                entre escolas públicas e privadas.
              </p>
            </aside>
          </>
        )}
      </section>
    </div>
  );
}

export default Escola;
