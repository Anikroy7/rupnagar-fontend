import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import { useAuth } from '@/context/AuthContext';
import { useMyProfile } from '@/hooks/useRooplipi';
import type { UserRole } from '@/services/userService';

interface ProtectedRouteProps {
  children: React.ReactNode;
  /** Restrict to these roles. Others are sent to their own home. */
  roles?: UserRole[];
  /** Artists with an unfinished profile are sent to /artist/setup. */
  requireArtistSetup?: boolean;
}

const Spinner = ({ label }: { label: string }) => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="text-center">
      <div className="w-14 h-14 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
      <p className="text-muted-foreground font-medium">{label}</p>
    </div>
  </div>
);

const homeFor = (role?: UserRole) =>
  role === 'admin' ? '/admin' : role === 'artist' ? '/artist-dashboard' : '/artists';

function ArtistSetupGate({ children }: { children: React.ReactNode }) {
  const { data, isLoading } = useMyProfile();
  if (isLoading) return <Spinner label="Loading your profile..." />;
  if (data && !data.isSetupComplete) return <Navigate to="/artist/setup" replace />;
  return <>{children}</>;
}

export function ProtectedRoute({ children, roles, requireArtistSetup }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) return <Spinner label="Verifying authentication..." />;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  if (roles && user?.role && !roles.includes(user.role)) {
    return <Navigate to={homeFor(user.role)} replace />;
  }

  if (requireArtistSetup && user?.role === 'artist') {
    return <ArtistSetupGate>{children}</ArtistSetupGate>;
  }

  return <>{children}</>;
}
