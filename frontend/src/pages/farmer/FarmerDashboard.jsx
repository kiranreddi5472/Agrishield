import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { 
    FaBars, FaHome, FaBoxOpen, FaShoppingCart, FaStore, 
    FaChartPie, FaFileAlt, FaMapMarkedAlt, FaBrain, FaCogs, 
    FaBell, FaCog, FaSignOutAlt, FaStar, FaLeaf, FaClock, FaSearch, FaCloudSun
} from 'react-icons/fa';
import './farmer-dashboard.css';

// Components
import FarmOverview from './components/FarmOverview';
import WeatherPanel from './components/WeatherPanel';
import MLCenter from './components/MLCenter';
import MotorController from './components/MotorController';
import StoreManagement from './components/StoreManagement';
import ProductManagement from './components/ProductManagement';
import OrderManagement from './components/OrderManagement';
import Analytics from './components/Analytics';
import Reports from './components/Reports';
import CustomerReviews from './components/CustomerReviews';
import FarmMap from './components/FarmMap';

const API_URL = 'http://localhost:8000/api';

const FarmerDashboard = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem('access_token');
    
    const [activeTab, setActiveTab] = useState('overview');
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date());
    
    // Data State
    const [user, setUser] = useState(null);
    const [store, setStore] = useState(null);
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchDashboardData = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            
            const userRes = await axios.get(`${API_URL}/users/profile/`, config);
            setUser(userRes.data);

            const storeRes = await axios.get(`${API_URL}/marketplace/stores/`, config);
            const myStore = storeRes.data.find(s => s.farmer === userRes.data.id);
            setStore(myStore);

            if (myStore) {
                const prodRes = await axios.get(`${API_URL}/marketplace/products/?store=${myStore.id}`, config);
                setProducts(prodRes.data);

                const reviewRes = await axios.get(`${API_URL}/marketplace/reviews/?store=${myStore.id}`, config);
                setReviews(reviewRes.data);
            }

            const orderRes = await axios.get(`${API_URL}/marketplace/orders/`, config);
            setOrders(orderRes.data);

            setLoading(false);
        } catch (error) {
            if (error.response?.status === 401) {
                localStorage.clear();
                navigate('/login');
            }
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!token) {
            navigate('/login');
            return;
        }
        fetchDashboardData();
        
        // Handle responsive sidebar
        const handleResize = () => {
            if (window.innerWidth < 1024) setSidebarOpen(false);
            else setSidebarOpen(true);
        };
        window.addEventListener('resize', handleResize);
        handleResize();

        // Clock timer
        const timer = setInterval(() => setCurrentTime(new Date()), 60000);

        return () => {
            window.removeEventListener('resize', handleResize);
            clearInterval(timer);
        };
    }, [token, navigate]);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    if (loading) return (
        <div style={{display:'flex', height:'100vh', justifyContent:'center', alignItems:'center', background:'#F5F7FA'}}>
            <div className="skeleton skeleton-circle" style={{width: '60px', height: '60px', marginBottom: '1rem'}}></div>
        </div>
    );

    const navItems = [
        { id: 'overview', label: '🌾 Farm Overview', icon: <FaHome /> },
        { id: 'store', label: '🏪 My Store', icon: <FaStore /> },
        { id: 'products', label: '🌱 Inventory', icon: <FaBoxOpen /> },
        { id: 'orders', label: '🛒 Orders', icon: <FaShoppingCart /> },
        { id: 'ml', label: '🤖 AI Advisor', icon: <FaBrain /> },
        { id: 'motor', label: '🚜 Motor Control', icon: <FaCogs /> },
        { id: 'analytics', label: '📊 Farm Analytics', icon: <FaChartPie /> },
        { id: 'weather', label: '🌦 Weather', icon: <FaCloudSun /> },
        { id: 'map', label: '📍 Farm Location', icon: <FaMapMarkedAlt /> },
        { id: 'reviews', label: '⭐ Customer Reviews', icon: <FaStar /> },
        { id: 'reports', label: '📄 Reports', icon: <FaFileAlt /> },
    ];

    const renderContent = () => {
        switch(activeTab) {
            case 'overview': return <FarmOverview store={store} products={products} orders={orders} reviews={reviews} />;
            case 'store': return <StoreManagement store={store} fetchDashboardData={fetchDashboardData} />;
            case 'products': return <ProductManagement store={store} products={products} fetchDashboardData={fetchDashboardData} />;
            case 'orders': return <OrderManagement orders={orders} fetchDashboardData={fetchDashboardData} />;
            case 'ml': return <MLCenter />;
            case 'motor': return <MotorController />;
            case 'map': return <FarmMap store={store} />;
            case 'analytics': return <Analytics orders={orders} />;
            case 'weather': return <WeatherPanel latitude={store?.latitude} longitude={store?.longitude} address={store?.address} />;
            case 'reviews': return <CustomerReviews store={store} reviews={reviews} />;
            case 'reports': return <Reports orders={orders} products={products} />;
            default: return <FarmOverview store={store} products={products} orders={orders} reviews={reviews} />;
        }
    };

    return (
        <div className="farmer-dashboard-layout">
            
            {/* Sidebar */}
            <aside className={`farmer-sidebar ${sidebarOpen ? 'open' : 'collapsed'}`}>
                <div className="sidebar-header">
                    {sidebarOpen && <div className="sidebar-logo"><FaLeaf style={{color: 'var(--primary)'}}/> AGRISHIELD</div>}
                    <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
                        <FaBars />
                    </button>
                </div>
                <nav className="sidebar-nav">
                    {navItems.map(item => (
                        <div 
                            key={item.id} 
                            className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                            onClick={() => { setActiveTab(item.id); if(window.innerWidth < 1024) setSidebarOpen(false); }}
                            title={item.label}
                        >
                            <div className="nav-item-icon">{item.icon}</div>
                            {sidebarOpen && <span>{item.label}</span>}
                        </div>
                    ))}
                </nav>
            </aside>

            {/* Main Content */}
            <main className="farmer-main-content">
                
                {/* Header */}
                <header className="farmer-header">
                    <div className="header-left">
                        <h2 className="welcome-text">Welcome back, {user?.username} 👋</h2>
                        <p className="store-name">{store ? store.name : 'Platform Control Center'}</p>
                    </div>
                    
                    <div className="header-right">
                        
                        <div className="form-input" style={{display: 'flex', alignItems: 'center', width: '250px', padding: '0.4rem 1rem', borderRadius: '50px', background: 'var(--bg-color)', border: 'none'}}>
                            <FaSearch style={{color: 'var(--text-muted)', marginRight: '0.5rem'}} />
                            <input type="text" placeholder="Search..." style={{border: 'none', background: 'transparent', outline: 'none', width: '100%'}} />
                        </div>

                        <div className="datetime-chip">
                            <FaClock style={{color: 'var(--primary)'}} />
                            {currentTime.toLocaleString('en-IN', { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </div>

                        <button className="icon-btn">
                            <FaBell />
                            <span className="badge">3</span>
                        </button>
                        
                        <div className="profile-dropdown" onClick={handleLogout} title="Logout">
                            <div className="profile-avatar">{user?.username.charAt(0).toUpperCase()}</div>
                            <FaSignOutAlt style={{ marginLeft: '0.5rem', color: 'var(--danger)' }} />
                        </div>
                    </div>
                </header>

                {/* Scrollable Dashboard Area */}
                <div className="dashboard-scroll-area">
                    
                    {/* Quick Actions Row */}
                    <div className="quick-actions">
                        <button className="quick-action-btn" onClick={() => setActiveTab('products')}><span style={{fontSize:'1.2rem', color:'var(--primary)'}}>➕</span> Add Product</button>
                        <button className="quick-action-btn" onClick={() => setActiveTab('store')}>🏪 My Store</button>
                        <button className="quick-action-btn" onClick={() => setActiveTab('orders')}>🛒 Orders</button>
                        <button className="quick-action-btn" onClick={() => setActiveTab('ml')}>🤖 AI Advisor</button>
                        <button className="quick-action-btn" onClick={() => setActiveTab('reports')}>📄 Reports</button>
                        <button className="quick-action-btn" onClick={() => setActiveTab('motor')}>🚜 Motor Control</button>
                    </div>

                    {renderContent()}
                </div>

            </main>
        </div>
    );
};

export default FarmerDashboard;
