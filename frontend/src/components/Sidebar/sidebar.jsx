import { NavLink, useNavigate } from 'react-router-dom';

import { useAuth } from '../../auth/useAuth';
import { useTheme } from '../../hooks/useTheme';
import Avatar from '../ui/Avatar';
import Logo from '../ui/Logo';
import {
  IconBuilding,
  IconChartBar,
  IconChevronLeft,
  IconHome,
  IconIdCard,
  IconLogout,
  IconMoon,
  IconPin,
  IconSun,
  IconUsers,
  IconX,
} from '../icons/Icons';

const FILTROS = [
  { to: '/nota-uf', label: 'Nota × UF', icon: IconPin, n: '01' },
  { to: '/areas', label: 'Nota × Área', icon: IconChartBar, n: '02' },
  { to: '/genero', label: 'Trilha de Gênero', icon: IconUsers, n: '03' },
  { to: '/escola', label: 'Tipo de Escola', icon: IconBuilding, n: '04' },
  { to: '/idade', label: 'Faixa Etária', icon: IconIdCard, n: '05' },
];

function ItemMenu({ to, label, icon: Icon, n, end, aberto, onClick }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      title={!aberto ? label : undefined}
      aria-label={label}
      className={({ isActive }) =>
        `group relative flex items-center gap-3 rounded-full px-3 py-2.5 text-[14px] transition-all duration-200 ${
          isActive
            ? 'bg-paper font-medium text-stone-900 shadow-[0_1px_0_rgba(255,255,255,0.6)_inset]'
            : 'text-stone-400 hover:bg-white/[0.06] hover:text-stone-100'
        } ${aberto ? '' : 'justify-center'}`
      }
    >
      {({ isActive }) => (
        <>
          <Icon className={`size-[18px] shrink-0 ${isActive ? 'text-brand-600' : ''}`} />
          {aberto && <span className="flex-1 truncate">{label}</span>}
          {aberto && n && (
            <span className={`font-mono text-[10px] ${isActive ? 'text-stone-400' : 'text-stone-600 group-hover:text-stone-500'}`}>
              {n}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}

function Sidebar({ expandida, onToggleExpandida, aberta, onFecharMobile }) {
  const { escuro, alternarTema } = useTheme();
  const { usuario, sair } = useAuth();
  const navigate = useNavigate();
  const aberto = expandida || aberta;

  function handleSair() {
    sair();
    navigate('/entrar', { replace: true });
  }

  return (
    <>
      {aberta && (
        <button
          type="button"
          aria-label="Fechar menu"
          onClick={onFecharMobile}
          className="fixed inset-0 z-30 bg-stone-950/50 backdrop-blur-[2px] md:hidden"
        />
      )}

      <aside
        id="app-sidebar"
        className={`fixed inset-y-0 left-0 z-40 p-3 transition-transform duration-300 ease-out
          ${aberta ? 'translate-x-0' : '-translate-x-full'}
          md:sticky md:top-0 md:h-screen md:translate-x-0 md:transition-[width] md:duration-300
          ${expandida ? 'w-[284px]' : 'w-[284px] md:w-[92px]'}`}
      >
        <div className="flex h-full flex-col rounded-[28px] bg-paper-dark px-3 py-4 text-stone-300 shadow-[0_20px_50px_-20px_rgba(15,14,12,0.55)] ring-1 ring-white/[0.06]">
          <div className={`flex items-center px-1.5 pb-5 ${aberto ? 'justify-between' : 'justify-center'}`}>
            <NavLink to="/" onClick={onFecharMobile} aria-label="Início">
              <Logo mostrarNome={aberto} claro />
            </NavLink>

            <button
              type="button"
              onClick={onFecharMobile}
              aria-label="Fechar menu"
              className="rounded-full p-1.5 text-stone-500 hover:bg-white/5 hover:text-white md:hidden"
            >
              <IconX className="size-5" />
            </button>
          </div>

          <nav id="app-sidebar-navigation" aria-label="Navegação principal" className="flex-1 overflow-y-auto">
            <ItemMenu to="/" end label="Início" icon={IconHome} aberto={aberto} onClick={onFecharMobile} />

            {aberto ? (
              <p className="mb-2 mt-6 px-3 font-mono text-[10px] uppercase tracking-[0.2em] text-stone-600">
                Filtros de análise
              </p>
            ) : (
              <span className="mx-auto my-4 block h-px w-6 bg-white/10" />
            )}

            <div className="space-y-0.5">
              {FILTROS.map((item) => (
                <ItemMenu key={item.to} {...item} aberto={aberto} onClick={onFecharMobile} />
              ))}
            </div>
          </nav>

          <div className="mt-4 space-y-2">
            <div className={`flex gap-1 ${aberto ? '' : 'flex-col items-center'}`}>
              <button
                type="button"
                onClick={alternarTema}
                title={escuro ? 'Tema claro' : 'Tema escuro'}
                aria-label={escuro ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
                className={`flex items-center gap-2 rounded-full px-3 py-2 text-[13px] text-stone-400 transition-colors hover:bg-white/[0.06] hover:text-stone-100 ${aberto ? 'flex-1' : ''}`}
              >
                {escuro ? <IconSun className="size-[18px]" /> : <IconMoon className="size-[18px]" />}
                {aberto && <span>{escuro ? 'Tema claro' : 'Tema escuro'}</span>}
              </button>

              <button
                type="button"
                onClick={onToggleExpandida}
                aria-label={expandida ? 'Recolher barra lateral' : 'Expandir barra lateral'}
                aria-expanded={expandida}
                aria-controls="app-sidebar-navigation"
                title={expandida ? 'Recolher menu' : 'Expandir menu'}
                className="hidden rounded-full p-2 text-stone-500 transition-colors hover:bg-white/[0.06] hover:text-stone-100 md:block"
              >
                <IconChevronLeft className={`size-[18px] transition-transform duration-300 ${expandida ? '' : 'rotate-180'}`} />
              </button>
            </div>

            {usuario && (
              <div className={`flex items-center gap-2 rounded-[20px] bg-white/[0.04] p-2 ring-1 ring-white/[0.05] ${aberto ? '' : 'flex-col'}`}>
                <NavLink
                  to="/perfil"
                  onClick={onFecharMobile}
                  title="Meu perfil"
                  className="flex min-w-0 flex-1 items-center gap-2.5 rounded-2xl p-1 transition-colors hover:bg-white/[0.05]"
                >
                  <Avatar nome={usuario.nome} foto={usuario.perfil?.foto} tamanho="sm" anel={false} />
                  {aberto && (
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-medium text-stone-100">{usuario.nome}</span>
                      <span className="block truncate font-mono text-[10px] uppercase tracking-wider text-stone-500">
                        {usuario.perfil?.uf || '—'} · ENEM {usuario.perfil?.anoEnem}
                      </span>
                    </span>
                  )}
                </NavLink>

                <button
                  type="button"
                  onClick={handleSair}
                  title="Sair"
                  aria-label="Sair da conta"
                  className="rounded-full p-2 text-stone-500 transition-colors hover:bg-white/[0.06] hover:text-brand-400"
                >
                  <IconLogout className="size-[18px]" />
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
