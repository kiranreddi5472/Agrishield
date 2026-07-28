import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL, getToken, AdminStyles } from './utils';

const FarmerManagement = () => {
    const [farmers, setFarmers] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchFarmers = async () => {
        try {
            const res = await axios.get(`${API_URL}/users/admin/users/?role=FARMER`, getToken());
            setFarmers(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFarmers();
    }, []);

    const toggleStatus = async (id, isActive) => {
        try {
            const action = isActive ? 'suspend' : 'activate';
            await axios.post(`${API_URL}/users/admin/users/${id}/${action}/`, {}, getToken());
            fetchFarmers();
        } catch (err) {
            alert('Failed to update status');
        }
    };

    const deleteFarmer = async (id) => {
        if (!window.confirm("Are you sure you want to delete this farmer?")) return;
        try {
            await axios.delete(`${API_URL}/users/admin/users/${id}/`, getToken());
            fetchFarmers();
        } catch (err) {
            alert('Failed to delete farmer');
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div style={AdminStyles.pageContainer}>
            <h1 style={AdminStyles.header}>Farmer Management</h1>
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
                        {farmers.map(farmer => (
                            <tr key={farmer.id}>
                                <td style={AdminStyles.td}>{farmer.id}</td>
                                <td style={AdminStyles.td}><strong>{farmer.username}</strong></td>
                                <td style={AdminStyles.td}>{farmer.email}</td>
                                <td style={AdminStyles.td}>
                                    <span style={{padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem', background: farmer.is_active ? '#dcfce7' : '#fee2e2', color: farmer.is_active ? '#166534' : '#991b1b'}}>
                                        {farmer.is_active ? 'Active' : 'Suspended'}
                                    </span>
                                </td>
                                <td style={AdminStyles.td}>
                                    <button onClick={() => toggleStatus(farmer.id, farmer.is_active)} style={{...(farmer.is_active ? AdminStyles.btnWarning : AdminStyles.btnSuccess), marginRight: '5px'}}>
                                        {farmer.is_active ? 'Suspend' : 'Activate'}
                                    </button>
                                    <button onClick={() => deleteFarmer(farmer.id)} style={AdminStyles.btnDanger}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default FarmerManagement;
