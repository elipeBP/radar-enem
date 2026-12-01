import { useEffect, useState } from 'react';
import { ComposableMap, Geographies, Geography } from 'react-simple-maps/core';

import { UFS_BRASIL, carregarGeoJSONBrasil, obterUF } from '../../utils/geo';

function sortear(quantidade) {
  const copia = [...UFS_BRASIL];
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return new Set(copia.slice(0, quantidade));
}

/**
 * Mapa decorativo da tela de entrada: estados "acendem" em sequência,
 * como pontos de dado chegando. Puramente visual (aria-hidden).
 */
function MapaPulsante({ className = '' }) {
  const [geo, setGeo] = useState(null);
  const [acesas, setAcesas] = useState(() => sortear(4));

  useEffect(() => {
    let ativo = true;
    carregarGeoJSONBrasil()
      .then((dados) => ativo && setGeo(dados))
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    const id = setInterval(() => setAcesas(sortear(4)), 1400);
    return () => clearInterval(id);
  }, []);

  if (!geo) return null;

  return (
    <div aria-hidden="true" className={className}>
      <ComposableMap
        width={800}
        height={760}
        projection="geoMercator"
        projectionConfig={{ scale: 900, center: [-53, -15] }}
        style={{ width: '100%', height: '100%' }}
      >
        <Geographies geography={geo}>
          {({ geographies }) =>
            geographies.map((geografia) => {
              const uf = obterUF(geografia);
              const acesa = acesas.has(uf);
              return (
                <Geography
                  key={geografia.rsmKey}
                  geography={geografia}
                  fill={acesa ? '#d9592c' : '#292524'}
                  stroke="#0f0e0c"
                  strokeWidth={1.2}
                  style={{
                    default: { outline: 'none', transition: 'fill 1.1s ease' },
                    hover: { outline: 'none' },
                    pressed: { outline: 'none' },
                  }}
                />
              );
            })
          }
        </Geographies>
      </ComposableMap>
    </div>
  );
}

export default MapaPulsante;
