import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';

import Sidebar from '../components/Sidebar/sidebar';
import Avatar from '../components/ui/Avatar';
import Logo from '../components/ui/Logo';
import { IconMenu } from '../components/icons/Icons';
import { useAuth } from '../auth/useAuth';

function AppLayout() {
  const { usuario } = useAuth();
  const [sidebarExpandida, setSidebarExpandida] = useState(true);
  const [menuMobileAberto, setMenuMobileAberto] = useState(false);

  return (
    <div className="flex min-h-screen">
      <Sidebar
        expandida={sidebarExpandida}
        onToggleExpandida={() => setSidebarExpandida((atual) => !atual)}
        aberta={menuMobileAberto}
        onFecharMobile={() => setMenuMobileAberto(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-stone-900/10 bg-paper/85 px-4 py-3 backdrop-blur md:hidden dark:border-white/10 dark:bg-paper-dark/85">
          <button
            type="button"
            onClick={() => setMenuMobileAberto(true)}
            aria-label="Abrir menu"
            aria-controls="app-sidebar"
            className="rounded-full p-2 text-stone-700 hover:bg-stone-900/5 dark:text-stone-300 dark:hover:bg-white/5"
          >
            <IconMenu className="size-6" />
          </button>
          <Logo />
          {usuario && (
            <Link to="/perfil" className="ml-auto" aria-label="Meu perfil">
              <Avatar nome={usuario.nome} foto={usuario.perfil?.foto} tamanho="sm" />
            </Link>
          )}
        </header>

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
