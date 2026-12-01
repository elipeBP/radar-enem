import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { useAuth } from '../../auth/useAuth';
import { notaInicial, primeiroNome, saudacao, temTodasAsNotas } from '../../auth/perfil';
import { lerHistorico, tempoRelativo } from '../../auth/historico';
import Avatar from '../../components/ui/Avatar';
import Radar from '../../components/ui/Radar';
import RadarAreas from '../../components/ui/RadarAreas';
import Simulador from '../../components/ui/Simulador';
import StatusBadge from '../../components/StatusBadge/statusBadge';
import { IconArrowRight, IconArrowUpRight } from '../../components/icons/Icons';
import { checkApiHealth, consultarAreas, consultarNotaUF } from '../../services/api';

const FILTROS = [
  { n: '01', to: '/nota-uf', titulo: 'Nota × UF', descricao: 'Sua nota contra todos os participantes de um estado, em qualquer área.' },
  { n: '02', to: '/areas', titulo: 'Nota × Área do Conhecimento', descricao: 'As cinco notas na mesma régua: onde você brilha e onde perde terreno.' },
  { n: '03', to: '/genero', titulo: 'Trilha de Gênero nas Exatas', descricao: 'Percentil em Matemática ao lado da composição por gênero dos inscritos.' },
  { n: '04', to: '/escola', titulo: 'Tipo de Escola', descricao: 'Percentil por UF e o perfil público × privado das escolas de conclusão.' },
  { n: '05', to: '/idade', titulo: 'Faixa Etária', descricao: 'Percentil por UF e quem são, por idade, os inscritos do estado.' },
];

const ESCOLA = { publica: 'Escola pública', privada: 'Escola privada' };

function formatar(valor, casas = 1) {
  return Number(valor).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

function Chip({ children }) {
  return (
    <span className="rounded-full border border-ink-900/10 bg-white/60 px-3 py-1 text-[13px] font-medium text-ink-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-ink-200">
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
    <article className="relative overflow-hidden rounded-[28px] bg-marinho-profundo p-7 text-paper ring-1 ring-white/[0.07] md:p-9">
      <Radar
        className="pointer-events-none absolute -bottom-24 -right-24 size-80 text-ink-400 opacity-60"
        voce={{ angulo: 40, raio: p != null ? Math.max(0.12, 1 - p / 100) : 0.5 }}
      />

      <p className="eyebrow relative text-brand-500">Matemática · {uf} · ENEM {estado.dados?.ano_referencia ?? '2025'}</p>

      {estado.carregando && (
        <div className="relative mt-6 space-y-3">
          <Esqueleto className="h-20 w-48 bg-white/10" />
          <Esqueleto className="h-4 w-64 bg-white/10" />
          <p className="pt-2 text-xs text-ink-400">Calculando entre milhões de participantes…</p>
        </div>
      )}

      {estado.erro && <p className="relative mt-6 text-sm text-ink-300">Não foi possível calcular agora: {estado.erro}</p>}

      {p != null && (
        <div className="relative">
          <p className="mt-5 text-[96px] font-bold leading-none tracking-[-0.055em] tabular md:text-[116px]">
            {formatar(p)}
            <span className="text-4xl text-brand-500">%</span>
          </p>
          <p className="mt-3 max-w-sm text-[19px] font-medium leading-snug text-ink-200">
            dos participantes de {uf} tiveram nota de Matemática{' '}
            <span className="text-brand-500">abaixo da sua</span>.
          </p>

          <div className="mt-8 max-w-md">
            <div className="relative h-2 rounded-full bg-white/10">
              <span className="absolute inset-y-0 left-0 rounded-full bg-brand-500" style={{ width: `${p}%` }} />
              <span
                className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-marinho-profundo bg-brand-400"
                style={{ left: `${p}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between gap-3 font-mono text-[11px] text-ink-400">
              <span>0</span>
              <span className="truncate">sua nota {formatar(nota, 1)} · média {formatar(estado.dados.media_uf, 1)}</span>
              <span>100</span>
            </div>
          </div>
        </div>
      )}

      <Link to="/nota-uf" className="relative mt-8 inline-flex items-center gap-1.5 text-sm text-ink-300 transition-colors hover:text-paper">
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

  const dados = estado.dados;

  return (
    <article className="flex flex-col rounded-[28px] border border-ink-900/10 bg-white/80 p-7 md:p-9 dark:border-white/10 dark:bg-white/[0.03]">
      <p className="eyebrow text-sinal-600 dark:text-sinal-400">Radar das 5 áreas · percentil nacional</p>

      {estado.carregando && <Esqueleto className="mx-auto mt-8 size-64 rounded-full bg-ink-900/[0.06] dark:bg-white/[0.06]" />}
      {estado.erro && <p className="mt-6 text-sm text-ink-500">Não foi possível calcular agora: {estado.erro}</p>}

      {dados && (
        <>
          <div className="mt-4 flex justify-center text-ink-700 dark:text-ink-200">
            <RadarAreas areas={dados.areas} destaque={dados.area_mais_forte} />
          </div>
          <div className="mt-2 grid grid-cols-2 gap-4 border-t border-ink-900/10 pt-4 text-sm dark:border-white/10">
            <div>
              <p className="text-xs text-ink-500 dark:text-ink-400">Mais forte</p>
              <p className="font-semibold text-brand-600 dark:text-brand-400">{dados.area_mais_forte}</p>
            </div>
            <div>
              <p className="text-xs text-ink-500 dark:text-ink-400">Mais fraca</p>
              <p className="font-semibold text-ink-800 dark:text-ink-100">{dados.area_mais_fraca}</p>
            </div>
          </div>
        </>
      )}

      <Link to="/areas" className="mt-6 inline-flex items-center gap-1.5 text-sm text-ink-500 transition-colors hover:text-ink-900 dark:text-ink-400 dark:hover:text-paper">
        Abrir análise completa <IconArrowUpRight className="size-4" />
      </Link>
    </article>
  );
}

function ConviteNotas({ titulo, texto }) {
  return (
    <article className="flex flex-col justify-center rounded-[28px] border border-dashed border-ink-900/20 p-8 dark:border-white/15">
      <p className="font-display text-2xl text-ink-800 dark:text-ink-100">{titulo}</p>
      <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">{texto}</p>
      <Link to="/perfil" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 dark:text-brand-400">
        Adicionar notas ao perfil <IconArrowRight className="size-4" />
      </Link>
    </article>
  );
}

function Home() {
  const { usuario } = useAuth();
  const [apiStatus, setApiStatus] = useState('checking');
  const [historico] = useState(() => lerHistorico(usuario.email));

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
      <header className="animate-fade-up relative grid grid-cols-1 gap-6 md:grid-cols-[1fr_auto] md:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="eyebrow text-brand-600 dark:text-brand-400">{hoje}</p>
            <StatusBadge status={apiStatus} />
          </div>
          <h1 className="mt-4 font-display text-[54px] leading-[1] text-ink-900 md:text-[76px] dark:text-paper">
            {saudacao()},
            <br className="sm:hidden" /> <em className="text-brand-600 dark:text-brand-500">{primeiroNome(usuario)}.</em>
          </h1>
          <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-ink-600 dark:text-ink-300">
            Contextualize sua nota do ENEM com dados reais — deixando os limites dos dados à vista.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <Avatar nome={usuario.nome} foto={perfil.foto} tamanho="md" />
            {perfil.uf && <Chip>{perfil.uf}</Chip>}
            <Chip>ENEM {perfil.anoEnem}</Chip>
            {ESCOLA[perfil.escola] && <Chip>{ESCOLA[perfil.escola]}</Chip>}
            {perfil.curso && <Chip>Rumo a {perfil.curso}</Chip>}
            <Link to="/perfil" className="ml-1 text-sm font-medium text-ink-500 underline-offset-4 hover:text-ink-900 hover:underline dark:text-ink-400 dark:hover:text-paper">
              Editar perfil
            </Link>
          </div>
        </div>

        <Radar className="pointer-events-none hidden size-60 text-ink-400 md:block lg:size-72" />
      </header>

      <section className="mt-14">
        <div className="mb-5 flex items-end justify-between">
          <h2 className="font-display text-3xl text-ink-900 dark:text-paper">Seu raio-X</h2>
          <span className="eyebrow text-ink-400">Microdados reais · INEP</span>
        </div>

        {temMt || temTodas ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.15fr_1fr]">
            {temMt ? (
              <CartaoPosicaoUF usuario={usuario} />
            ) : (
              <ConviteNotas titulo="Falta sua UF ou nota de Matemática." texto="Com elas, mostramos sua posição entre os participantes do seu estado." />
            )}
            {temTodas ? (
              <CartaoAreas usuario={usuario} />
            ) : (
              <ConviteNotas titulo="Faltam algumas notas." texto="Preencha as cinco áreas para ver seu radar de desempenho." />
            )}
          </div>
        ) : (
          <article className="flex flex-col items-start gap-4 rounded-[28px] border border-dashed border-ink-900/20 p-8 md:flex-row md:items-center md:justify-between md:p-10 dark:border-white/15">
            <div>
              <p className="font-display text-3xl text-ink-800 dark:text-ink-100">Seu raio-X aparece aqui — quando quiser.</p>
              <p className="mt-2 max-w-md text-sm text-ink-500 dark:text-ink-400">
                As notas são opcionais. Enquanto isso, use o simulador abaixo ou qualquer filtro.
              </p>
            </div>
            <Link to="/perfil" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-ink-900 px-5 py-3 text-sm font-semibold text-paper hover:bg-ink-800 dark:bg-brand-500 dark:text-ink-950 dark:hover:bg-brand-400">
              Adicionar notas <IconArrowRight className="size-4" />
            </Link>
          </article>
        )}
      </section>

      <section className="mt-6">
        <Simulador usuario={usuario} />
      </section>

      <section className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="mb-2 flex items-end justify-between">
            <h2 className="font-display text-3xl text-ink-900 dark:text-paper">Filtros de análise</h2>
            <span className="eyebrow text-ink-400">05 recortes</span>
          </div>

          <ol className="border-t border-ink-900/10 dark:border-white/10">
            {FILTROS.map(({ n, to, titulo, descricao }) => (
              <li key={to} className="border-b border-ink-900/10 dark:border-white/10">
                <Link to={to} className="group flex items-center gap-5 py-5">
                  <span className="font-mono text-sm text-ink-400 transition-colors group-hover:text-brand-600 dark:group-hover:text-brand-400">{n}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[22px] leading-tight text-ink-900 transition-transform duration-300 group-hover:translate-x-1 dark:text-paper">
                      {titulo}
                    </span>
                    <span className="mt-0.5 block text-sm text-ink-500 dark:text-ink-400">{descricao}</span>
                  </span>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-ink-900/10 text-ink-500 transition-all group-hover:border-brand-500 group-hover:bg-brand-500 group-hover:text-ink-950 dark:border-white/15 dark:text-ink-300">
                    <IconArrowUpRight className="size-4" />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>

        <div>
          <div className="mb-2 flex items-end justify-between">
            <h2 className="font-display text-3xl text-ink-900 dark:text-paper">Atividade recente</h2>
          </div>

          {historico.length === 0 ? (
            <div className="rounded-[22px] border border-dashed border-ink-900/15 p-6 text-sm text-ink-500 dark:border-white/15 dark:text-ink-400">
              Suas consultas aparecem aqui. Abra um filtro para começar.
            </div>
          ) : (
            <ul className="border-t border-ink-900/10 dark:border-white/10">
              {historico.map((item) => (
                <li key={item.id} className="border-b border-ink-900/10 dark:border-white/10">
                  <Link to={item.rota} className="group flex items-start gap-3 py-4">
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-sinal-400" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="font-semibold text-ink-900 group-hover:text-brand-600 dark:text-paper dark:group-hover:text-brand-400">{item.filtro}</span>
                        <span className="shrink-0 font-mono text-[11px] text-ink-400">{tempoRelativo(item.quando)}</span>
                      </span>
                      <span className="mt-0.5 block text-sm text-ink-500 dark:text-ink-400">{item.resumo}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <footer className="mt-16 flex flex-col gap-2 border-t border-ink-900/10 pt-6 text-xs leading-relaxed text-ink-500 md:flex-row md:justify-between dark:border-white/10 dark:text-ink-400">
        <span>Dados públicos do INEP (Microdados do ENEM 2024 e 2025), sem informação individual identificável. Seu perfil fica só neste navegador.</span>
        <span className="shrink-0">Projeto Aplicado III · UniSENAI/SC · Ciência de Dados e IA</span>
      </footer>
    </div>
  );
}

export default Home;
