import { useCallback, useEffect, useMemo, useState } from 'react';

import { AuthContext } from './contexto';

// Contas e perfis ficam no localStorage do navegador, não no backend: o
// Render free tem disco efêmero (apaga tudo ao dormir/reiniciar), então
// qualquer conta salva no servidor sumiria em minutos. Efeito colateral
// coerente com o projeto: dados de perfil nunca saem do dispositivo.
// NÃO é autenticação de servidor -- é um sistema de perfis locais.
const CHAVE_USUARIOS = 'radar-enem-usuarios';
const CHAVE_SESSAO = 'radar-enem-sessao';

function lerJSON(chave, padrao) {
  try {
    const valor = localStorage.getItem(chave);
    return valor ? JSON.parse(valor) : padrao;
  } catch {
    return padrao;
  }
}

function gravarJSON(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}

function gerarSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashSenha(senha, salt) {
  const dados = new TextEncoder().encode(`${salt}:${senha}`);

  // crypto.subtle só existe em contexto seguro (https ou localhost).
  if (crypto?.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', dados);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }

  let h = 5381;
  for (const byte of dados) {
    h = ((h << 5) + h + byte) >>> 0;
  }
  return `fallback-${h.toString(16)}`;
}

function normalizarEmail(email) {
  return email.trim().toLowerCase();
}

function semSegredos(usuario) {
  if (!usuario) return null;
  const { salt: _salt, senhaHash: _senhaHash, ...publico } = usuario;
  return publico;
}

export function AuthProvider({ children }) {
  const [usuarios, setUsuarios] = useState(() => lerJSON(CHAVE_USUARIOS, {}));
  const [emailSessao, setEmailSessao] = useState(() => lerJSON(CHAVE_SESSAO, null));

  useEffect(() => {
    gravarJSON(CHAVE_USUARIOS, usuarios);
  }, [usuarios]);

  useEffect(() => {
    gravarJSON(CHAVE_SESSAO, emailSessao);
  }, [emailSessao]);

  const usuario = useMemo(
    () => semSegredos(emailSessao ? usuarios[emailSessao] : null),
    [usuarios, emailSessao],
  );

  const cadastrar = useCallback(async ({ nome, email, senha, perfil = {}, onboardingCompleto = false }) => {
    const chave = normalizarEmail(email);

    if (usuarios[chave]) {
      throw new Error('Já existe uma conta com este e-mail neste dispositivo.');
    }

    const salt = gerarSalt();
    const novo = {
      id: crypto.randomUUID?.() ?? gerarSalt(),
      nome: nome.trim(),
      email: chave,
      salt,
      senhaHash: await hashSenha(senha, salt),
      criadoEm: new Date().toISOString(),
      onboardingCompleto,
      perfil: {
        foto: null,
        uf: '',
        anoEnem: 2025,
        escola: '',
        curso: '',
        notas: { cn: '', ch: '', lc: '', mt: '', redacao: '' },
        ...perfil,
      },
    };

    setUsuarios((atual) => ({ ...atual, [chave]: novo }));
    setEmailSessao(chave);
  }, [usuarios]);

  const entrar = useCallback(async (email, senha) => {
    const chave = normalizarEmail(email);
    const registro = usuarios[chave];

    if (!registro || (await hashSenha(senha, registro.salt)) !== registro.senhaHash) {
      throw new Error('E-mail ou senha incorretos.');
    }

    setEmailSessao(chave);
  }, [usuarios]);

  const sair = useCallback(() => setEmailSessao(null), []);

  const atualizarUsuario = useCallback((alteracoes) => {
    if (!emailSessao) return;

    setUsuarios((atual) => {
      const registro = atual[emailSessao];
      if (!registro) return atual;

      return {
        ...atual,
        [emailSessao]: {
          ...registro,
          ...alteracoes,
          perfil: { ...registro.perfil, ...(alteracoes.perfil ?? {}) },
        },
      };
    });
  }, [emailSessao]);

  const excluirConta = useCallback(() => {
    if (!emailSessao) return;

    setUsuarios((atual) => {
      const { [emailSessao]: _removido, ...resto } = atual;
      return resto;
    });
    setEmailSessao(null);
  }, [emailSessao]);

  const valor = useMemo(
    () => ({ usuario, cadastrar, entrar, sair, atualizarUsuario, excluirConta }),
    [usuario, cadastrar, entrar, sair, atualizarUsuario, excluirConta],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
