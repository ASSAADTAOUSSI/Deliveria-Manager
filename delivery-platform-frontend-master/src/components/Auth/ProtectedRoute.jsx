import React from 'react';
import { Navigate } from 'react-router-dom';
import authService from '../../services/authService';

function ProtectedRoute({ children, requiredRole, allowedRoles }) {
  const isAuthenticated = authService.isAuthenticated();
  const currentUser = authService.getCurrentUser();

  console.log('🔐 ProtectedRoute Check:', {
    isAuthenticated,
    currentUser,
    requiredRole,
    allowedRoles
  });

  if (!isAuthenticated) {
    console.log('❌ Non authentifié - Redirection vers /login');
    return <Navigate to="/login" replace />;
  }

  // Si un rôle spécifique est requis
  if (requiredRole && !authService.hasRole(requiredRole)) {
    console.log('❌ Rôle insuffisant - Redirection vers dashboard par défaut');
    return <Navigate to={authService.getDefaultRoute()} replace />;
  }

  // Si plusieurs rôles sont autorisés
  if (allowedRoles && !authService.hasAnyRole(allowedRoles)) {
    console.log('❌ Aucun rôle autorisé - Redirection vers dashboard par défaut');
    return <Navigate to={authService.getDefaultRoute()} replace />;
  }

  console.log('✅ Accès autorisé');
  return children;
}

export default ProtectedRoute;