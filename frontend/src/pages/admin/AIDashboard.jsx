import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL, getToken, AdminStyles } from './utils';
import { Bar } from 'react-chartjs-2';

const AIDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get(`${API_URL}/ml/admin/stats/`, getToken());
                setStats(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div>Loading...</div>;
    if (!stats) return <div>Failed to load AI stats</div>;

    const chartData = {
        labels: ['Crop', 'Yield', 'Price', 'Disease', 'Fertilizer'],
        datasets: [
            {
                label: 'Requests this week',
                data: [450, 210, 180, 310, 150], // Mock breakdown since API gives total
                backgroundColor: 'rgba(46, 125, 50, 0.6)'
            }
        ]
    };

    return (
        <div style={AdminStyles.pageContainer}>
            <h1 style={AdminStyles.header}>AI Monitoring Dashboard</h1>
            
            <div style={AdminStyles.statGrid}>
                <div style={AdminStyles.statCard}><h3>Today's Requests</h3><p style={AdminStyles.statValue}>{stats.today_requests}</p></div>
                <div style={AdminStyles.statCard}><h3>Weekly Requests</h3><p style={AdminStyles.statValue}>{stats.weekly_requests}</p></div>
                <div style={AdminStyles.statCard}><h3>Avg Response Time</h3><p style={AdminStyles.statValue}>{stats.avg_response_time}</p></div>
                <div style={AdminStyles.statCard}><h3>Success Rate</h3><p style={AdminStyles.statValue}>{stats.success_rate}</p></div>
            </div>

            <div style={{display: 'flex', gap: '20px'}}>
                <div style={{...AdminStyles.card, flex: 2}}>
                    <h3>Usage by Model</h3>
                    <Bar data={chartData} />
                </div>
                <div style={{...AdminStyles.card, flex: 1}}>
                    <h3>Key AI Insights</h3>
                    <ul style={{listStyle: 'none', padding: 0}}>
                        <li style={{padding: '15px 0', borderBottom: '1px solid #eee'}}>
                            <p style={{margin: 0, color: '#666'}}>Most Recommended Crop</p>
                            <h3 style={{margin: '5px 0', color: '#2E7D32'}}>{stats.most_recommended_crop}</h3>
                        </li>
                        <li style={{padding: '15px 0', borderBottom: '1px solid #eee'}}>
                            <p style={{margin: 0, color: '#666'}}>Most Common Disease</p>
                            <h3 style={{margin: '5px 0', color: '#2E7D32'}}>{stats.most_common_disease}</h3>
                        </li>
                        <li style={{padding: '15px 0', borderBottom: '1px solid #eee'}}>
                            <p style={{margin: 0, color: '#666'}}>Most Used Model</p>
                            <h3 style={{margin: '5px 0', color: '#2E7D32'}}>{stats.most_used_model}</h3>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default AIDashboard;
