import React from 'react';
import { Navigate } from 'react-router-dom';
import { usePrototypeSession } from '../../context/PrototypeSessionContext';
import type { PlatformRole } from '../../types/agga';

interface RequireAuthProps {
  allowedRole?: PlatformRole;
  children: React.ReactNode;
}

/* Route guard preventing unauthenticated access to protected pages and enforcing role boundaries */
export const RequireAuth: React.FC<RequireAuthProps> = ({ allowedRole, children }) => {
  const { authReady, isAuthenticated, currentUser } = usePrototypeSession();

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)]">
        <div className="h-9 w-9 rounded-full border-2 border-[var(--brand-primary)] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && currentUser.platformRole !== allowedRole) {
    return (
      <Navigate
        to={currentUser.platformRole === 'system_admin' ? '/admin' : '/projects'}
        replace
      />
    );
  }

  return <>{children}</>;
};
