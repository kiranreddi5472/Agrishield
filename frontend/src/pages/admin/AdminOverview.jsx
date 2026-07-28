import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL, getToken, AdminStyles } from './utils';
import { Bar, Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend);

const AdminOverview = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get(`${API_URL}/admin/dashboard/stats/`, getToken());
                setStats(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div>Loading Dashboard...</div>;
    if (!stats) return <div>Error loading stats</div>;

    const healthColor = (status) => status === 'Healthy' || status === 'Online' ? '🟢' : '🔴';

    const revenueData = {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
        datasets: [
            {
                label: 'Monthly Revenue (₹)',
                data: [12000, 19000, 15000, 25000, 22000, 30000, stats.revenue.total],
                backgroundColor: 'rgba(46, 125, 50, 0.5)',
                borderColor: '#2E7D32',
                borderWidth: 2,
            }
        ]
    };

    return (
        <div style={AdminStyles.pageContainer}>
            <div style={{...AdminStyles.card, background: 'linear-gradient(135deg, #2E7D32, #4CAF50)', color: 'white'}}>
                <h1 style={{margin: 0}}>Welcome Back, Admin 👋</h1>
                <p>AGRISHIELD Platform Control Center | Today: {new Date().toLocaleDateString()}</p>
            </div>

            <div style={{display: 'flex', gap: '20px', marginBottom: '20px'}}>
                <div style={{...AdminStyles.card, flex: 1}}>
                    <h3>System Health</h3>
                    <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginTop: '15px'}}>
                        {Object.entries(stats.health).map(([key, value]) => (
                            <div key={key} style={{padding: '10px', background: '#f8fafc', borderRadius: '8px', textTransform: 'capitalize'}}>
                                {healthColor(value)} <strong>{key.replace('_', ' ')}:</strong> {value}
                            </div>
                        ))}
                    </div>
                </div>
                <div style={{...AdminStyles.card, flex: 1}}>
                    <h3>Quick Actions</h3>
                    <div style={{display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '15px'}}>
                        <button style={AdminStyles.btnPrimary}>Approve Stores</button>
                        <button style={AdminStyles.btnPrimary}>Add Announcement</button>
                        <button style={AdminStyles.btnPrimary}>Send Notification</button>
                        <button style={AdminStyles.btnSuccess}>Export Reports</button>
                        <button style={AdminStyles.btnWarning}>Backup Database</button>
                    </div>
                </div>
            </div>

            <div style={AdminStyles.statGrid}>
                <div style={AdminStyles.statCard}><h3>Total Farmers</h3><p style={AdminStyles.statValue}>{stats.total_farmers}</p></div>
                <div style={AdminStyles.statCard}><h3>Total Customers</h3><p style={AdminStyles.statValue}>{stats.total_customers}</p></div>
                <div style={AdminStyles.statCard}><h3>Total Stores</h3><p style={AdminStyles.statValue}>{stats.total_stores}</p></div>
                <div style={AdminStyles.statCard}><h3>Pending Approvals</h3><p style={{...AdminStyles.statValue, color: '#f57c00'}}>{stats.pending_tasks.stores}</p></div>
                <div style={AdminStyles.statCard}><h3>Total Products</h3><p style={AdminStyles.statValue}>{stats.total_products}</p></div>
                <div style={AdminStyles.statCard}><h3>Total Orders</h3><p style={AdminStyles.statValue}>{stats.total_orders}</p></div>
            </div>

            <div style={{display: 'flex', gap: '20px', marginBottom: '20px'}}>
                <div style={{...AdminStyles.card, flex: 2}}>
                    <h3>Revenue Analytics</h3>
                    <div style={{display: 'flex', gap: '20px', marginBottom: '20px'}}>
                        <div><p style={{color: '#666', margin:0}}>Total Revenue</p><h2 style={{margin:0}}>₹{stats.revenue.total}</h2></div>
                        <div><p style={{color: '#666', margin:0}}>Today's Revenue</p><h2 style={{margin:0}}>₹{stats.revenue.today}</h2></div>
                        <div><p style={{color: '#666', margin:0}}>Commission (5%)</p><h2 style={{margin:0}}>₹{stats.revenue.commission}</h2></div>
                        <div><p style={{color: '#666', margin:0}}>Avg Order Value</p><h2 style={{margin:0}}>₹{stats.revenue.avg_order.toFixed(2)}</h2></div>
                    </div>
                    <Bar data={revenueData} options={{responsive: true}} />
                </div>
                <div style={{...AdminStyles.card, flex: 1}}>
                    <h3>AI Summary</h3>
                    <div style={{marginTop: '20px'}}>
                        <p><strong>Total Predictions:</strong> {stats.ai_summary.total_predictions}</p>
                        <p><strong>Top Crop:</strong> {stats.ai_summary.top_crop}</p>
                        <p><strong>Top Disease:</strong> {stats.ai_summary.top_disease}</p>
                        <p><strong>Avg Accuracy:</strong> {stats.ai_summary.avg_accuracy}</p>
                    </div>
                </div>
            </div>

            <div style={{display: 'flex', gap: '20px'}}>
                <div style={{...AdminStyles.card, flex: 1}}>
                    <h3>Recent Orders</h3>
                    <table style={AdminStyles.table}>
                        <thead><tr><th style={AdminStyles.th}>ID</th><th style={AdminStyles.th}>Amount</th><th style={AdminStyles.th}>Status</th></tr></thead>
                        <tbody>
                            {stats.recent_orders.map(order => (
                                <tr key={order.id}>
                                    <td style={AdminStyles.td}>#{order.id}</td>
                                    <td style={AdminStyles.td}>₹{order.total_amount}</td>
                                    <td style={AdminStyles.td}>{order.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div style={{...AdminStyles.card, flex: 1}}>
                    <h3>Low Stock Monitor</h3>
                    <ul style={{padding: 0, listStyle: 'none'}}>
                        {stats.low_stock_products.map(p => (
                            <li key={p.id} style={{padding: '10px 0', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between'}}>
                                <span>{p.name} ({p.store.name})</span>
                                <span style={{color: 'red', fontWeight: 'bold'}}>Remaining: {p.quantity}</span>
                            </li>
                        ))}
                        {stats.low_stock_products.length === 0 && <p>No low stock products.</p>}
                    </ul>
                </div>
                <div style={{...AdminStyles.card, flex: 1}}>
                    <h3>Pending Tasks</h3>
                    <ul style={{padding: 0, listStyle: 'none'}}>
                        <li style={{padding: '10px 0', borderBottom: '1px solid #eee'}}><strong>{stats.pending_tasks.stores}</strong> Stores waiting approval</li>
                        <li style={{padding: '10px 0', borderBottom: '1px solid #eee'}}><strong>{stats.pending_tasks.low_stock}</strong> Low stock products</li>
                        <li style={{padding: '10px 0', borderBottom: '1px solid #eee'}}><strong>{stats.pending_tasks.orders}</strong> Orders waiting</li>
                        <li style={{padding: '10px 0', borderBottom: '1px solid #eee'}}><strong>{stats.pending_tasks.complaints}</strong> Customer complaints</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default AdminOverview;
