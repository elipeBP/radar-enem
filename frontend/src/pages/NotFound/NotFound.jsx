import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <main className="grid min-h-[80vh] place-items-center px-6 py-16">
      <div className="max-w-md text-center">
        <p className="font-mono text-sm tracking-[0.3em] text-brand-600 dark:text-brand-400">404</p>

        <h1 className="mt-4 font-display text-6xl leading-none tracking-tight text-stone-900 dark:text-stone-50">
          Fora do <em className="text-brand-600 dark:text-brand-400">mapa</em>.
        </h1>

        <p className="mt-4 text-stone-600 dark:text-stone-400">
          A página que você tentou acessar não existe ou foi movida.
        </p>

        <Link
          to="/"
          className="mt-8 inline-flex items-center rounded-xl bg-stone-900 px-5 py-3 text-sm font-medium text-paper transition-colors hover:bg-stone-800 dark:bg-stone-50 dark:text-stone-900"
        >
          Voltar ao início
        </Link>
      </div>
    </main>
  );
}

export default NotFound;
