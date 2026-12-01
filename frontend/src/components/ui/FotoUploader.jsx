import { useRef, useState } from 'react';

import Avatar from './Avatar';
import { IconCamera, IconTrash } from '../icons/Icons';
import { processarFoto } from '../../auth/perfil';

function FotoUploader({ nome, foto, onChange }) {
  const inputRef = useRef(null);
  const [arrastando, setArrastando] = useState(false);
  const [erro, setErro] = useState('');
  const [processando, setProcessando] = useState(false);

  async function receberArquivo(arquivo) {
    if (!arquivo) return;
    setErro('');
    setProcessando(true);
    try {
      onChange(await processarFoto(arquivo));
    } catch (error) {
      setErro(error.message);
    } finally {
      setProcessando(false);
    }
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setArrastando(true);
        }}
        onDragLeave={() => setArrastando(false)}
        onDrop={(e) => {
          e.preventDefault();
          setArrastando(false);
          receberArquivo(e.dataTransfer.files?.[0]);
        }}
        className={`flex flex-col items-center gap-5 rounded-2xl border-2 border-dashed px-6 py-8 transition-colors sm:flex-row ${
          arrastando
            ? 'border-brand-500 bg-brand-50/60 dark:bg-brand-950/30'
            : 'border-stone-300 dark:border-stone-700'
        }`}
      >
        <div className="relative">
          <Avatar nome={nome} foto={foto} tamanho="xl" />
          {processando && (
            <span className="absolute inset-0 flex items-center justify-center rounded-full bg-stone-900/50">
              <span className="size-6 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            </span>
          )}
        </div>

        <div className="text-center sm:text-left">
          <p className="text-sm font-medium text-stone-900 dark:text-stone-100">
            Arraste uma foto aqui
          </p>
          <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
            JPG, PNG ou WEBP. Recortamos no centro, em formato quadrado.
          </p>

          <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-medium text-paper hover:bg-stone-800 dark:bg-stone-50 dark:text-stone-900 dark:hover:bg-white"
            >
              <IconCamera className="size-4" />
              {foto ? 'Trocar foto' : 'Escolher foto'}
            </button>

            {foto && (
              <button
                type="button"
                onClick={() => onChange(null)}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-stone-500 hover:bg-stone-900/5 hover:text-stone-800 dark:hover:bg-white/5 dark:hover:text-stone-200"
              >
                <IconTrash className="size-4" />
                Remover
              </button>
            )}
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            receberArquivo(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </div>

      {erro && (
        <p role="alert" className="mt-2 text-sm text-brand-700 dark:text-brand-300">
          {erro}
        </p>
      )}
    </div>
  );
}

export default FotoUploader;
