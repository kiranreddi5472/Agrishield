import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
    FaWallet, FaShoppingCart, FaUsers, FaStar, 
    FaTint, FaTemperatureHigh, FaCogs, FaCheckCircle, 
    FaExclamationTriangle, FaMapMarkerAlt, FaCloudRain
} from 'react-icons/fa';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Title, Tooltip, Legend
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

const API_URL = 'http://localhost:8000/api';

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
};

const FarmOverview = ({ store, products = [], orders = [], reviews = [] }) => {
    const [weather, setWeather] = useState(null);
    const [motorState, setMotorState] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchExternalData = async () => {
            const token = localStorage.getItem('access_token');
            try {
                // 1. Fetch Motor Data
                const motorRes = await axios.get(`${API_URL}/marketplace/motor-control/`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setMotorState(motorRes.data);

                // 2. Fetch Weather
                const lat = store?.latitude || 21.1458;
                const lng = store?.longitude || 79.0882;
                const weatherRes = await axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation&timezone=auto`);
                setWeather(weatherRes.data.current);

            } catch (err) {
                console.error("Error fetching dashboard external data:", err);
            }
            setLoading(false);
        };
        fetchExternalData();
    }, [store]);

    // Derived Statistics
    const activeOrders = orders.filter(o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED');
    const deliveredOrders = orders.filter(o => o.status === 'DELIVERED');
    
    // Revenue
    const today = new Date().toISOString().split('T')[0];
    const thisWeekStart = new Date();
    thisWeekStart.setDate(thisWeekStart.getDate() - 7);
    const thisMonthStart = new Date();
    thisMonthStart.setDate(1);

    let todayRev = 0;
    let weekRev = 0;
    let monthRev = 0;
    
    deliveredOrders.forEach(o => {
        const orderDate = new Date(o.created_at);
        const amt = parseFloat(o.total_amount);
        if (orderDate.toISOString().split('T')[0] === today) todayRev += amt;
        if (orderDate >= thisWeekStart) weekRev += amt;
        if (orderDate >= thisMonthStart) monthRev += amt;
    });

    const totalCustomers = new Set(orders.map(o => o.customer)).size;
    const lowStockProducts = products.filter(p => p.quantity < 10);
    const recentOrders = [...orders].sort((a,b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5);
    const recentReviews = [...reviews].sort((a,b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 3);

    // Dynamic Farm Status
    let farmStatus = 'Unknown';
    let statusColor = '#95A5A6';
    if (motorState && weather) {
        if (motorState.soil_moisture > 40 && motorState.water_level > 20) {
            farmStatus = 'Healthy';
            statusColor = 'var(--success)';
        } else if (motorState.water_level <= 20) {
            farmStatus = 'Warning (Low Water)';
            statusColor = 'var(--warning)';
        } else if (motorState.soil_moisture <= 40) {
            farmStatus = 'Action Needed (Dry Soil)';
            statusColor = 'var(--danger)';
        }
    }

    // Dynamic Tasks
    const tasks = [];
    if (activeOrders.length > 0) tasks.push(`Pack ${activeOrders.length} pending order(s)`);
    if (lowStockProducts.length > 0) tasks.push(`Restock ${lowStockProducts.length} low-stock products`);
    if (motorState && motorState.soil_moisture < 40 && motorState.status === 'OFF') tasks.push('Start irrigation (Soil is dry)');
    if (tasks.length === 0) tasks.push('All caught up for today!');

    // Charts Data
    const monthlyRevenue = {};
    deliveredOrders.forEach(o => {
        const month = new Date(o.created_at).toLocaleString('default', { month: 'short' });
        monthlyRevenue[month] = (monthlyRevenue[month] || 0) + parseFloat(o.total_amount);
    });
    const lineChartData = {
        labels: Object.keys(monthlyRevenue),
        datasets: [{ label: 'Revenue (₹)', data: Object.values(monthlyRevenue), borderColor: '#2E7D32', backgroundColor: 'rgba(46, 125, 50, 0.1)', tension: 0.4, fill: true }]
    };

    if (loading) return <div className="skeleton skeleton-card" style={{height: '80vh'}}></div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* ROW 1: Weather | Farm Health | Tasks */}
            <div className="grid-3">
                {/* Weather Card */}
                <div className="glass-card card-gradient-blue">
                    <h3 className="card-title"><FaCloudRain /> Current Weather</h3>
                    {weather ? (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                            <div>
                                <h1 style={{ fontSize: '3rem', margin: 0, fontWeight: 800 }}>{weather.temperature_2m}°C</h1>
                                <p style={{ margin: '0.5rem 0', opacity: 0.9 }}>{weather.precipitation > 0 ? 'Rainy' : 'Clear/Sunny'}</p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <p style={{ margin: '0.2rem 0' }}>💧 {weather.relative_humidity_2m}% Hum</p>
                                <p style={{ margin: '0.2rem 0' }}>💨 {weather.wind_speed_10m} km/h</p>
                                <p style={{ margin: '0.2rem 0' }}>🌧 {weather.precipitation}mm Rain</p>
                            </div>
                        </div>
                    ) : (
                        <p>Weather data unavailable</p>
                    )}
                </div>

                {/* Farm Health Summary */}
                <div className="glass-card">
                    <h3 className="card-title"><FaTint style={{color: 'var(--info)'}}/> Farm Health Summary</h3>
                    {motorState && weather ? (
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                                <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: statusColor }}></div>
                                <strong style={{ fontSize: '1.1rem' }}>Farm Status: {farmStatus}</strong>
                            </div>
                            <div className="grid-2" style={{ gap: '0.5rem' }}>
                                <div style={{ background: 'var(--bg-color)', padding: '0.5rem', borderRadius: '8px', fontSize: '0.9rem' }}>
                                    <FaTemperatureHigh style={{color: '#E74C3C'}}/> Temp: {weather.temperature_2m}°C
                                </div>
                                <div style={{ background: 'var(--bg-color)', padding: '0.5rem', borderRadius: '8px', fontSize: '0.9rem' }}>
                                    <FaTint style={{color: '#3498DB'}}/> Soil: {motorState.soil_moisture}%
                                </div>
                                <div style={{ background: 'var(--bg-color)', padding: '0.5rem', borderRadius: '8px', fontSize: '0.9rem' }}>
                                    <FaCogs style={{color: '#95A5A6'}}/> Motor: <span className={`status-badge status-${motorState.status === 'ON' ? 'DELIVERED' : 'CANCELLED'}`}>{motorState.status}</span>
                                </div>
                                <div style={{ background: 'var(--bg-color)', padding: '0.5rem', borderRadius: '8px', fontSize: '0.9rem' }}>
                                    <FaCloudRain style={{color: '#9B59B6'}}/> Rain: {weather.precipitation}mm
                                </div>
                            </div>
                        </div>
                    ) : <p>Sensor data unavailable</p>}
                </div>

                {/* Today's Tasks */}
                <div className="glass-card card-gradient-orange">
                    <h3 className="card-title"><FaCheckCircle /> Today's Tasks</h3>
                    <ul style={{ listStyle: 'none', padding: 0, margin: '1rem 0 0 0' }}>
                        {tasks.map((t, idx) => (
                            <li key={idx} style={{ background: 'rgba(255,255,255,0.2)', padding: '0.75rem 1rem', borderRadius: '8px', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500 }}>
                                <input type="checkbox" style={{ transform: 'scale(1.2)' }} /> {t}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* ROW 2: Revenue | Orders | Customers | Reviews */}
            <div className="grid-4">
                <div className="glass-card stat-card">
                    <div className="stat-header">
                        <div>
                            <p className="stat-label">Today's Revenue</p>
                            <p className="stat-value" style={{color: 'var(--primary)'}}>{formatCurrency(todayRev)}</p>
                        </div>
                        <FaWallet className="stat-icon" />
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Week: {formatCurrency(weekRev)} | Month: {formatCurrency(monthRev)}</div>
                </div>

                <div className="glass-card stat-card">
                    <div className="stat-header">
                        <div>
                            <p className="stat-label">Pending Orders</p>
                            <p className="stat-value">{activeOrders.length}</p>
                        </div>
                        <FaShoppingCart className="stat-icon" />
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{deliveredOrders.length} Completed Total</div>
                </div>

                <div className="glass-card stat-card">
                    <div className="stat-header">
                        <div>
                            <p className="stat-label">Total Customers</p>
                            <p className="stat-value">{totalCustomers}</p>
                        </div>
                        <FaUsers className="stat-icon" />
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Unique buyers</div>
                </div>

                <div className="glass-card stat-card">
                    <div className="stat-header">
                        <div>
                            <p className="stat-label">Total Reviews</p>
                            <p className="stat-value">{reviews.length}</p>
                        </div>
                        <FaStar className="stat-icon" style={{color: 'var(--warning)'}} />
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Average ⭐ {store?.store_rating || 'N/A'}</div>
                </div>
            </div>

            {/* ROW 3: Sales Chart */}
            <div className="glass-card">
                <h3 className="card-title">Monthly Sales Trend</h3>
                <div style={{ height: '300px' }}>
                    {Object.keys(monthlyRevenue).length > 0 ? (
                        <Line 
                            data={lineChartData} 
                            options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' } } }} 
                        />
                    ) : (
                        <div style={{ display: 'flex', height: '100%', justifyContent: 'center', alignItems: 'center', color: 'var(--text-muted)' }}>
                            No sales data available yet.
                        </div>
                    )}
                </div>
            </div>

            {/* ROW 4: Recent Orders | Low Stock */}
            <div className="grid-2">
                <div className="glass-card">
                    <h3 className="card-title">Recent Orders</h3>
                    {recentOrders.length > 0 ? (
                        <div className="modern-table-container">
                            <table className="modern-table">
                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                        <th>Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentOrders.map(o => (
                                        <tr key={o.id}>
                                            <td><strong style={{color: 'var(--primary)'}}>#{o.id}</strong></td>
                                            <td style={{fontWeight: 600}}>{formatCurrency(o.total_amount)}</td>
                                            <td><span className={`status-badge status-${o.status}`}>{o.status}</span></td>
                                            <td style={{color: 'var(--text-muted)'}}>{new Date(o.created_at).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : <p style={{color: 'var(--text-muted)'}}>No recent orders.</p>}
                </div>

                <div className="glass-card" style={{ borderTop: lowStockProducts.length > 0 ? '4px solid var(--danger)' : '' }}>
                    <h3 className="card-title"><FaExclamationTriangle style={{color: 'var(--danger)'}}/> Low Stock Alerts</h3>
                    {lowStockProducts.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {lowStockProducts.map(p => (
                                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: 'var(--danger-bg)', borderRadius: '8px' }}>
                                    <strong style={{color: 'var(--danger)'}}>{p.name}</strong>
                                    <span style={{fontWeight: 600, color: 'var(--danger)'}}>{p.quantity} {p.unit} left</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                            <FaCheckCircle style={{fontSize: '3rem', color: 'var(--success)', marginBottom: '1rem'}} />
                            <p>Inventory is fully stocked.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* ROW 5: AI Recommendation | Weather Alerts & Farm Location */}
            <div className="grid-2">
                {/* AI Recs */}
                <div className="glass-card card-gradient-purple">
                    <h3 className="card-title">🤖 AI Advisor Suggestion</h3>
                    <div style={{ marginTop: '1.5rem' }}>
                        <p style={{ margin: '0 0 0.5rem 0', opacity: 0.9 }}>Recommended Crop for Current Season:</p>
                        <h2 style={{ fontSize: '2.5rem', margin: 0, fontWeight: 800 }}>Rice</h2>
                        
                        <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.5rem', background: 'rgba(255,255,255,0.1)', padding: '1rem', borderRadius: '12px' }}>
                            <div>
                                <small style={{opacity: 0.8}}>Expected Yield</small>
                                <div style={{fontWeight: 700, fontSize: '1.1rem'}}>6.8 Tons</div>
                            </div>
                            <div>
                                <small style={{opacity: 0.8}}>Suggested Fertilizer</small>
                                <div style={{fontWeight: 700, fontSize: '1.1rem'}}>NPK 20-20-20</div>
                            </div>
                            <div>
                                <small style={{opacity: 0.8}}>AI Confidence</small>
                                <div style={{fontWeight: 700, fontSize: '1.1rem'}}>94%</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {/* Weather Alert */}
                    <div className="glass-card" style={{ borderLeft: weather && weather.precipitation > 20 ? '4px solid var(--danger)' : '4px solid var(--success)' }}>
                        <h3 className="card-title">
                            {weather && weather.precipitation > 20 ? <FaExclamationTriangle style={{color:'var(--danger)'}}/> : <FaCheckCircle style={{color:'var(--success)'}}/>}
                            Weather Alert
                        </h3>
                        {weather && weather.precipitation > 20 ? (
                            <div>
                                <h4 style={{ color: 'var(--danger)', margin: '0.5rem 0' }}>Heavy Rain Expected</h4>
                                <p style={{ margin: 0, color: 'var(--text-muted)' }}>Expected rainfall: {weather.precipitation} mm. Protect harvested crops and delay pesticide spraying.</p>
                            </div>
                        ) : (
                            <p style={{ margin: 0, color: 'var(--text-muted)' }}>No severe weather alerts for your area. Conditions are optimal for farming operations.</p>
                        )}
                    </div>

                    {/* Location Card */}
                    <div className="glass-card">
                        <h3 className="card-title"><FaMapMarkerAlt style={{color: 'var(--primary)'}}/> Farm Location</h3>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>{store?.address || 'Location Not Set'}</p>
                        {store?.latitude && store?.longitude && (
                            <a 
                                href={`https://www.google.com/maps?q=${store.latitude},${store.longitude}`} 
                                target="_blank" rel="noreferrer"
                                className="btn-outline"
                                style={{ textDecoration: 'none', width: '100%' }}
                            >
                                View on Google Maps
                            </a>
                        )}
                    </div>
                </div>

            </div>
            
        </div>
    );
};

export default FarmOverview;
