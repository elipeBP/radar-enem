import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../../auth/useAuth';
import PageHeader from '../../components/ui/PageHeader';
import FotoUploader from '../../components/ui/FotoUploader';
import { NotasCampos, SobreVoceCampos } from '../../components/ui/CamposPerfil';
import { classeCampo, notasValidas } from '../../auth/perfil';
import { IconCheck, IconTrash } from '../../components/icons/Icons';

function Secao({ numero, titulo, descricao, children }) {
  return (
    <section className="grid grid-cols-1 gap-6 border-b border-stone-900/10 py-10 md:grid-cols-[260px_1fr] md:gap-12 dark:border-white/10">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-stone-400">{numero}</p>
        <h2 className="mt-1 font-display text-2xl text-stone-900 dark:text-stone-50">{titulo}</h2>
        <p className="mt-1.5 text-sm text-stone-500 dark:text-stone-400">{descricao}</p>
      </div>
      <div>{children}</div>
    </section>
  );
}

function Perfil() {
  const { usuario, atualizarUsuario, excluirConta } = useAuth();
  const navigate = useNavigate();

  const [nome, setNome] = useState(usuario.nome);
  const [foto, setFoto] = useState(usuario.perfil.foto);
  const [sobre, setSobre] = useState({
    uf: usuario.perfil.uf,
    anoEnem: usuario.perfil.anoEnem,
    escola: usuario.perfil.escola,
    curso: usuario.perfil.curso,
  });
  const [notas, setNotas] = useState(usuario.perfil.notas);
  const [mensagem, setMensagem] = useState(null);
  const [confirmarExclusao, setConfirmarExclusao] = useState(false);

  function salvar(event) {
    event.preventDefault();

    if (nome.trim().length < 2) {
      setMensagem({ tipo: 'erro', texto: 'Informe seu nome.' });
      return;
    }
    if (!sobre.uf) {
      setMensagem({ tipo: 'erro', texto: 'Selecione a UF onde você fez a prova.' });
      return;
    }
    if (!notasValidas(notas)) {
      setMensagem({ tipo: 'erro', texto: 'As notas precisam estar entre 0 e 1000.' });
      return;
    }

    atualizarUsuario({ nome: nome.trim(), perfil: { foto, ...sobre, notas } });
    setMensagem({ tipo: 'ok', texto: 'Perfil atualizado.' });
  }

  function handleExcluir() {
    excluirConta();
    navigate('/entrar', { replace: true });
  }

  const membroDesde = new Date(usuario.criadoEm).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:px-10 md:py-14">
      <PageHeader
        rotulo="Conta"
        numero="00"
        titulo="Seu"
        destaque="perfil"
        descricao={`${usuario.email} · membro desde ${membroDesde}`}
      />

      <form onSubmit={salvar}>
        <Secao numero="A" titulo="Foto e nome" descricao="Como você aparece no menu e na tela inicial.">
          <div className="space-y-5">
            <FotoUploader nome={nome} foto={foto} onChange={setFoto} />
            <div>
              <label htmlFor="perfil-nome" className="mb-1.5 block text-sm font-medium text-stone-700 dark:text-stone-300">Nome</label>
              <input id="perfil-nome" value={nome} onChange={(e) => setNome(e.target.value)} className={classeCampo} />
            </div>
          </div>
        </Secao>

        <Secao numero="B" titulo="Sobre você" descricao="Os filtros já abrem com a sua UF e edição selecionadas.">
          <SobreVoceCampos perfil={sobre} onChange={setSobre} />
        </Secao>

        <Secao numero="C" titulo="Suas notas" descricao="Usadas no raio-X da tela inicial e para pré-preencher os filtros. Todas opcionais.">
          <NotasCampos notas={notas} onChange={setNotas} />
        </Secao>

        <div className="sticky bottom-4 z-10 mt-8 flex items-center justify-between gap-4 rounded-2xl border border-stone-900/10 bg-paper/90 px-5 py-3 backdrop-blur dark:border-white/10 dark:bg-paper-dark/90">
          <p
            role="status"
            className={`text-sm ${mensagem?.tipo === 'erro' ? 'text-brand-700 dark:text-brand-300' : 'text-stone-500'}`}
          >
            {mensagem?.texto ?? 'Seus dados ficam salvos apenas neste navegador.'}
          </p>
          <button
            type="submit"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-medium text-paper hover:bg-stone-800 dark:bg-stone-50 dark:text-stone-900 dark:hover:bg-white"
          >
            <IconCheck className="size-4" />
            Salvar alterações
          </button>
        </div>
      </form>

      <section className="mt-16 rounded-2xl border border-brand-600/25 p-6">
        <h2 className="font-display text-2xl text-stone-900 dark:text-stone-50">Excluir conta</h2>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Remove seu perfil, foto e notas deste navegador. Não dá para desfazer.
        </p>

        {confirmarExclusao ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExcluir}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
            >
              <IconTrash className="size-4" />
              Sim, excluir definitivamente
            </button>
            <button
              type="button"
              onClick={() => setConfirmarExclusao(false)}
              className="rounded-lg px-4 py-2 text-sm text-stone-500 hover:text-stone-900 dark:hover:text-stone-100"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmarExclusao(true)}
            className="mt-4 rounded-lg border border-brand-600/40 px-4 py-2 text-sm font-medium text-brand-700 hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-brand-950/40"
          >
            Excluir minha conta
          </button>
        )}
      </section>
    </div>
  );
}

export default Perfil;
