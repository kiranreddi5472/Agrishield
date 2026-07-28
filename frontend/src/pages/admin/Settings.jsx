import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL, getToken, AdminStyles } from './utils';

const Settings = () => {
    const [settings, setSettings] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchSettings = async () => {
        try {
            const res = await axios.get(`${API_URL}/marketplace/admin/settings/`, getToken());
            setSettings(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSettings();
    }, []);

    const updateSetting = async (id, value) => {
        try {
            await axios.patch(`${API_URL}/marketplace/admin/settings/${id}/`, { value }, getToken());
            fetchSettings();
        } catch (err) {
            alert('Failed to update setting');
        }
    };

    if (loading) return <div>Loading Settings...</div>;

    return (
        <div style={AdminStyles.pageContainer}>
            <h1 style={AdminStyles.header}>Platform Settings</h1>
            
            <div style={AdminStyles.card}>
                <h3>Global Configuration</h3>
                <p style={{color: '#666'}}>Manage platform-wide settings such as commission rates and API keys.</p>
                
                <table style={{...AdminStyles.table, marginTop: '20px'}}>
                    <thead>
                        <tr>
                            <th style={AdminStyles.th}>Setting Name</th>
                            <th style={AdminStyles.th}>Value</th>
                            <th style={AdminStyles.th}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {settings.map(setting => (
                            <tr key={setting.id}>
                                <td style={AdminStyles.td}><strong>{setting.key.replace(/_/g, ' ').toUpperCase()}</strong></td>
                                <td style={AdminStyles.td}>
                                    <input 
                                        type="text" 
                                        defaultValue={setting.value}
                                        id={`setting-${setting.id}`}
                                        style={{padding: '8px', borderRadius: '4px', border: '1px solid #ccc', width: '200px'}}
                                    />
                                </td>
                                <td style={AdminStyles.td}>
                                    <button 
                                        onClick={() => updateSetting(setting.id, document.getElementById(`setting-${setting.id}`).value)} 
                                        style={AdminStyles.btnPrimary}
                                    >
                                        Save
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {settings.length === 0 && <p style={{marginTop: '20px'}}>No settings configured in the database.</p>}
            </div>

            <div style={{...AdminStyles.card, marginTop: '20px'}}>
                <h3>Security Settings</h3>
                <p style={{color: '#666'}}>Update your admin password and security preferences.</p>
                <div style={{display: 'flex', gap: '10px', marginTop: '15px'}}>
                    <button style={AdminStyles.btnWarning}>Change Password</button>
                    <button style={AdminStyles.btnDanger}>Enable 2FA</button>
                </div>
            </div>
        </div>
    );
};

export default Settings;
