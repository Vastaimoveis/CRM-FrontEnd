import './styles/App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Login from '@/modules/login/pages/login'
import DashboardLayout from '@/layout/DashboardLayout'
import { PrivateRoute } from './PrivateRoute'
import FunilPage from '@/modules/funil/pages/FunilPage'
import LeadsPage from '@/modules/Leads/pages/LeadsPage'
import OportunidadesPage from '@/modules/Oportunitys/pages/OportunidadesPage'
import AppProviders from '../providers/AppProviders'
import { RoleGuard } from '@/services/RoleGuard'
import CorretoresPage from '@/modules/Corretores/pages/CorretoresPage'
import { PermissionName } from '@/services/permission/permissionTypes'
import FollowUps from '@/modules/Follow-up/pages/followUpPage'
import HomePage from '@/modules/Home/HomePage'
import ScriptPage from '@/modules/Scripts/ScriptPage'
import AtivarContaPage from '@/modules/AtivarConta/pages/AtivarContaPage'
import DocumentsPage from '@/modules/Documents/page/DocumentsPage'

function App() {

  return (
    <BrowserRouter>
      <AppProviders>
        <Routes>
          <Route path='/' element={<Login />} />
          <Route path='/login' element={<Login />} />
          <Route path="*" element={<Login />} />

          <Route
            path="/ativar-conta"
            element={<AtivarContaPage />}
          />
          <Route path='/home'
            element={
              <PrivateRoute>
                <DashboardLayout>
                  <RoleGuard permission={PermissionName.LEAD_VIEW}>
                    <HomePage />
                  </RoleGuard>
                </DashboardLayout>
              </PrivateRoute>
            }

          />

          <Route
            path="/funil"
            element={
              <PrivateRoute>
                <DashboardLayout>
                  <RoleGuard permission={PermissionName.LEAD_CREATE}>
                    <FunilPage />
                  </RoleGuard>
                </DashboardLayout>
              </PrivateRoute>
            }
          />

          <Route
            path="/leads"
            element={
              <PrivateRoute>
                <DashboardLayout>
                  <RoleGuard permission={PermissionName.LEAD_CREATE}>
                    <LeadsPage />
                  </RoleGuard>
                </DashboardLayout>
              </PrivateRoute>
            }
          />

          <Route
            path="/follow"
            element={
              <PrivateRoute>
                <DashboardLayout>
                  <RoleGuard permission={PermissionName.FOLLOWUP_VIEW}>
                    <FollowUps />
                  </RoleGuard>
                </DashboardLayout>
              </PrivateRoute>
            } />

          <Route
            path="/oportunidades"
            element={
              <PrivateRoute>
                <DashboardLayout>
                  <OportunidadesPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />

          {/*<Route
            path="/requisicoes"
            element={
              <PrivateRoute>
                <DashboardLayout>
                  <RequisitosPage />
                </DashboardLayout>
              </PrivateRoute>
              }
              />
          */}
          <Route
            path="/corretores"
            element={
              <PrivateRoute>
                <DashboardLayout>
                  <RoleGuard permission={PermissionName.USER_VIEW}>
                    <CorretoresPage />
                  </RoleGuard>
                </DashboardLayout>
              </PrivateRoute>
            }
          />

          <Route
            path="/scripts"
            element={
              <PrivateRoute>
                <DashboardLayout>
                  <RoleGuard permission={PermissionName.SCRIPT_VIEW}>
                    <ScriptPage />
                  </RoleGuard>
                </DashboardLayout>
              </PrivateRoute>
            }
          />

          <Route
            path="/Documentos"
            element={
              <PrivateRoute>
                <DashboardLayout>
                  <RoleGuard permission={PermissionName.DOCUMENT_VIEW}>
                    <DocumentsPage />
                  </RoleGuard>
                </DashboardLayout>
              </PrivateRoute>
            }
          />


        </Routes>
      </AppProviders>
    </BrowserRouter>

  )
}

export default App
