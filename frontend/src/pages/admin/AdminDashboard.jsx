import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:8000/api';

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(amount);
};

const DashboardStyles = {
    container: { padding: '2rem', minHeight: '100vh', backgroundColor: '#f4f7f6', fontFamily: "'Inter', sans-serif" },
    header: { color: '#2E7D32', marginBottom: '2rem', fontWeight: 'bold' },
    card: { backgroundColor: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '1.5rem' },
    statGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' },
    statCard: { backgroundColor: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', textAlign: 'center' },
    statValue: { fontSize: '2rem', fontWeight: 'bold', color: '#2E7D32', margin: '0.5rem 0' },
    btnPrimary: { backgroundColor: '#2E7D32', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
    btnDanger: { backgroundColor: '#d32f2f', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', marginLeft: '0.5rem' }
};

const AdminDashboard = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem('access_token');
    
    const [stores, setStores] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!token) return navigate('/login');
        fetchData();
    }, [token, navigate]);

    const fetchData = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const [storesRes, ordersRes] = await Promise.all([
                axios.get(`${API_URL}/marketplace/stores/`, config),
                axios.get(`${API_URL}/marketplace/orders/`, config)
            ]);
            setStores(storesRes.data);
            setOrders(ordersRes.data);
            setLoading(false);
        } catch (error) {
            if (error.response?.status === 401) navigate('/login');
            setLoading(false);
        }
    };

    const handleUpdateStoreStatus = async (storeId, isApproved) => {
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            await axios.patch(`${API_URL}/marketplace/stores/${storeId}/`, { is_approved: isApproved }, config);
            fetchData();
        } catch (error) {
            alert('Failed to update store status');
        }
    };

    if (loading) return <div style={DashboardStyles.container}>Loading Admin Panel...</div>;

    const totalRevenue = orders.filter(o => o.status === 'DELIVERED').reduce((sum, o) => sum + parseFloat(o.total_amount), 0);
    const platformFee = totalRevenue * 0.05; // 5% commission for example
    
    const pendingStores = stores.filter(s => !s.is_approved);
    const activeStores = stores.filter(s => s.is_approved);

    return (
        <div style={DashboardStyles.container}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <h1 style={DashboardStyles.header}>Admin Control Panel</h1>
                <button onClick={() => { localStorage.clear(); navigate('/'); }} style={DashboardStyles.btnDanger}>Logout</button>
            </div>
            
            <div style={DashboardStyles.statGrid}>
                <div style={DashboardStyles.statCard}>
                    <h3>Total Stores</h3>
                    <p style={DashboardStyles.statValue}>{stores.length}</p>
                </div>
                <div style={DashboardStyles.statCard}>
                    <h3>Active Orders</h3>
                    <p style={DashboardStyles.statValue}>{orders.filter(o => o.status !== 'DELIVERED').length}</p>
                </div>
                <div style={DashboardStyles.statCard}>
                    <h3>Platform Revenue (5%)</h3>
                    <p style={DashboardStyles.statValue}>{formatCurrency(platformFee)}</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <div style={DashboardStyles.card}>
                    <h2>Pending Store Approvals</h2>
                    {pendingStores.length === 0 ? <p>No pending stores.</p> : (
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            {pendingStores.map(store => (
                                <li key={store.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', borderBottom: '1px solid #eee', alignItems: 'center' }}>
                                    <div>
                                        <strong>{store.name}</strong>
                                        <p style={{fontSize: '0.8rem', color: '#666', margin: '4px 0'}}>{store.address}</p>
                                    </div>
                                    <div>
                                        <button onClick={() => handleUpdateStoreStatus(store.id, true)} style={DashboardStyles.btnPrimary}>Approve</button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div style={DashboardStyles.card}>
                    <h2>Manage Active Stores</h2>
                    {activeStores.length === 0 ? <p>No active stores.</p> : (
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            {activeStores.map(store => (
                                <li key={store.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', borderBottom: '1px solid #eee', alignItems: 'center' }}>
                                    <div>
                                        <strong>{store.name}</strong>
                                        <p style={{fontSize: '0.8rem', color: '#666', margin: '4px 0'}}>{store.product_count} Products</p>
                                    </div>
                                    <div>
                                        <button onClick={() => handleUpdateStoreStatus(store.id, false)} style={DashboardStyles.btnDanger}>Suspend</button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
