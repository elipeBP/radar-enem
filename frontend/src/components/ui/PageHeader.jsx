function PageHeader({ numero, rotulo = 'Filtro', titulo, destaque, descricao, children }) {
  return (
    <header className="animate-fade-up flex flex-col gap-5 border-b border-ink-900/10 pb-8 md:flex-row md:items-end md:justify-between dark:border-white/10">
      <div className="max-w-2xl">
        {numero && (
          <p className="eyebrow text-brand-600 dark:text-brand-400">
            {rotulo} {numero}
          </p>
        )}

        <h1 className="mt-3 font-display text-[44px] leading-[1.02] text-ink-900 md:text-[56px] dark:text-paper">
          {titulo}
          {destaque && (
            <>
              {' '}
              <em className="text-brand-600 dark:text-brand-500">{destaque}</em>
            </>
          )}
        </h1>

        {descricao && (
          <p className="mt-4 text-[16px] leading-relaxed text-ink-600 dark:text-ink-300">
            {descricao}
          </p>
        )}
      </div>

      {children && <div className="shrink-0">{children}</div>}
    </header>
  );
}

export default PageHeader;
