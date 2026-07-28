import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
    LayoutDashboard, Users, UserCog, Store, Package, 
    ShoppingCart, Star, BarChart3, BrainCircuit, Megaphone, 
    Terminal, Settings, LogOut
} from 'lucide-react';

const Sidebar = () => {
    const navItems = [
        { name: 'Dashboard Overview', path: '/admin', icon: <LayoutDashboard size={20} /> },
        { name: 'Farmer Management', path: '/admin/farmers', icon: <UserCog size={20} /> },
        { name: 'Customer Management', path: '/admin/customers', icon: <Users size={20} /> },
        { name: 'Store Management', path: '/admin/stores', icon: <Store size={20} /> },
        { name: 'Product Management', path: '/admin/products', icon: <Package size={20} /> },
        { name: 'Order Management', path: '/admin/orders', icon: <ShoppingCart size={20} /> },
        { name: 'Review Management', path: '/admin/reviews', icon: <Star size={20} /> },
        { name: 'Reports', path: '/admin/reports', icon: <BarChart3 size={20} /> },
        { name: 'AI Dashboard', path: '/admin/ai-dashboard', icon: <BrainCircuit size={20} /> },
        { name: 'Announcements', path: '/admin/announcements', icon: <Megaphone size={20} /> },
        { name: 'System Logs', path: '/admin/logs', icon: <Terminal size={20} /> },
        { name: 'Settings', path: '/admin/settings', icon: <Settings size={20} /> },
    ];

    return (
        <div style={{ width: '250px', backgroundColor: '#1E293B', color: 'white', display: 'flex', flexDirection: 'column', height: '100vh', position: 'fixed' }}>
            <div style={{ padding: '20px', fontSize: '1.2rem', fontWeight: 'bold', borderBottom: '1px solid #334155' }}>
                AGRISHIELD Admin
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '10px 0' }}>
                {navItems.map((item, idx) => (
                    <NavLink 
                        key={idx} 
                        to={item.path}
                        end={item.path === '/admin'}
                        style={({isActive}) => ({
                            display: 'flex', alignItems: 'center', padding: '12px 20px', 
                            color: isActive ? '#4CAF50' : '#cbd5e1', textDecoration: 'none',
                            backgroundColor: isActive ? '#0f172a' : 'transparent',
                            gap: '12px', transition: '0.2s'
                        })}
                    >
                        {item.icon}
                        <span>{item.name}</span>
                    </NavLink>
                ))}
            </div>
            <div style={{ padding: '20px', borderTop: '1px solid #334155' }}>
                <button 
                    onClick={() => { localStorage.clear(); window.location.href = '/login'; }}
                    style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '1rem', width: '100%', padding: '10px 0' }}
                >
                    <LogOut size={20} /> Logout
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
