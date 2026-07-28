import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import FloatingCartBar from '../../components/marketplace/FloatingCartBar';
import { FaBell } from 'react-icons/fa';
import './marketplace.css';

const MarketplaceLayout = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const isLoggedIn = !!localStorage.getItem('access_token');
  const location = useLocation();

  React.useEffect(() => {
    if (isLoggedIn) {
      axios.get('http://localhost:8000/api/marketplace/notifications/', {
        headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` }
      })
      .then(res => setNotifications(res.data))
      .catch(err => console.error(err));
    }
  }, [isLoggedIn, location.pathname]);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className="marketplace-layout">
      <nav className="marketplace-nav">
        <Link to="/shop" className="marketplace-nav-logo">
          🌿 AGRISHIELD MARKET
        </Link>
        
        <form className="nav-search-container" onSubmit={handleSearch}>
          <input 
            type="text" 
            className="nav-search-input" 
            placeholder="Search for fresh products or stores..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        <div className="marketplace-nav-links">
          <Link to="/shop">Home</Link>
          <Link to="/shop/stores">Stores</Link>
          <Link to="/shop/cart">
            <div className="icon-badge-container">
              🛒 Cart
            </div>
          </Link>
          <Link to="/shop/orders">Orders</Link>
          <Link to="/shop/wishlist">
            <div className="icon-badge-container">
              ❤️ Wishlist
            </div>
          </Link>
          
          <div 
            className="profile-dropdown-container" 
            onMouseEnter={() => setNotificationsOpen(true)} 
            onMouseLeave={() => setNotificationsOpen(false)}
            style={{ position: 'relative', cursor: 'pointer', padding: '0.5rem 0' }}
          >
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <FaBell size={20} color="var(--text-main)" />
              {unreadCount > 0 && (
                <span style={{ position: 'absolute', top: '-5px', right: '-8px', background: 'red', color: 'white', borderRadius: '50%', padding: '2px 5px', fontSize: '10px', fontWeight: 'bold' }}>
                  {unreadCount}
                </span>
              )}
            </div>
            {notificationsOpen && (
              <div className="profile-dropdown-menu" style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                background: 'white',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                borderRadius: '8px',
                width: '300px',
                zIndex: 1000,
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden'
              }}>
                <div style={{ padding: '10px', fontWeight: 'bold', borderBottom: '1px solid #eee', background: 'var(--bg-color)' }}>Notifications</div>
                {notifications.length === 0 ? (
                  <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>No notifications</div>
                ) : (
                  notifications.slice(0, 5).map(n => (
                    <div key={n.id} style={{ padding: '10px', borderBottom: '1px solid #eee', background: n.is_read ? 'white' : '#F0F9FF' }}>
                      <strong style={{ fontSize: '0.9rem', display: 'block' }}>{n.title}</strong>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{n.message}</span>
                    </div>
                  ))
                )}
                <div style={{ padding: '10px', textAlign: 'center', color: 'var(--primary)', fontWeight: 'bold', cursor: 'pointer', background: 'var(--bg-color)' }}>View All</div>
              </div>
            )}
          </div>

          <div 
            className="profile-dropdown-container" 
            onMouseEnter={() => setProfileOpen(true)} 
            onMouseLeave={() => setProfileOpen(false)}
            style={{ position: 'relative', cursor: 'pointer', padding: '0.5rem 0' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
              👤 Profile ▼
            </div>
            {profileOpen && (
              <div className="profile-dropdown-menu" style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                background: 'white',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                borderRadius: '8px',
                minWidth: '150px',
                zIndex: 1000,
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden'
              }}>
                <Link to="/shop/profile" style={{ padding: '0.75rem 1rem', width: '100%', boxSizing: 'border-box' }}>My Profile</Link>
                <Link to="/shop/orders" style={{ padding: '0.75rem 1rem', width: '100%', boxSizing: 'border-box' }}>My Orders</Link>
                <Link to="/shop/wishlist" style={{ padding: '0.75rem 1rem', width: '100%', boxSizing: 'border-box', borderBottom: '1px solid #eee' }}>Wishlist</Link>
                
                {isLoggedIn ? (
                  <div onClick={handleLogout} style={{ padding: '0.75rem 1rem', color: 'var(--danger)', fontWeight: 'bold' }}>
                    Logout
                  </div>
                ) : (
                  <Link to="/login" style={{ padding: '0.75rem 1rem', color: 'var(--primary-green)', fontWeight: 'bold' }}>
                    Login
                  </Link>
                )}
              </div>
            )}
          </div>
          
        </div>
      </nav>

      <main className="marketplace-content">
        <Outlet />
      </main> 

      <footer className="marketplace-footer">
        <div className="footer-content">
          <div className="footer-section">
            <h3>AGRISHIELD MARKET</h3>
            <p>Fresh From Farm To Customer.</p>
            <p>Your trusted premium platform connecting farmers directly with customers. We ensure fresh, organic, and reliable agriculture products.</p>
          </div>
          <div className="footer-section">
            <h3>Quick Links</h3>
            <ul>
              <li><Link to="/shop">Home</Link></li>
              <li><Link to="/shop/stores">Stores</Link></li>
              <li><Link to="/shop/cart">Cart</Link></li>
              <li><Link to="/shop/orders">Orders</Link></li>
            </ul>
          </div>
          <div className="footer-section">
            <h3>Information</h3>
            <ul>
              <li><Link to="/shop">About Us</Link></li>
              <li><Link to="/shop">Contact Us</Link></li>
              <li><Link to="/shop">Terms & Conditions</Link></li>
              <li><Link to="/shop">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} AgriShield Market. All rights reserved.</p>
        </div>
      </footer>
      <FloatingCartBar />
    </div>
  );
};

export default MarketplaceLayout;
