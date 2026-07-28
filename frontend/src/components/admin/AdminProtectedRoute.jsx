import React from 'react';
import { Navigate } from 'react-router-dom';

const AdminProtectedRoute = ({ children }) => {
    const token = localStorage.getItem('access_token');
    const role = localStorage.getItem('role');

    if (!token || role !== 'ADMIN') {
        return <Navigate to="/login" replace />;
    }

    return children;
};

export default AdminProtectedRoute;
