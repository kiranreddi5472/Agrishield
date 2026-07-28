import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL, getToken, AdminStyles } from './utils';

const OrderManagement = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchOrders = async () => {
        try {
            const res = await axios.get(`${API_URL}/marketplace/orders/`, getToken());
            setOrders(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const updateStatus = async (id, status) => {
        try {
            await axios.patch(`${API_URL}/marketplace/orders/${id}/`, { status }, getToken());
            fetchOrders();
        } catch (err) {
            alert('Failed to update status');
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div style={AdminStyles.pageContainer}>
            <h1 style={AdminStyles.header}>Order Management</h1>
            <div style={AdminStyles.card}>
                <table style={AdminStyles.table}>
                    <thead>
                        <tr>
                            <th style={AdminStyles.th}>Order ID</th>
                            <th style={AdminStyles.th}>Customer ID</th>
                            <th style={AdminStyles.th}>Amount</th>
                            <th style={AdminStyles.th}>Status</th>
                            <th style={AdminStyles.th}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(order => (
                            <tr key={order.id}>
                                <td style={AdminStyles.td}>#{order.id}</td>
                                <td style={AdminStyles.td}>{order.customer}</td>
                                <td style={AdminStyles.td}>₹{order.total_amount}</td>
                                <td style={AdminStyles.td}><strong>{order.status}</strong></td>
                                <td style={AdminStyles.td}>
                                    <select 
                                        value={order.status}
                                        onChange={(e) => updateStatus(order.id, e.target.value)}
                                        style={{padding: '5px', borderRadius: '4px', border: '1px solid #ccc'}}
                                    >
                                        <option value="PENDING">Pending</option>
                                        <option value="ACCEPTED">Accepted</option>
                                        <option value="PACKED">Packed</option>
                                        <option value="SHIPPED">Shipped</option>
                                        <option value="DELIVERED">Delivered</option>
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default OrderManagement;
