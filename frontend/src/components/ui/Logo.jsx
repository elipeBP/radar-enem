import { IconRadar } from '../icons/Icons';

function Logo({ mostrarNome = true, claro = false, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-brand-600 text-paper shadow-[inset_0_-2px_0_rgba(0,0,0,0.18)]">
        <IconRadar className="size-[22px]" />
      </span>
      {mostrarNome && (
        <span
          className={`font-display text-[26px] leading-none tracking-tight ${
            claro ? 'text-stone-50' : 'text-stone-900 dark:text-stone-50'
          }`}
        >
          Radar <em className="text-brand-500">ENEM</em>
        </span>
      )}
    </span>
  );
}

export default Logo;
