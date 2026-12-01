import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../../auth/useAuth';
import Logo from '../../components/ui/Logo';
import Radar from '../../components/ui/Radar';
import { IconArrowRight, IconEye, IconEyeOff } from '../../components/icons/Icons';

const CONTA_DEMO = {
  nome: 'Visitante Demo',
  email: 'visitante@radarenem.demo',
  senha: 'radar-enem-demo',
  perfil: {
    uf: 'SC',
    anoEnem: 2025,
    escola: 'publica',
    curso: 'Ciência de Dados',
    notas: { cn: '650', ch: '700', lc: '600', mt: '720', redacao: '860' },
  },
};

const campo =
  'w-full rounded-xl border border-ink-300 bg-white px-4 py-3 text-[15px] text-ink-900 ' +
  'placeholder:text-ink-400 transition-colors focus:border-ink-900 focus:outline-none ' +
  'focus:ring-4 focus:ring-ink-900/5 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-50 ' +
  'dark:focus:border-ink-300 dark:focus:ring-white/5';

function Entrar() {
  const { usuario, entrar, cadastrar } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [modo, setModo] = useState('entrar');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [verSenha, setVerSenha] = useState(false);
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (usuario) {
    return <Navigate to={usuario.onboardingCompleto ? '/' : '/bem-vindo'} replace />;
  }

  const destino = location.state?.de && location.state.de !== '/entrar' ? location.state.de : '/';

  async function handleSubmit(event) {
    event.preventDefault();
    setErro('');

    if (modo === 'cadastrar') {
      if (nome.trim().length < 2) return setErro('Informe seu nome.');
      if (senha.length < 6) return setErro('A senha precisa ter pelo menos 6 caracteres.');
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setErro('Informe um e-mail válido.');

    setEnviando(true);
    try {
      if (modo === 'entrar') {
        await entrar(email, senha);
        navigate(destino, { replace: true });
      } else {
        await cadastrar({ nome, email, senha });
        navigate('/bem-vindo', { replace: true });
      }
    } catch (error) {
      setErro(error.message);
    } finally {
      setEnviando(false);
    }
  }

  async function entrarComoVisitante() {
    setErro('');
    setEnviando(true);
    try {
      try {
        await entrar(CONTA_DEMO.email, CONTA_DEMO.senha);
      } catch {
        await cadastrar({ ...CONTA_DEMO, onboardingCompleto: true });
      }
      navigate('/', { replace: true });
    } catch (error) {
      setErro(error.message);
    } finally {
      setEnviando(false);
    }
  }

  function trocarModo(novo) {
    setModo(novo);
    setErro('');
  }

  return (
    <div className="flex min-h-screen">
      {/* Painel editorial (desktop) */}
      <aside className="relative m-3 hidden flex-1 overflow-hidden rounded-[32px] bg-marinho-profundo p-10 text-paper ring-1 ring-white/[0.06] lg:flex lg:flex-col">
        <Logo claro />

        <Radar className="pointer-events-none absolute -right-10 top-10 h-[62%] max-h-[520px] text-ink-300" />

        <div className="relative mt-auto max-w-xl">
          <p className="eyebrow text-brand-500">Projeto Aplicado III · Microdados INEP</p>
          <h1 className="mt-5 font-display text-[64px] leading-[0.98]">
            Sua nota é um ponto.
            <br />
            <em className="text-brand-500">O Radar mostra onde.</em>
          </h1>
          <p className="mt-5 max-w-md text-[17px] leading-relaxed text-ink-300">
            Contextualize sua nota do ENEM com dados reais — deixando os limites dos dados à vista.
          </p>

          <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-white/10 pt-6">
            {[
              ['4,8 mi', 'inscritos em 2025'],
              ['2', 'edições: 2024 e 2025'],
              ['5', 'filtros de análise'],
            ].map(([valor, legenda]) => (
              <div key={legenda}>
                <dt className="font-display text-3xl text-paper">{valor}</dt>
                <dd className="mt-1 text-xs text-ink-400">{legenda}</dd>
              </div>
            ))}
          </dl>
        </div>
      </aside>

      {/* Formulário */}
      <main className="flex w-full items-center justify-center px-6 py-12 lg:w-[480px] lg:shrink-0 xl:w-[540px]">
        <div className="animate-fade-up w-full max-w-sm">
          <Logo className="mb-12 lg:hidden" />

          <h2 className="font-display text-4xl tracking-tight text-ink-900 dark:text-ink-50">
            {modo === 'entrar' ? 'Bem-vindo de volta' : 'Crie seu perfil'}
          </h2>
          <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">
            {modo === 'entrar'
              ? 'Entre para ver onde sua nota se posiciona no Brasil.'
              : 'Leva menos de um minuto. Seus dados ficam só neste dispositivo.'}
          </p>

          <div role="tablist" className="mt-8 grid grid-cols-2 rounded-xl bg-ink-900/5 p-1 dark:bg-white/5">
            {[
              ['entrar', 'Entrar'],
              ['cadastrar', 'Criar conta'],
            ].map(([valor, rotulo]) => (
              <button
                key={valor}
                type="button"
                role="tab"
                aria-selected={modo === valor}
                onClick={() => trocarModo(valor)}
                className={`rounded-lg py-2 text-sm font-medium transition-all ${
                  modo === valor
                    ? 'bg-white text-ink-900 shadow-sm dark:bg-ink-800 dark:text-ink-50'
                    : 'text-ink-500 hover:text-ink-800 dark:text-ink-400 dark:hover:text-ink-200'
                }`}
              >
                {rotulo}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {modo === 'cadastrar' && (
              <div>
                <label htmlFor="nome" className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-ink-300">
                  Nome
                </label>
                <input id="nome" autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} className={campo} placeholder="Como quer ser chamado" />
              </div>
            )}

            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-ink-300">
                E-mail
              </label>
              <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={campo} placeholder="voce@exemplo.com" />
            </div>

            <div>
              <label htmlFor="senha" className="mb-1.5 block text-sm font-medium text-ink-700 dark:text-ink-300">
                Senha
              </label>
              <div className="relative">
                <input
                  id="senha"
                  type={verSenha ? 'text' : 'password'}
                  autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className={`${campo} pr-12`}
                  placeholder={modo === 'cadastrar' ? 'Mínimo de 6 caracteres' : '••••••••'}
                />
                <button
                  type="button"
                  onClick={() => setVerSenha((v) => !v)}
                  aria-label={verSenha ? 'Ocultar senha' : 'Mostrar senha'}
                  className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-ink-400 hover:text-ink-700 dark:hover:text-ink-200"
                >
                  {verSenha ? <IconEyeOff className="size-5" /> : <IconEye className="size-5" />}
                </button>
              </div>
            </div>

            {erro && (
              <p role="alert" className="rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-800 dark:bg-brand-950/60 dark:text-brand-200">
                {erro}
              </p>
            )}

            <button
              type="submit"
              disabled={enviando}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-ink-900 py-3.5 text-[15px] font-medium text-paper transition-all hover:bg-ink-800 disabled:opacity-60 dark:bg-brand-500 dark:text-ink-950 dark:hover:bg-brand-400"
            >
              {enviando ? 'Aguarde…' : modo === 'entrar' ? 'Entrar' : 'Criar conta'}
              {!enviando && <IconArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs text-ink-400">
            <span className="h-px flex-1 bg-ink-900/10 dark:bg-white/10" />
            ou
            <span className="h-px flex-1 bg-ink-900/10 dark:bg-white/10" />
          </div>

          <button
            type="button"
            onClick={entrarComoVisitante}
            disabled={enviando}
            className="w-full rounded-xl border border-ink-300 py-3 text-sm font-medium text-ink-700 transition-colors hover:border-ink-900 hover:text-ink-900 disabled:opacity-60 dark:border-ink-700 dark:text-ink-300 dark:hover:border-ink-300 dark:hover:text-ink-50"
          >
            Explorar como visitante
          </button>

          <p className="mt-8 text-center text-xs leading-relaxed text-ink-400">
            Perfis ficam salvos apenas neste navegador — nenhum dado pessoal
            é enviado ao servidor.
          </p>
        </div>
      </main>
    </div>
  );
}

export default Entrar;
