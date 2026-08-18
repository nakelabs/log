import React from 'react';
import { Navigate } from 'react-router-dom';
import { tokenStorage } from '../../services/api';

const PublicRoute = ({ children }) => {
  const token = tokenStorage.get();

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default PublicRoute;
