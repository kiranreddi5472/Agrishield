import React from 'react';
import axios from 'axios';
import { FaBox, FaMapMarkerAlt, FaCalendarAlt } from 'react-icons/fa';

const API_URL = 'http://localhost:8000/api';

const OrderManagement = ({ orders, fetchDashboardData }) => {

    const handleUpdateStatus = async (orderId, newStatus) => {
        try {
            const token = localStorage.getItem('access_token');
            const config = { headers: { Authorization: `Bearer ${token}` } };
            await axios.patch(`${API_URL}/marketplace/orders/${orderId}/`, { status: newStatus }, config);
            fetchDashboardData();
        } catch (error) {
            alert('Failed to update status.');
        }
    };

    return (
        <div className="glass-card" style={{ padding: 0, overflowX: 'auto' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 className="card-title" style={{ margin: 0 }}><FaBox style={{color: 'var(--primary)'}}/> Order Management</h2>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    {orders.length} Total Orders
                </div>
            </div>
            <div className="modern-table-container">
                <table className="modern-table">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Date & Time</th>
                            <th>Customer / Delivery Info</th>
                            <th>Amount</th>
                            <th>Status</th>
                            <th>Update Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.length === 0 ? (
                            <tr>
                                <td colSpan="6" style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-muted)' }}>
                                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
                                    <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-main)' }}>No orders yet</h3>
                                    <p>When customers buy your products, orders will appear here.</p>
                                </td>
                            </tr>
                        ) : (
                            orders.map(o => (
                                <tr key={o.id}>
                                    <td>
                                        <strong style={{ color: 'var(--primary)', fontSize: '1.1rem' }}>#{o.id}</strong>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                            <FaCalendarAlt /> {new Date(o.created_at).toLocaleDateString()}
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                                            {o.delivery_name || `Customer ID: ${o.customer}`}
                                        </div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem' }}>
                                            <FaMapMarkerAlt /> {o.delivery_address || 'No address provided'}
                                        </div>
                                    </td>
                                    <td>
                                        <strong style={{ fontSize: '1.1rem' }}>₹{o.total_amount}</strong>
                                    </td>
                                    <td>
                                        <span className={`status-badge status-${o.status}`}>
                                            {o.status}
                                        </span>
                                    </td>
                                    <td>
                                        <select 
                                            value={o.status} 
                                            onChange={(e) => handleUpdateStatus(o.id, e.target.value)}
                                            className="form-input"
                                            style={{ padding: '0.5rem', width: '140px', fontSize: '0.85rem', cursor: 'pointer' }}
                                        >
                                            <option value="PENDING">Pending</option>
                                            <option value="ACCEPTED">Accepted</option>
                                            <option value="PACKED">Packed</option>
                                            <option value="SHIPPED">Shipped</option>
                                            <option value="DELIVERED">Delivered</option>
                                            <option value="CANCELLED">Cancelled</option>
                                        </select>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default OrderManagement;
