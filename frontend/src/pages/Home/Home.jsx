import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { useAuth } from '../../auth/useAuth';
import { notaInicial, primeiroNome, saudacao, temTodasAsNotas } from '../../auth/perfil';
import Avatar from '../../components/ui/Avatar';
import StatusBadge from '../../components/StatusBadge/statusBadge';
import { IconArrowRight, IconArrowUpRight } from '../../components/icons/Icons';
import { checkApiHealth, consultarAreas, consultarNotaUF } from '../../services/api';

const FILTROS = [
  { n: '01', to: '/nota-uf', titulo: 'Nota × UF', descricao: 'Sua nota contra todos os participantes de uma unidade da federação, em qualquer área.' },
  { n: '02', to: '/areas', titulo: 'Nota × Área do Conhecimento', descricao: 'As cinco notas na mesma régua de percentis: onde você brilha e onde perde terreno.' },
  { n: '03', to: '/genero', titulo: 'Trilha de Gênero nas Exatas', descricao: 'Percentil em Matemática por estado ao lado da composição por gênero dos inscritos.' },
  { n: '04', to: '/escola', titulo: 'Tipo de Escola', descricao: 'Percentil por UF e o perfil público × privado das escolas de conclusão.' },
  { n: '05', to: '/idade', titulo: 'Faixa Etária', descricao: 'Percentil por UF e quem são, por idade, os inscritos no seu estado.' },
];

const ESCOLA = { publica: 'Escola pública', privada: 'Escola privada' };

function formatar(valor, casas = 1) {
  return Number(valor).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

function Chip({ children }) {
  return (
    <span className="rounded-full border border-stone-900/10 bg-white/60 px-3 py-1 text-[13px] text-stone-700 dark:border-white/10 dark:bg-white/5 dark:text-stone-300">
      {children}
    </span>
  );
}

function Esqueleto({ className = '' }) {
  return <span className={`block animate-pulse rounded-md ${className}`} />;
}

function CartaoPosicaoUF({ usuario }) {
  const uf = usuario.perfil.uf;
  const nota = notaInicial(usuario, 'mt');
  const [estado, setEstado] = useState({ carregando: true });

  useEffect(() => {
    let ativo = true;
    consultarNotaUF({ estado: uf, area: 'MT', nota })
      .then((r) => ativo && setEstado({ dados: r.dados }))
      .catch((e) => ativo && setEstado({ erro: e.message }));
    return () => { ativo = false; };
  }, [uf, nota]);

  const p = estado.dados?.percentil_usuario;

  return (
    <article className="relative overflow-hidden rounded-[28px] bg-paper-dark p-7 text-stone-100 ring-1 ring-white/[0.06] md:p-9">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-stone-500">
        Matemática · {uf} · ENEM {estado.dados?.ano_referencia ?? '2025'}
      </p>

      {estado.carregando && (
        <div className="mt-6 space-y-3">
          <Esqueleto className="h-20 w-48 bg-white/10" />
          <Esqueleto className="h-4 w-64 bg-white/10" />
          <p className="pt-2 text-xs text-stone-500">Calculando entre milhões de participantes…</p>
        </div>
      )}

      {estado.erro && <p className="mt-6 text-sm text-stone-400">Não foi possível calcular agora: {estado.erro}</p>}

      {p != null && (
        <>
          <p className="mt-5 text-[92px] font-semibold leading-none tracking-[-0.05em] tabular md:text-[112px]">
            {formatar(p)}
            <span className="text-4xl text-brand-400">%</span>
          </p>
          <p className="mt-3 max-w-sm font-display text-2xl leading-snug text-stone-200">
            dos participantes de {uf} tiveram nota de Matemática <em className="text-brand-400">abaixo da sua</em>.
          </p>

          <div className="mt-8">
            <div className="relative h-2 rounded-full bg-white/10">
              <span className="absolute inset-y-0 left-0 rounded-full bg-brand-500" style={{ width: `${p}%` }} />
              <span
                className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-paper-dark bg-brand-400"
                style={{ left: `${p}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between gap-3 font-mono text-[11px] text-stone-500">
              <span>0</span>
              <span className="truncate">sua nota {formatar(nota, 1)} · média {formatar(estado.dados.media_uf, 1)}</span>
              <span>100</span>
            </div>
          </div>
        </>
      )}

      <Link to="/nota-uf" className="mt-8 inline-flex items-center gap-1.5 text-sm text-stone-400 transition-colors hover:text-stone-100">
        Abrir análise completa <IconArrowUpRight className="size-4" />
      </Link>
    </article>
  );
}

function CartaoAreas({ usuario }) {
  const notas = usuario.perfil.notas;
  const [estado, setEstado] = useState({ carregando: true });

  useEffect(() => {
    let ativo = true;
    consultarAreas({
      nota_cn: Number(notas.cn),
      nota_ch: Number(notas.ch),
      nota_lc: Number(notas.lc),
      nota_mt: Number(notas.mt),
      nota_redacao: Number(notas.redacao),
    })
      .then((r) => ativo && setEstado({ dados: r.dados }))
      .catch((e) => ativo && setEstado({ erro: e.message }));
    return () => { ativo = false; };
  }, [notas.cn, notas.ch, notas.lc, notas.mt, notas.redacao]);

  const areas = estado.dados?.areas ?? [];

  return (
    <article className="rounded-[28px] border border-stone-900/10 bg-white/70 p-7 backdrop-blur md:p-9 dark:border-white/10 dark:bg-white/[0.03]">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-stone-500">Suas 5 áreas · percentil nacional</p>

      {estado.carregando && (
        <div className="mt-6 space-y-4">
          {[0, 1, 2, 3, 4].map((i) => <Esqueleto key={i} className="h-7 w-full bg-stone-900/[0.07] dark:bg-white/[0.07]" />)}
        </div>
      )}

      {estado.erro && <p className="mt-6 text-sm text-stone-500">Não foi possível calcular agora: {estado.erro}</p>}

      {areas.length > 0 && (
        <>
          <ul className="mt-6 space-y-4">
            {areas.map((a) => {
              const forte = a.area === estado.dados.area_mais_forte;
              const fraca = a.area === estado.dados.area_mais_fraca;
              return (
                <li key={a.area}>
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="text-stone-800 dark:text-stone-200">
                      {a.area}
                      {forte && <span className="ml-2 font-mono text-[10px] uppercase tracking-wider text-brand-600 dark:text-brand-400">mais forte</span>}
                      {fraca && <span className="ml-2 font-mono text-[10px] uppercase tracking-wider text-stone-400">mais fraca</span>}
                    </span>
                    <span className="font-mono tabular text-stone-900 dark:text-stone-100">{formatar(a.percentil)}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-stone-900/[0.07] dark:bg-white/10">
                    <div
                      className={`h-full rounded-full transition-[width] duration-700 ${forte ? 'bg-brand-600' : 'bg-stone-800 dark:bg-stone-300'}`}
                      style={{ width: `${Math.min(100, Math.max(0, a.percentil))}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>

          <p className="mt-6 border-t border-stone-900/10 pt-4 text-sm text-stone-600 dark:border-white/10 dark:text-stone-400">
            Dispersão entre percentis:{' '}
            <span className="font-mono text-stone-900 dark:text-stone-100">{formatar(estado.dados.desvio_padrao_percentis, 2)}</span>
          </p>
        </>
      )}

      <Link to="/areas" className="mt-6 inline-flex items-center gap-1.5 text-sm text-stone-500 transition-colors hover:text-stone-900 dark:hover:text-stone-100">
        Abrir análise completa <IconArrowUpRight className="size-4" />
      </Link>
    </article>
  );
}

function Home() {
  const { usuario } = useAuth();
  const [apiStatus, setApiStatus] = useState('checking');

  useEffect(() => {
    let ativo = true;
    checkApiHealth()
      .then(() => ativo && setApiStatus('online'))
      .catch(() => ativo && setApiStatus('offline'));
    return () => { ativo = false; };
  }, []);

  const perfil = usuario.perfil;
  const temMt = Boolean(perfil.uf) && notaInicial(usuario, 'mt') !== '';
  const temTodas = temTodasAsNotas(usuario);
  const hoje = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:px-10 md:py-14">
      <header className="animate-fade-up flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-stone-500">{hoje}</p>
          <h1 className="mt-3 font-display text-6xl leading-[0.92] tracking-tight text-stone-900 md:text-7xl dark:text-stone-50">
            {saudacao()}, <em className="text-brand-600 dark:text-brand-400">{primeiroNome(usuario)}.</em>
          </h1>
        </div>
        <StatusBadge status={apiStatus} />
      </header>

      <section className="animate-fade-up mt-8 flex flex-wrap items-center gap-3 [animation-delay:80ms]">
        <Avatar nome={usuario.nome} foto={perfil.foto} tamanho="md" />
        {perfil.uf && <Chip>{perfil.uf}</Chip>}
        <Chip>ENEM {perfil.anoEnem}</Chip>
        {ESCOLA[perfil.escola] && <Chip>{ESCOLA[perfil.escola]}</Chip>}
        {perfil.curso && <Chip>Rumo a {perfil.curso}</Chip>}
        <Link to="/perfil" className="ml-1 text-sm text-stone-500 underline-offset-4 hover:text-stone-900 hover:underline dark:hover:text-stone-100">
          Editar perfil
        </Link>
      </section>

      <section className="mt-12">
        <div className="mb-5 flex items-end justify-between">
          <h2 className="font-display text-3xl tracking-tight text-stone-900 dark:text-stone-50">Seu raio-X</h2>
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-stone-500">microdados reais · INEP</span>
        </div>

        {temMt || temTodas ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.15fr_1fr]">
            {temMt && <CartaoPosicaoUF usuario={usuario} />}
            {temTodas ? (
              <CartaoAreas usuario={usuario} />
            ) : (
              <article className="flex flex-col justify-center rounded-[28px] border border-dashed border-stone-900/20 p-8 dark:border-white/15">
                <p className="font-display text-2xl text-stone-800 dark:text-stone-200">Faltam algumas notas.</p>
                <p className="mt-2 text-sm text-stone-500">Preencha as cinco áreas no seu perfil para comparar todas na mesma régua.</p>
                <Link to="/perfil" className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 dark:text-brand-400">
                  Completar notas <IconArrowRight className="size-4" />
                </Link>
              </article>
            )}
          </div>
        ) : (
          <article className="flex flex-col items-start gap-4 rounded-[28px] border border-dashed border-stone-900/20 p-8 md:flex-row md:items-center md:justify-between md:p-10 dark:border-white/15">
            <div>
              <p className="font-display text-3xl text-stone-800 dark:text-stone-200">Seu raio-X aparece aqui.</p>
              <p className="mt-2 max-w-md text-sm text-stone-500">
                Adicione sua UF e suas notas ao perfil: calculamos sua posição entre milhões de participantes automaticamente.
              </p>
            </div>
            <Link to="/perfil" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-sm font-medium text-paper hover:bg-stone-800 dark:bg-stone-50 dark:text-stone-900">
              Completar perfil <IconArrowRight className="size-4" />
            </Link>
          </article>
        )}
      </section>

      <section className="mt-16">
        <div className="mb-2 flex items-end justify-between">
          <h2 className="font-display text-3xl tracking-tight text-stone-900 dark:text-stone-50">Filtros de análise</h2>
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-stone-500">05 recortes</span>
        </div>

        <ol className="border-t border-stone-900/10 dark:border-white/10">
          {FILTROS.map(({ n, to, titulo, descricao }) => (
            <li key={to} className="border-b border-stone-900/10 dark:border-white/10">
              <Link
                to={to}
                className="group grid grid-cols-[40px_1fr_auto] items-center gap-x-4 gap-y-1 py-6 md:grid-cols-[64px_minmax(0,1fr)_minmax(0,1.2fr)_auto] md:gap-8"
              >
                <span className="font-mono text-sm text-stone-400 transition-colors group-hover:text-brand-600 dark:group-hover:text-brand-400">{n}</span>
                <span className="font-display text-2xl leading-tight text-stone-900 transition-transform duration-300 group-hover:translate-x-1 md:text-[28px] dark:text-stone-100">
                  {titulo}
                </span>
                <span className="col-start-2 row-start-2 text-sm text-stone-500 md:col-start-auto md:row-start-auto dark:text-stone-400">{descricao}</span>
                <span className="col-start-3 row-start-1 flex size-10 items-center justify-center rounded-full border border-stone-900/10 text-stone-500 transition-all group-hover:border-brand-600 group-hover:bg-brand-600 group-hover:text-white md:col-start-auto md:row-start-auto dark:border-white/15">
                  <IconArrowUpRight className="size-4" />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <footer className="mt-16 text-xs leading-relaxed text-stone-500">
        Dados públicos do INEP (Microdados do ENEM 2024 e 2025), sem informação individual
        identificável. Seu perfil fica salvo apenas neste navegador. Projeto Aplicado III —
        Ciência de Dados e IA, Centro Universitário SENAI/SC.
      </footer>
    </div>
  );
}

export default Home;
