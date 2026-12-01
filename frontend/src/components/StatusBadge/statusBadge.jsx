const statusConfig = {
  checking: { label: 'Conectando à API', dot: 'bg-amber-500 animate-pulse' },
  online: { label: 'API online', dot: 'bg-emerald-500' },
  offline: { label: 'API indisponível', dot: 'bg-red-500' },
};

function StatusBadge({ status = 'checking' }) {
  const config = statusConfig[status] ?? statusConfig.checking;

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-stone-900/10 bg-white/60 px-3 py-1.5 backdrop-blur dark:border-white/10 dark:bg-white/5">
      <span className="relative flex size-2">
        {status === 'online' && <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/60" />}
        <span className={`relative size-2 rounded-full ${config.dot}`} aria-hidden="true" />
      </span>
      <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-stone-600 dark:text-stone-300">
        {config.label}
      </span>
    </div>
  );
}

export default StatusBadge;
