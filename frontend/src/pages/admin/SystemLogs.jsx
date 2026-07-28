import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL, getToken, AdminStyles } from './utils';

const SystemLogs = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchLogs = async () => {
        try {
            const res = await axios.get(`${API_URL}/users/admin/logs/`, getToken());
            setLogs(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    if (loading) return <div>Loading Logs...</div>;

    const logColors = {
        LOGIN: '#3b82f6',
        APPROVAL: '#10b981',
        DELETE: '#ef4444',
        UPDATE: '#f59e0b',
        ERROR: '#dc2626'
    };

    return (
        <div style={AdminStyles.pageContainer}>
            <h1 style={AdminStyles.header}>System Activity Logs</h1>
            <div style={AdminStyles.card}>
                <table style={AdminStyles.table}>
                    <thead>
                        <tr>
                            <th style={AdminStyles.th}>Timestamp</th>
                            <th style={AdminStyles.th}>User</th>
                            <th style={AdminStyles.th}>Action</th>
                            <th style={AdminStyles.th}>Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        {logs.map(log => (
                            <tr key={log.id}>
                                <td style={AdminStyles.td}>{new Date(log.created_at).toLocaleString()}</td>
                                <td style={AdminStyles.td}><strong>{log.username || 'System'}</strong></td>
                                <td style={AdminStyles.td}>
                                    <span style={{
                                        padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem', color: 'white',
                                        backgroundColor: logColors[log.action] || '#64748b'
                                    }}>
                                        {log.action}
                                    </span>
                                </td>
                                <td style={AdminStyles.td}>{log.details}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {logs.length === 0 && <p style={{textAlign: 'center', padding: '20px', color: '#666'}}>No logs found.</p>}
            </div>
        </div>
    );
};

export default SystemLogs;
