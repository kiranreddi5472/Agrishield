import React, { useState } from 'react';
import { Search, Bell, UserCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Header = () => {
    const [search, setSearch] = useState('');
    const navigate = useNavigate();

    const handleSearch = (e) => {
        if(e.key === 'Enter' && search.trim()){
            navigate(`/admin/search?q=${search}`);
        }
    }

    return (
        <div style={{ height: '70px', backgroundColor: 'white', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 30px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', position: 'sticky', top: 0, zIndex: 100 }}>
            <div style={{ display: 'flex', alignItems: 'center', background: '#f1f5f9', padding: '8px 15px', borderRadius: '20px', width: '300px' }}>
                <Search size={18} color="#64748b" />
                <input 
                    type="text" 
                    placeholder="Global Search..." 
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    onKeyDown={handleSearch}
                    style={{ border: 'none', background: 'transparent', outline: 'none', marginLeft: '10px', width: '100%' }}
                />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <Bell size={22} color="#64748b" style={{cursor: 'pointer'}} />
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <UserCircle size={28} color="#2E7D32" />
                    <span style={{fontWeight: '500'}}>Super Admin</span>
                </div>
            </div>
        </div>
    );
};

export default Header;
