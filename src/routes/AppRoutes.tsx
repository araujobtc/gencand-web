import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { CadastroPage } from '../pages/CadastroPage'
import { ConfirmarEmailPage } from '../pages/ConfirmarEmailPage'
import { LoginPage } from '../pages/LoginPage'
import { RecuperarSenhaPage } from '../pages/RecuperarSenhaPage'
import { RedefinirSenhaPage } from '../pages/RedefinirSenhaPage'
import { PrivateAreaPage } from '../pages/PrivateAreaPage'
import { CandidaturasPage } from '../pages/CandidaturasPage'
import { PlataformasPage } from '../pages/PlataformasPage'
import { CurriculosPage } from '../pages/CurriculosPage'
import { ConfiguracoesPage } from '../pages/ConfiguracoesPage'
import { ProtectedRoute } from './ProtectedRoute'
import { PublicOnlyRoute } from './PublicOnlyRoute'

function HomeRedirect() {
  const { isAuthenticated, isLoading } = useAuth()
  if (isLoading) return <main className="route-loading" role="status">Carregando...</main>
  return <Navigate to={isAuthenticated ? '/app' : '/login'} replace />
}
export function AppRoutes() {
  return <Routes>
    <Route path="/" element={<HomeRedirect />} />
    <Route element={<PublicOnlyRoute />}>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/cadastro" element={<CadastroPage />} />
    </Route>
    <Route path="/recuperar-senha" element={<RecuperarSenhaPage />} />
    <Route path="/redefinir-senha" element={<RedefinirSenhaPage />} />
    <Route path="/confirmar-email" element={<ConfirmarEmailPage />} />
    <Route element={<ProtectedRoute />}>
      <Route path="/app" element={<PrivateAreaPage />} />
      <Route path="/candidaturas" element={<CandidaturasPage />} />
      <Route path="/plataformas" element={<PlataformasPage />} />
      <Route path="/curriculos" element={<CurriculosPage />} />
      <Route path="/configuracoes" element={<ConfiguracoesPage />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
}