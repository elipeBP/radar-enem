import { useState } from 'react';

import { useAuth } from '../../auth/useAuth';
import { notaInicial } from '../../auth/perfil';
import PageHeader from '../../components/ui/PageHeader';
import FormularioAreas from '../../components/FormularioAreas/FormularioAreas';
import ResultadoAreas from '../../components/ResultadoAreas/ResultadoAreas';
import { consultarAreas } from '../../services/api';
import { registrarConsulta } from '../../auth/historico';

function Areas() {
  const { usuario } = useAuth();
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [erro, setErro] = useState('');

  const notasDoPerfil = {
    nota_cn: notaInicial(usuario, 'cn'),
    nota_ch: notaInicial(usuario, 'ch'),
    nota_lc: notaInicial(usuario, 'lc'),
    nota_mt: notaInicial(usuario, 'mt'),
    nota_redacao: notaInicial(usuario, 'redacao'),
  };

  async function handleConsultar(notas) {
    setLoading(true);
    setErro('');
    setResultado(null);

    try {
      const resposta = await consultarAreas(notas);
      setResultado(resposta.dados);
      registrarConsulta(usuario?.email, {
        rota: '/areas',
        filtro: 'Nota × Área',
        resumo: `Mais forte: ${resposta.dados.area_mais_forte} · mais fraca: ${resposta.dados.area_mais_fraca}`,
      });
    } catch (error) {
      setErro(error?.message || 'Não foi possível realizar a análise. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:px-10 md:py-14">
      <PageHeader
        numero="02"
        titulo="Nota × Área"
        destaque="do Conhecimento"
        descricao="Compare seu desempenho nas áreas do ENEM, identifique seus pontos fortes e visualize como seus resultados se posicionam em relação à distribuição nacional."
      />

      <section aria-labelledby="areas-form-title" className="mt-8 rounded-[22px] border border-ink-900/10 bg-white/80 p-6 dark:border-white/10 dark:bg-white/[0.03]">
        <div className="mb-5">
          <h2 id="areas-form-title" className="font-display text-2xl text-ink-900 dark:text-ink-50">
            Informe suas notas
          </h2>
          <p className="text-sm text-ink-500 dark:text-ink-400">
            Já trouxemos as do seu perfil — ajuste à vontade antes de analisar.
          </p>
        </div>

        <FormularioAreas onConsultar={handleConsultar} carregando={loading} valoresIniciais={notasDoPerfil} />
      </section>

      {erro && (
        <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-950/40">
          <span className="font-semibold text-red-800 dark:text-red-300">Não foi possível concluir a análise</span>
          <p className="mt-1 text-sm text-red-700 dark:text-red-400">{erro}</p>
        </div>
      )}

      {resultado && (
        <section aria-label="Resultado da análise por área" className="mt-12">
          <div className="mb-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-brand-600 dark:text-brand-400">
              Análise concluída
            </p>
            <h2 className="mt-1 font-display text-3xl tracking-tight text-ink-900 dark:text-ink-50">
              Seu desempenho por área
            </h2>
            <p className="text-sm text-ink-500 dark:text-ink-400">
              Consulte os percentis, compare as áreas e observe a dispersão entre seus resultados.
            </p>
          </div>

          <ResultadoAreas resultado={resultado} />
        </section>
      )}
    </div>
  );
}

export default Areas;
