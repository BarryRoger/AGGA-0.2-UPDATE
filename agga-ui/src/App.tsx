import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './context/ToastContext';
import { PrototypeSessionProvider } from './context/PrototypeSessionContext';
import { WorkspaceDataProvider } from './context/WorkspaceDataContext';
import { RequireAuth } from './components/layout/RequireAuth';
import { LandingPage } from './pages/public/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { VerifyEmailSentPage } from './pages/auth/VerifyEmailSentPage';
import { VerifyEmailSuccessPage } from './pages/auth/VerifyEmailSuccessPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { ProjectSelectionPage } from './pages/projects/ProjectSelectionPage';

/* Lazy-loaded role workspaces for leaner initial bundles */
const PMWorkspacePage = lazy(() =>
  import('./pages/pm/PMWorkspacePage').then((m) => ({ default: m.PMWorkspacePage }))
);
const MemberWorkspacePage = lazy(() =>
  import('./pages/member/MemberWorkspacePage').then((m) => ({
    default: m.MemberWorkspacePage,
  }))
);
const AdminWorkspacePage = lazy(() =>
  import('./pages/admin/AdminWorkspacePage').then((m) => ({
    default: m.AdminWorkspacePage,
  }))
);

const RouteLoadingFallback: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)]">
    <div className="h-9 w-9 rounded-full border-2 border-[var(--brand-primary)] border-t-transparent animate-spin" />
  </div>
);

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <ToastProvider>
          <PrototypeSessionProvider>
            <WorkspaceDataProvider>
              <BrowserRouter>
                <Suspense fallback={<RouteLoadingFallback />}>
                  <Routes>
                    {/* Public Landing Page */}
                    <Route path="/" element={<LandingPage />} />

                    {/* Unified Authentication & Optional Demo Flows */}
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/verify-email-sent" element={<VerifyEmailSentPage />} />
                    <Route path="/verify-email-success" element={<VerifyEmailSuccessPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="/reset-password" element={<ResetPasswordPage />} />

                    {/* Protected: Project Selection (Standard Users) */}
                    <Route
                      path="/projects"
                      element={
                        <RequireAuth allowedRole="user">
                          <ProjectSelectionPage />
                        </RequireAuth>
                      }
                    />

                    {/* Protected: Project Manager Workspace (7 Consolidated Sections) */}
                    <Route
                      path="/pm/:projectId"
                      element={
                        <RequireAuth allowedRole="user">
                          <PMWorkspacePage />
                        </RequireAuth>
                      }
                    />
                    <Route
                      path="/pm/:projectId/:section"
                      element={
                        <RequireAuth allowedRole="user">
                          <PMWorkspacePage />
                        </RequireAuth>
                      }
                    />

                    {/* Protected: Project Member Workspace (6 Permission-Gated Sections) */}
                    <Route
                      path="/member/:projectId"
                      element={
                        <RequireAuth allowedRole="user">
                          <MemberWorkspacePage />
                        </RequireAuth>
                      }
                    />
                    <Route
                      path="/member/:projectId/:section"
                      element={
                        <RequireAuth allowedRole="user">
                          <MemberWorkspacePage />
                        </RequireAuth>
                      }
                    />

                    {/* Protected: System Administrator Dashboard (5 Approved Platform Oversight Sections) */}
                    <Route
                      path="/admin"
                      element={
                        <RequireAuth allowedRole="system_admin">
                          <AdminWorkspacePage />
                        </RequireAuth>
                      }
                    />
                    <Route
                      path="/admin/:section"
                      element={
                        <RequireAuth allowedRole="system_admin">
                          <AdminWorkspacePage />
                        </RequireAuth>
                      }
                    />

                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </Suspense>
              </BrowserRouter>
            </WorkspaceDataProvider>
          </PrototypeSessionProvider>
        </ToastProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;
