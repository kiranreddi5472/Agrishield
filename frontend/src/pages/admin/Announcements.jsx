import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL, getToken, AdminStyles } from './utils';

const Announcements = () => {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ title: '', content: '', announcement_type: 'INFO' });

    const fetchAnnouncements = async () => {
        try {
            const res = await axios.get(`${API_URL}/marketplace/admin/announcements/`, getToken());
            setAnnouncements(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/marketplace/admin/announcements/`, formData, getToken());
            setShowForm(false);
            setFormData({ title: '', content: '', announcement_type: 'INFO' });
            fetchAnnouncements();
        } catch (err) {
            alert('Failed to post announcement');
        }
    };

    const deleteAnnouncement = async (id) => {
        if (!window.confirm("Delete this announcement?")) return;
        try {
            await axios.delete(`${API_URL}/marketplace/admin/announcements/${id}/`, getToken());
            fetchAnnouncements();
        } catch (err) {
            alert('Failed to delete');
        }
    };

    if (loading) return <div>Loading...</div>;

    const priorityColors = {
        INFO: '#3b82f6',
        WARNING: '#f59e0b',
        CRITICAL: '#ef4444',
        SUCCESS: '#10b981'
    };

    return (
        <div style={AdminStyles.pageContainer}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem'}}>
                <h1 style={{...AdminStyles.header, marginBottom: 0}}>Platform Announcements</h1>
                <button onClick={() => setShowForm(!showForm)} style={AdminStyles.btnPrimary}>
                    {showForm ? 'Cancel' : 'New Announcement'}
                </button>
            </div>

            {showForm && (
                <div style={{...AdminStyles.card, marginBottom: '20px'}}>
                    <h3>Create Announcement</h3>
                    <form onSubmit={handleSubmit} style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
                        <input 
                            type="text" placeholder="Title" required 
                            value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                            style={{padding: '10px', borderRadius: '8px', border: '1px solid #ccc'}}
                        />
                        <textarea 
                            placeholder="Content" required rows="4"
                            value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})}
                            style={{padding: '10px', borderRadius: '8px', border: '1px solid #ccc'}}
                        ></textarea>
                        <select 
                            value={formData.announcement_type} onChange={e => setFormData({...formData, announcement_type: e.target.value})}
                            style={{padding: '10px', borderRadius: '8px', border: '1px solid #ccc'}}
                        >
                            <option value="NEWS">News</option>
                            <option value="MAINTENANCE">Maintenance</option>
                            <option value="UPDATE">Feature Update</option>
                            <option value="ALERT">Emergency Alert</option>
                        </select>
                        <button type="submit" style={{...AdminStyles.btnSuccess, alignSelf: 'flex-start'}}>Post Announcement</button>
                    </form>
                </div>
            )}

            <div style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
                {announcements.map(a => (
                    <div key={a.id} style={{...AdminStyles.card, borderLeft: `5px solid ${priorityColors[a.announcement_type] || priorityColors.NEWS}`}}>
                        <div style={{display: 'flex', justifyContent: 'space-between'}}>
                            <div>
                                <h3 style={{margin: '0 0 10px 0', color: priorityColors[a.announcement_type] || priorityColors.NEWS}}>{a.title}</h3>
                                <p style={{margin: 0, color: '#333'}}>{a.content}</p>
                                <small style={{color: '#888', display: 'block', marginTop: '10px'}}>
                                    Posted: {new Date(a.created_at).toLocaleString()} | Type: {a.announcement_type}
                                </small>
                            </div>
                            <button onClick={() => deleteAnnouncement(a.id)} style={{...AdminStyles.btnDanger, alignSelf: 'flex-start'}}>Delete</button>
                        </div>
                    </div>
                ))}
                {announcements.length === 0 && <p>No announcements.</p>}
            </div>
        </div>
    );
};

export default Announcements;
