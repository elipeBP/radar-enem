export const GEO_URL = '/data/estados.geojson';

export const UFS_BRASIL = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF',
  'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
  'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS',
  'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

export function obterUF(geografia) {
  const propriedades = geografia.properties ?? {};

  const sigla =
    propriedades.sigla ??
    propriedades.SIGLA ??
    propriedades.uf ??
    propriedades.UF ??
    String(propriedades['hc-key'] ?? '').replace(/^br-/i, '');

  return String(sigla).toUpperCase();
}

export function obterNome(geografia) {
  const propriedades = geografia.properties ?? {};

  return (
    propriedades.nome ??
    propriedades.NOME ??
    propriedades.name ??
    obterUF(geografia)
  );
}

function corrigirOrientacaoParaD3(geometria) {
  if (!geometria) {
    return geometria;
  }

  if (geometria.type === 'Polygon') {
    return {
      ...geometria,
      coordinates: geometria.coordinates.map((anel) => [...anel].reverse()),
    };
  }

  if (geometria.type === 'MultiPolygon') {
    return {
      ...geometria,
      coordinates: geometria.coordinates.map((poligono) =>
        poligono.map((anel) => [...anel].reverse()),
      ),
    };
  }

  return geometria;
}

// O GeoJSON vem com a orientação de anéis inversa à que o d3 espera --
// sem isso, cada estado é desenhado como "o mundo inteiro menos o estado".
export function corrigirGeoJSONParaD3(dados) {
  return {
    ...dados,
    features: dados.features.map((feature) => ({
      ...feature,
      geometry: corrigirOrientacaoParaD3(feature.geometry),
    })),
  };
}

export async function carregarGeoJSONBrasil() {
  const resposta = await fetch(GEO_URL);

  if (!resposta.ok) {
    throw new Error(`Falha ao carregar GeoJSON: HTTP ${resposta.status}`);
  }

  const dados = await resposta.json();

  if (
    dados.type !== 'FeatureCollection' ||
    !Array.isArray(dados.features) ||
    dados.features.length === 0
  ) {
    throw new Error('O arquivo não contém uma coleção válida de estados.');
  }

  return corrigirGeoJSONParaD3(dados);
}
