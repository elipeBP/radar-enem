import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { useAuth } from '../../auth/useAuth';
import { primeiroNome } from '../../auth/perfil';
import FotoUploader from '../../components/ui/FotoUploader';
import Logo from '../../components/ui/Logo';
import { NotasCampos, SobreVoceCampos } from '../../components/ui/CamposPerfil';
import { notasValidas } from '../../auth/perfil';
import { IconArrowRight, IconCheck } from '../../components/icons/Icons';

const PASSOS = [
  { titulo: 'Uma foto', destaque: 'sua', descricao: 'Aparece no seu perfil e no menu. Tudo nesta configuração é opcional — dá pra pular e explorar direto.' },
  { titulo: 'Conte um pouco', destaque: 'sobre você', descricao: 'Com a sua UF e edição do ENEM, os filtros já abrem no seu recorte. Nada aqui é obrigatório.' },
  { titulo: 'E as suas', destaque: 'notas', descricao: 'Se quiser, montamos o seu raio-X na tela inicial. Sem notas, você ainda usa todos os filtros e o simulador normalmente.' },
];

function Onboarding() {
  const { usuario, atualizarUsuario } = useAuth();
  const navigate = useNavigate();

  const [passo, setPasso] = useState(0);
  const [foto, setFoto] = useState(usuario?.perfil?.foto ?? null);
  const [sobre, setSobre] = useState({
    uf: usuario?.perfil?.uf ?? '',
    anoEnem: usuario?.perfil?.anoEnem ?? 2025,
    escola: usuario?.perfil?.escola ?? '',
    curso: usuario?.perfil?.curso ?? '',
  });
  const [notas, setNotas] = useState(
    usuario?.perfil?.notas ?? { cn: '', ch: '', lc: '', mt: '', redacao: '' },
  );
  const [erro, setErro] = useState('');

  if (usuario?.onboardingCompleto) {
    return <Navigate to="/" replace />;
  }

  const atual = PASSOS[passo];
  const ultimo = passo === PASSOS.length - 1;

  function avancar() {
    setErro('');

    if (passo === 2 && !notasValidas(notas)) {
      setErro('As notas precisam estar entre 0 e 1000.');
      return;
    }

    if (!ultimo) {
      setPasso((p) => p + 1);
      return;
    }

    finalizar(notas);
  }

  function finalizar(notasFinais) {
    atualizarUsuario({
      onboardingCompleto: true,
      perfil: { foto, ...sobre, notas: notasFinais },
    });
    navigate('/', { replace: true });
  }

  function pular() {
    setErro('');
    if (passo < PASSOS.length - 1) {
      setPasso((p) => p + 1);
    } else {
      finalizar({ cn: '', ch: '', lc: '', mt: '', redacao: '' });
    }
  }

  // Sai da configuração a qualquer momento, guardando o que já foi
  // preenchido (notas inválidas são descartadas, não bloqueiam).
  function explorarAgora() {
    finalizar(notasValidas(notas) ? notas : { cn: '', ch: '', lc: '', mt: '', redacao: '' });
  }

  return (
    <div className="min-h-screen px-5 py-8 md:py-12">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-4">
        <Logo />
        <div className="flex items-center gap-4">
          <span className="hidden font-mono text-xs uppercase tracking-[0.18em] text-ink-500 sm:inline">
            Passo {passo + 1} de {PASSOS.length}
          </span>
          <button
            type="button"
            onClick={explorarAgora}
            className="rounded-full border border-ink-900/15 px-4 py-2 text-sm font-medium text-ink-700 transition-colors hover:border-brand-500 hover:text-brand-600 dark:border-white/15 dark:text-ink-200 dark:hover:text-brand-400"
          >
            Pular e explorar →
          </button>
        </div>
      </div>

      <div className="mx-auto mt-14 max-w-2xl">
        <div className="mb-10 flex gap-2">
          {PASSOS.map((_, i) => (
            <span
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors duration-500 ${
                i <= passo ? 'bg-brand-600' : 'bg-ink-900/10 dark:bg-white/10'
              }`}
            />
          ))}
        </div>

        <div key={passo} className="animate-fade-up">
          {passo === 0 && (
            <p className="mb-3 text-sm text-ink-500">Olá, {primeiroNome(usuario)}. Vamos montar o seu perfil.</p>
          )}
          <h1 className="font-display text-5xl leading-[0.95] tracking-tight text-ink-900 md:text-6xl dark:text-ink-50">
            {atual.titulo} <em className="text-brand-600 dark:text-brand-400">{atual.destaque}</em>
          </h1>
          <p className="mt-4 max-w-lg text-ink-600 dark:text-ink-400">{atual.descricao}</p>

          <div className="mt-10">
            {passo === 0 && <FotoUploader nome={usuario?.nome} foto={foto} onChange={setFoto} />}
            {passo === 1 && <SobreVoceCampos perfil={sobre} onChange={setSobre} />}
            {passo === 2 && <NotasCampos notas={notas} onChange={setNotas} />}
          </div>
        </div>

        {erro && (
          <p role="alert" className="mt-6 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-800 dark:bg-brand-950/60 dark:text-brand-200">
            {erro}
          </p>
        )}

        <div className="mt-12 flex items-center justify-between border-t border-ink-900/10 pt-6 dark:border-white/10">
          <button
            type="button"
            onClick={() => { setErro(''); setPasso((p) => p - 1); }}
            disabled={passo === 0}
            className="rounded-lg px-4 py-2.5 text-sm font-medium text-ink-500 transition-colors hover:text-ink-900 disabled:invisible dark:hover:text-ink-100"
          >
            Voltar
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={pular}
              className="rounded-lg px-4 py-2.5 text-sm font-medium text-ink-500 transition-colors hover:text-ink-900 dark:hover:text-ink-100"
            >
              Pular
            </button>

            <button
              type="button"
              onClick={avancar}
              className="group inline-flex items-center gap-2 rounded-xl bg-ink-900 px-6 py-3 text-sm font-medium text-paper transition-colors hover:bg-ink-800 dark:bg-brand-500 dark:text-ink-950 dark:hover:bg-brand-400"
            >
              {ultimo ? 'Concluir' : 'Continuar'}
              {ultimo ? <IconCheck className="size-4" /> : <IconArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Onboarding;
