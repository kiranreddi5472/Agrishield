import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL, getToken, AdminStyles } from './utils';

const CustomerManagement = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchCustomers = async () => {
        try {
            const res = await axios.get(`${API_URL}/users/admin/users/?role=CUSTOMER`, getToken());
            setCustomers(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

    const toggleStatus = async (id, isActive) => {
        try {
            const action = isActive ? 'suspend' : 'activate';
            await axios.post(`${API_URL}/users/admin/users/${id}/${action}/`, {}, getToken());
            fetchCustomers();
        } catch (err) {
            alert('Failed to update status');
        }
    };

    const deleteCustomer = async (id) => {
        if (!window.confirm("Are you sure you want to delete this customer?")) return;
        try {
            await axios.delete(`${API_URL}/users/admin/users/${id}/`, getToken());
            fetchCustomers();
        } catch (err) {
            alert('Failed to delete customer');
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div style={AdminStyles.pageContainer}>
            <h1 style={AdminStyles.header}>Customer Management</h1>
            <div style={AdminStyles.card}>
                <table style={AdminStyles.table}>
                    <thead>
                        <tr>
                            <th style={AdminStyles.th}>ID</th>
                            <th style={AdminStyles.th}>Username</th>
                            <th style={AdminStyles.th}>Email</th>
                            <th style={AdminStyles.th}>Status</th>
                            <th style={AdminStyles.th}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {customers.map(customer => (
                            <tr key={customer.id}>
                                <td style={AdminStyles.td}>{customer.id}</td>
                                <td style={AdminStyles.td}><strong>{customer.username}</strong></td>
                                <td style={AdminStyles.td}>{customer.email}</td>
                                <td style={AdminStyles.td}>
                                    <span style={{padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem', background: customer.is_active ? '#dcfce7' : '#fee2e2', color: customer.is_active ? '#166534' : '#991b1b'}}>
                                        {customer.is_active ? 'Active' : 'Suspended'}
                                    </span>
                                </td>
                                <td style={AdminStyles.td}>
                                    <button onClick={() => toggleStatus(customer.id, customer.is_active)} style={{...(customer.is_active ? AdminStyles.btnWarning : AdminStyles.btnSuccess), marginRight: '5px'}}>
                                        {customer.is_active ? 'Suspend' : 'Activate'}
                                    </button>
                                    <button onClick={() => deleteCustomer(customer.id)} style={AdminStyles.btnDanger}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default CustomerManagement;
