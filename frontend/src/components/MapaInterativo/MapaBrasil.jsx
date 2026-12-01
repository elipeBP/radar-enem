
import { useEffect, useState } from 'react';
import {
  ComposableMap,
  Geographies,
  Geography,
} from 'react-simple-maps/core';

import { useTheme } from '../../hooks/useTheme';
import { IconPin } from '../icons/Icons';
import { UFS_BRASIL, carregarGeoJSONBrasil, obterNome, obterUF } from '../../utils/geo';

function MapaBrasil({ estados, setEstados }) {
  const [dadosMapa, setDadosMapa] = useState(null);
  const [carregandoMapa, setCarregandoMapa] = useState(true);
  const [erroMapa, setErroMapa] = useState('');
  const [estadoEmFoco, setEstadoEmFoco] = useState(null);
  const { escuro } = useTheme();

  useEffect(() => {
    async function carregarMapa() {
      setCarregandoMapa(true);
      setErroMapa('');

      try {
        setDadosMapa(await carregarGeoJSONBrasil());
      } catch (error) {
        console.error('[MapaBrasil] Erro ao carregar mapa:', error);
        setErroMapa('Não foi possível processar o mapa do Brasil. Consulte o Console para verificar o erro.');
      } finally {
        setCarregandoMapa(false);
      }
    }

    carregarMapa();
  }, []);

  function alternarEstado(uf) {
    if (!UFS_BRASIL.includes(uf)) {
      return;
    }

    setEstados((selecionados) =>
      selecionados.includes(uf)
        ? selecionados.filter((estado) => estado !== uf)
        : [...selecionados, uf],
    );
  }

  function selecionarTodos() {
    setEstados([...UFS_BRASIL]);
  }

  function limparSelecao() {
    setEstados([]);
  }

  // Cores do mapa: inline porque react-simple-maps só aceita prop `fill`/
  // `stroke`, não classe CSS -- precisam reagir ao dark mode manualmente.
  const corSelecionado = escuro ? '#e57a51' : '#bf4520'; // brand-400 / brand-600
  const corDisponivel = escuro ? '#44403c' : '#d6d3d1'; // stone-700 / stone-300
  const corTraco = escuro ? '#1c1917' : '#ffffff'; // stone-900 / branco do cartão

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-400">
            <IconPin className="size-5" />
          </span>

          <div>
            <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-50">
              Clique no mapa para selecionar os estados desejados
            </h3>
            <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
              Selecione uma ou mais UFs. Clique novamente em um estado para
              removê-lo da seleção.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 text-sm text-stone-600 dark:text-stone-400">
          <span className="inline-flex items-center gap-2">
            <i className="size-2.5 rounded-full bg-brand-600" />
            Estados selecionados
          </span>
          <span className="inline-flex items-center gap-2">
            <i className="size-2.5 rounded-full bg-stone-300 dark:bg-stone-600" />
            Estados disponíveis
          </span>
        </div>

        <div className="flex items-center justify-between rounded-lg bg-stone-50 px-3 py-2 text-sm dark:bg-stone-800/60">
          <span className="text-stone-500 dark:text-stone-400">Estados selecionados</span>
          <strong className="text-stone-900 dark:text-stone-50">
            {estados.length} de {UFS_BRASIL.length}
          </strong>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={selecionarTodos}
            disabled={estados.length === UFS_BRASIL.length}
            className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-700
              transition-colors hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-50
              dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
          >
            Selecionar todos
          </button>

          <button
            type="button"
            onClick={limparSelecao}
            disabled={estados.length === 0}
            className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-700
              transition-colors hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-50
              dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
          >
            Limpar seleção
          </button>
        </div>
      </div>

      <div className="min-w-0">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-semibold text-stone-900 dark:text-stone-50">
            {estadoEmFoco
              ? `${estadoEmFoco.nome} (${estadoEmFoco.uf})`
              : 'Brasil · Unidades da Federação'}
          </span>

          <span className="text-xs text-stone-500 dark:text-stone-400">
            {estadoEmFoco
              ? estados.includes(estadoEmFoco.uf)
                ? 'Selecionado'
                : 'Clique para selecionar'
              : 'Mapa interativo'}
          </span>
        </div>

        {carregandoMapa && (
          <div role="status" className="grid h-72 place-items-center text-sm text-stone-500 dark:text-stone-400">
            Carregando mapa do Brasil…
          </div>
        )}

        {erroMapa && (
          <div role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
            {erroMapa}
          </div>
        )}

        {!carregandoMapa && !erroMapa && dadosMapa && (
          <ComposableMap
            width={800}
            height={600}
            projection="geoMercator"
            projectionConfig={{ scale: 675, center: [-54, -15] }}
            style={{ width: '100%', height: 'auto', maxWidth: '900px', display: 'block', margin: '0 auto' }}
            aria-label="Mapa interativo do Brasil. Selecione estados clicando nas regiões."
          >
            <Geographies geography={dadosMapa}>
              {({ geographies }) =>
                geographies.map((geografia) => {
                  const uf = obterUF(geografia);
                  const nome = obterNome(geografia);
                  const selecionado = estados.includes(uf);

                  if (!UFS_BRASIL.includes(uf)) {
                    return null;
                  }

                  return (
                    <Geography
                      key={geografia.rsmKey}
                      geography={geografia}
                      className="cursor-pointer outline-none transition-[fill] duration-150 motion-reduce:transition-none
                        focus-visible:stroke-brand-500 focus-visible:stroke-2"
                      style={{ vectorEffect: 'non-scaling-stroke' }}
                      role="button"
                      tabIndex={0}
                      aria-label={`${nome} (${uf})`}
                      aria-pressed={selecionado}
                      fill={selecionado ? corSelecionado : corDisponivel}
                      stroke={corTraco}
                      strokeWidth={1.4}
                      onClick={() => alternarEstado(uf)}
                      onMouseEnter={() => setEstadoEmFoco({ uf, nome })}
                      onMouseLeave={() => setEstadoEmFoco(null)}
                      onFocus={() => setEstadoEmFoco({ uf, nome })}
                      onBlur={() => setEstadoEmFoco(null)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          alternarEstado(uf);
                        }
                      }}
                    />
                  );
                })
              }
            </Geographies>
          </ComposableMap>
        )}
      </div>
    </section>
  );
}

export default MapaBrasil;
