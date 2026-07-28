import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL, getToken, AdminStyles } from './utils';

const StoreManagement = () => {
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchStores = async () => {
        try {
            const res = await axios.get(`${API_URL}/marketplace/stores/`, getToken());
            setStores(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStores();
    }, []);

    const updateStatus = async (id, isApproved) => {
        try {
            await axios.patch(`${API_URL}/marketplace/stores/${id}/`, { is_approved: isApproved }, getToken());
            fetchStores();
        } catch (err) {
            alert('Failed to update status');
        }
    };

    const deleteStore = async (id) => {
        if (!window.confirm("Are you sure you want to delete this store?")) return;
        try {
            await axios.delete(`${API_URL}/marketplace/stores/${id}/`, getToken());
            fetchStores();
        } catch (err) {
            alert('Failed to delete store');
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div style={AdminStyles.pageContainer}>
            <h1 style={AdminStyles.header}>Store Management</h1>
            <div style={AdminStyles.card}>
                <table style={AdminStyles.table}>
                    <thead>
                        <tr>
                            <th style={AdminStyles.th}>Store Name</th>
                            <th style={AdminStyles.th}>Owner ID</th>
                            <th style={AdminStyles.th}>Rating</th>
                            <th style={AdminStyles.th}>Products</th>
                            <th style={AdminStyles.th}>Status</th>
                            <th style={AdminStyles.th}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {stores.map(store => (
                            <tr key={store.id}>
                                <td style={AdminStyles.td}><strong>{store.name}</strong><br/><small>{store.address}</small></td>
                                <td style={AdminStyles.td}>{store.farmer}</td>
                                <td style={AdminStyles.td}>{store.store_rating ? store.store_rating.toFixed(1) : 'N/A'}</td>
                                <td style={AdminStyles.td}>{store.product_count}</td>
                                <td style={AdminStyles.td}>
                                    <span style={{padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem', background: store.is_approved ? '#dcfce7' : '#fef3c7', color: store.is_approved ? '#166534' : '#92400e'}}>
                                        {store.is_approved ? 'Approved' : 'Pending'}
                                    </span>
                                </td>
                                <td style={AdminStyles.td}>
                                    {!store.is_approved ? (
                                        <>
                                            <button onClick={() => updateStatus(store.id, true)} style={{...AdminStyles.btnSuccess, marginRight: '5px'}}>Approve</button>
                                            <button onClick={() => deleteStore(store.id)} style={{...AdminStyles.btnDanger, marginRight: '5px'}}>Reject</button>
                                        </>
                                    ) : (
                                        <button onClick={() => updateStatus(store.id, false)} style={{...AdminStyles.btnWarning, marginRight: '5px'}}>Suspend</button>
                                    )}
                                    <button onClick={() => deleteStore(store.id)} style={AdminStyles.btnDanger}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default StoreManagement;
