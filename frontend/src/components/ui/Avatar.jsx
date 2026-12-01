const TAMANHOS = {
  xs: 'size-7 text-[11px]',
  sm: 'size-9 text-xs',
  md: 'size-11 text-sm',
  lg: 'size-16 text-lg',
  xl: 'size-28 text-3xl',
};

const FUNDOS = [
  'bg-brand-200 text-brand-900',
  'bg-amber-200 text-amber-900',
  'bg-emerald-200 text-emerald-900',
  'bg-sky-200 text-sky-900',
  'bg-rose-200 text-rose-900',
  'bg-stone-300 text-stone-800',
];

function iniciais(nome = '') {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '?';
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return `${primeira}${ultima}`.toUpperCase();
}

function corPorNome(nome = '') {
  let soma = 0;
  for (const ch of nome) soma = (soma + ch.charCodeAt(0)) % 997;
  return FUNDOS[soma % FUNDOS.length];
}

function Avatar({ nome, foto, tamanho = 'md', anel = true, className = '' }) {
  const contorno = anel ? 'ring-2 ring-white/70 dark:ring-stone-900/70' : '';
  const base = `${TAMANHOS[tamanho]} shrink-0 rounded-full ${contorno} ${className}`;

  if (foto) {
    return <img src={foto} alt={`Foto de ${nome}`} className={`${base} object-cover`} />;
  }

  return (
    <span
      aria-label={`Avatar de ${nome}`}
      className={`${base} ${corPorNome(nome)} inline-flex items-center justify-center font-semibold`}
    >
      {iniciais(nome)}
    </span>
  );
}

export default Avatar;
