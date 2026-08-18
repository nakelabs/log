import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { tokenStorage } from '../../services/api';

const ProtectedRoute = ({ children }) => {
  const token = tokenStorage.get();
  const location = useLocation();

  if (!token) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
