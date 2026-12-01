import { useEffect, useState } from 'react';

import { useAuth } from '../../auth/useAuth';
import { anoInicial, notaInicial, ufInicial } from '../../auth/perfil';
import PageHeader from '../../components/ui/PageHeader';
import StatusBadge from '../../components/StatusBadge/statusBadge';
import ResultadoGenero from '../../components/ResultadoGenero/ResultadoGenero';
import FiltrosDashboard from '../../components/FiltrosDashboard/FiltrosDashboard';
import { checkApiHealth, consultarGenero } from '../../services/api';
import { pct, registrarConsulta } from '../../auth/historico';

function Genero() {
  const { usuario } = useAuth();
  const [ano, setAno] = useState(() => anoInicial(usuario));
  const [estados, setEstados] = useState(() => [ufInicial(usuario)]);
  const [notaMatematica, setNotaMatematica] = useState(() => notaInicial(usuario, 'mt'));

  const [apiStatus, setApiStatus] = useState('checking');
  const [resultado, setResultado] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let ativo = true;

    async function verificarAPI() {
      try {
        await checkApiHealth();
        if (ativo) setApiStatus('online');
      } catch {
        if (ativo) setApiStatus('offline');
      }
    }

    verificarAPI();

    return () => {
      ativo = false;
    };
  }, []);

  async function handleConsultar() {
    setLoading(true);
    setError('');
    setResultado(null);

    try {
      const resposta = await consultarGenero({
        ano: Number(ano),
        estados,
        notaMatematica: notaMatematica === '' ? null : Number(notaMatematica),
      });

      const dados = resposta?.dados ?? resposta;
      setResultado(dados);
      registrarConsulta(usuario?.email, {
        rota: '/genero',
        filtro: 'Trilha de Gênero',
        resumo: `Percentil ${pct(dados.percentil_usuario)} em Matemática · ${(dados.estados_referencia ?? estados).join(', ')} · ${dados.ano_referencia ?? ano}`,
      });
    } catch (err) {
      setError(err?.message || 'Ocorreu um erro ao consultar os dados.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:px-10 md:py-14">
      <PageHeader
        numero="03"
        titulo="Trilha de Gênero"
        destaque="nas Exatas"
        descricao="Percentil da sua nota de Matemática entre os participantes da(s) UF(s) escolhida(s), ao lado da composição por gênero dos inscritos — duas estatísticas independentes, sem correlação entre nota e gênero."
      >
        <StatusBadge status={apiStatus} />
      </PageHeader>

      <div className="mt-8">
        <FiltrosDashboard
          ano={ano}
          setAno={setAno}
          estados={estados}
          setEstados={setEstados}
          notaMatematica={notaMatematica}
          setNotaMatematica={setNotaMatematica}
          onConsultar={handleConsultar}
          loading={loading}
        />
      </div>

      <div className="mt-10">
        <div className="mb-4">
          <h2 className="font-display text-3xl tracking-tight text-ink-900 dark:text-ink-50">
            Resultados da consulta
          </h2>
          <p className="text-sm text-ink-500 dark:text-ink-400">
            Os indicadores abaixo são atualizados após uma consulta.
          </p>
        </div>

        <ResultadoGenero resultado={resultado} loading={loading} error={error} />
      </div>
    </div>
  );
}

export default Genero;
