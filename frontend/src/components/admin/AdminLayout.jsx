import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import AdminProtectedRoute from './AdminProtectedRoute';

const AdminLayout = () => {
    return (
        <AdminProtectedRoute>
            <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F4F7F6', fontFamily: "'Inter', sans-serif" }}>
                <Sidebar />
                <div style={{ flex: 1, marginLeft: '250px', display: 'flex', flexDirection: 'column' }}>
                    <Header />
                    <div style={{ flex: 1, padding: '1rem' }}>
                        <Outlet />
                    </div>
                    <footer style={{ textAlign: 'center', padding: '1rem', color: '#64748b', fontSize: '0.875rem', borderTop: '1px solid #e2e8f0', marginTop: 'auto' }}>
                        AGRISHIELD v3.0 | AI Powered Farm-To-Customer Marketplace | Made using React, Django REST, MySQL, Scikit-Learn
                    </footer>
                </div>
            </div>
        </AdminProtectedRoute>
    );
};

export default AdminLayout;
