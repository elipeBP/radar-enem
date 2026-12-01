function PageHeader({ numero, rotulo = 'Filtro', titulo, destaque, descricao, children }) {
  return (
    <header className="animate-fade-up flex flex-col gap-5 border-b border-stone-900/10 pb-8 md:flex-row md:items-end md:justify-between dark:border-white/10">
      <div className="max-w-2xl">
        {numero && (
          <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">
            <span className="text-brand-600 dark:text-brand-400">{numero}</span>
            <span className="mx-2 text-stone-300 dark:text-stone-600">/</span>
            {rotulo}
          </p>
        )}

        <h1 className="mt-3 font-display text-5xl leading-[0.95] tracking-tight text-stone-900 md:text-6xl dark:text-stone-50">
          {titulo}
          {destaque && (
            <>
              {' '}
              <em className="text-brand-600 dark:text-brand-400">{destaque}</em>
            </>
          )}
        </h1>

        {descricao && (
          <p className="mt-4 text-[15px] leading-relaxed text-stone-600 dark:text-stone-400">
            {descricao}
          </p>
        )}
      </div>

      {children && <div className="shrink-0">{children}</div>}
    </header>
  );
}

export default PageHeader;
