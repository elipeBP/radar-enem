function MarcaRadar({ className = 'size-9' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#12153a" />
      <g fill="none" stroke="#f3efe6" strokeOpacity="0.28" strokeWidth="1.2">
        <circle cx="20" cy="20" r="13" />
        <circle cx="20" cy="20" r="7.5" />
      </g>
      <path d="M20 20 L20 7 A13 13 0 0 1 29.2 10.8 Z" fill="#ff6b3d" fillOpacity="0.45" />
      <line x1="20" y1="20" x2="29.2" y2="10.8" stroke="#ff6b3d" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="25.5" cy="13.8" r="2.4" fill="#ff6b3d" />
      <circle cx="14" cy="24.5" r="1.6" fill="#4cc9f5" />
      <circle cx="20" cy="20" r="1.6" fill="#f3efe6" />
    </svg>
  );
}

function Logo({ mostrarNome = true, claro = false, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <MarcaRadar className="size-9 shrink-0 rounded-[11px] ring-1 ring-white/10" />
      {mostrarNome && (
        <span
          className={`font-display text-[21px] leading-none ${
            claro ? 'text-paper' : 'text-ink-900 dark:text-paper'
          }`}
        >
          Radar ENEM
        </span>
      )}
    </span>
  );
}

export default Logo;
