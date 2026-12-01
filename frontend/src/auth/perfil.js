export const UFS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

export const AREAS_PERFIL = [
  { chave: 'cn', nome: 'Ciências da Natureza', curto: 'Natureza' },
  { chave: 'ch', nome: 'Ciências Humanas', curto: 'Humanas' },
  { chave: 'lc', nome: 'Linguagens', curto: 'Linguagens' },
  { chave: 'mt', nome: 'Matemática', curto: 'Matemática' },
  { chave: 'redacao', nome: 'Redação', curto: 'Redação' },
];

// Os filtros usam o perfil só como VALOR INICIAL dos formulários -- o
// usuário continua podendo mudar tudo, e nenhum cálculo depende disso.
export function ufInicial(usuario, padrao = 'SC') {
  const uf = usuario?.perfil?.uf;
  return UFS.includes(uf) ? uf : padrao;
}

export function notaInicial(usuario, area) {
  const valor = usuario?.perfil?.notas?.[area];
  return valor === '' || valor == null ? '' : String(valor);
}

export function anoInicial(usuario) {
  const ano = Number(usuario?.perfil?.anoEnem);
  return ano === 2024 || ano === 2025 ? String(ano) : '2025';
}

export function temTodasAsNotas(usuario) {
  const notas = usuario?.perfil?.notas ?? {};
  return AREAS_PERFIL.every(({ chave }) => notas[chave] !== '' && notas[chave] != null);
}

export const classeCampo =
  'w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-[15px] text-stone-900 ' +
  'placeholder:text-stone-400 transition-colors focus:border-stone-900 focus:outline-none ' +
  'focus:ring-4 focus:ring-stone-900/5 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-50 ' +
  'dark:focus:border-stone-300 dark:focus:ring-white/5';

export function notasValidas(notas) {
  return Object.values(notas).every((v) => {
    if (v === '' || v == null) return true;
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 && n <= 1000;
  });
}

export function primeiroNome(usuario) {
  return (usuario?.nome ?? '').trim().split(/\s+/)[0] ?? '';
}

export function saudacao(data = new Date()) {
  const hora = data.getHours();
  if (hora < 5) return 'Boa madrugada';
  if (hora < 12) return 'Bom dia';
  if (hora < 18) return 'Boa tarde';
  return 'Boa noite';
}

// Reduz a foto para 320x320 (corte central) em JPEG -- cabe com folga no
// localStorage (~30-60 KB) em vez de guardar a imagem original de MBs.
export function processarFoto(arquivo, tamanho = 320) {
  return new Promise((resolve, reject) => {
    if (!arquivo?.type?.startsWith('image/')) {
      reject(new Error('Escolha um arquivo de imagem (JPG, PNG ou WEBP).'));
      return;
    }

    if (arquivo.size > 15 * 1024 * 1024) {
      reject(new Error('Imagem muito grande. Use uma foto de até 15 MB.'));
      return;
    }

    const url = URL.createObjectURL(arquivo);
    const img = new Image();

    img.onload = () => {
      const lado = Math.min(img.width, img.height);
      const sx = (img.width - lado) / 2;
      const sy = (img.height - lado) / 2;

      const canvas = document.createElement('canvas');
      canvas.width = tamanho;
      canvas.height = tamanho;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, sx, sy, lado, lado, 0, 0, tamanho, tamanho);

      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.86));
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Não foi possível ler esta imagem.'));
    };

    img.src = url;
  });
}
