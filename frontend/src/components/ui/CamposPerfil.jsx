import { AREAS_PERFIL, UFS, classeCampo } from '../../auth/perfil';

function Rotulo({ htmlFor, children, dica }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block">
      <span className="text-sm font-medium text-stone-700 dark:text-stone-300">{children}</span>
      {dica && <span className="ml-1.5 text-xs text-stone-400">{dica}</span>}
    </label>
  );
}

function Segmentado({ nome, opcoes, valor, onChange }) {
  return (
    <div role="radiogroup" aria-label={nome} className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-stone-900/5 p-1 dark:bg-white/5">
      {opcoes.map(([v, rotulo]) => {
        const ativo = String(valor) === String(v);
        return (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={ativo}
            onClick={() => onChange(v)}
            className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
              ativo
                ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-800 dark:text-stone-50'
                : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200'
            }`}
          >
            {rotulo}
          </button>
        );
      })}
    </div>
  );
}

export function SobreVoceCampos({ perfil, onChange }) {
  const atualizar = (campo) => (valor) => onChange({ ...perfil, [campo]: valor });

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <div>
        <Rotulo htmlFor="perfil-uf">UF onde você fez a prova</Rotulo>
        <select
          id="perfil-uf"
          value={perfil.uf}
          onChange={(e) => atualizar('uf')(e.target.value)}
          className={classeCampo}
        >
          <option value="">Selecione</option>
          {UFS.map((uf) => (
            <option key={uf} value={uf}>{uf}</option>
          ))}
        </select>
      </div>

      <div>
        <Rotulo>Edição do ENEM</Rotulo>
        <Segmentado
          nome="Edição do ENEM"
          valor={perfil.anoEnem}
          onChange={(v) => atualizar('anoEnem')(Number(v))}
          opcoes={[[2024, '2024'], [2025, '2025']]}
        />
      </div>

      <div>
        <Rotulo>Escola onde concluiu</Rotulo>
        <Segmentado
          nome="Escola onde concluiu"
          valor={perfil.escola}
          onChange={atualizar('escola')}
          opcoes={[['publica', 'Pública'], ['privada', 'Privada']]}
        />
      </div>

      <div>
        <Rotulo htmlFor="perfil-curso" dica="opcional">Curso que você quer</Rotulo>
        <input
          id="perfil-curso"
          value={perfil.curso}
          onChange={(e) => atualizar('curso')(e.target.value)}
          placeholder="Ex.: Medicina, Engenharia…"
          className={classeCampo}
        />
      </div>
    </div>
  );
}

export function NotasCampos({ notas, onChange }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {AREAS_PERFIL.map(({ chave, nome }) => (
        <div key={chave} className={chave === 'redacao' ? 'sm:col-span-2' : ''}>
          <Rotulo htmlFor={`nota-${chave}`}>{nome}</Rotulo>
          <input
            id={`nota-${chave}`}
            type="number"
            inputMode="decimal"
            min="0"
            max="1000"
            step="0.1"
            value={notas[chave]}
            onChange={(e) => onChange({ ...notas, [chave]: e.target.value })}
            placeholder="0 a 1000"
            className={`${classeCampo} font-mono tabular`}
          />
        </div>
      ))}
    </div>
  );
}

