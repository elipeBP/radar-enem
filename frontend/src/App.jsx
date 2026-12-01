import { BrowserRouter, Routes, Route } from 'react-router-dom';

import { AuthProvider } from './auth/AuthContext';
import RequireAuth from './auth/RequireAuth';
import AppLayout from './layouts/AppLayout';
import Entrar from './pages/Entrar/Entrar';
import Onboarding from './pages/Onboarding/Onboarding';
import Home from './pages/Home/Home';
import Perfil from './pages/Perfil/Perfil';
import Genero from './pages/Genero/Genero';
import NotaUF from './pages/NotaUF/NotaUF';
import Areas from './pages/Areas/Areas';
import Escola from './pages/Escola/Escola';
import Idade from './pages/Idade/Idade';
import NotFound from './pages/NotFound/NotFound';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/entrar" element={<Entrar />} />

          <Route element={<RequireAuth />}>
            <Route path="/bem-vindo" element={<Onboarding />} />
          </Route>

          <Route element={<RequireAuth exigirOnboarding />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/perfil" element={<Perfil />} />
              <Route path="/genero" element={<Genero />} />
              <Route path="/nota-uf" element={<NotaUF />} />
              <Route path="/areas" element={<Areas />} />
              <Route path="/escola" element={<Escola />} />
              <Route path="/idade" element={<Idade />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
