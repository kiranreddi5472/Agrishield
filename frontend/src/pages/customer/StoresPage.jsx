import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './marketplace.css';

const API_URL = 'http://localhost:8000/api';

import { NoStoresFound } from '../../components/marketplace/EmptyStates';

const SkeletonGrid = ({ count = 6 }) => (
  <div className="store-grid">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="skeleton skeleton-card"></div>
    ))}
  </div>
);

const StoresPage = () => {
  const navigate = useNavigate();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchStores = async () => {
      try {
        setLoading(true);
        const headers = { Authorization: `Bearer ${localStorage.getItem('access_token')}` };
        const storesRes = await axios.get(`${API_URL}/marketplace/stores/`, { headers });
        setStores(storesRes.data || []);
      } catch (err) {
        console.error("API Error", err);
        setError('Failed to fetch stores.');
      } finally {
        setLoading(false);
      }
    };
    fetchStores();
  }, []);

  const filteredStores = stores.filter(store => 
    store.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    store.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="section-title" style={{ margin: 0 }}>All Farmer Stores</h1>
      </div>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <input 
          type="text" 
          placeholder="Search by store or product name..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', flex: 1, minWidth: '250px' }}
        />
        <select style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'white' }}>
            <option value="">All Categories</option>
            <option value="vegetables">Vegetables</option>
            <option value="fruits">Fruits</option>
            <option value="dairy">Dairy</option>
        </select>
        <select style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'white' }}>
            <option value="">Filter by Rating</option>
            <option value="4">4+ Stars</option>
            <option value="3">3+ Stars</option>
        </select>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'white', padding: '0 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', cursor: 'pointer' }}>
            <input type="checkbox" /> Open Now
        </label>
      </div>

      {loading ? (
        <SkeletonGrid count={6} />
      ) : error ? (
        <div style={{ textAlign: 'center', color: 'red' }}>{error}</div>
      ) : filteredStores.length > 0 ? (
        <div className="store-grid">
          {filteredStores.map(store => (
            <div key={store.id} className="store-card">
              <div style={{ position: 'relative' }}>
                <img src={store.banner || "/images/default-store.png"} alt="Store Banner" className="store-banner-thumb" loading="lazy" onError={(e) => { e.target.src = '/images/default-store.png'; }} />
                <img src={store.logo || "/images/default-store.png"} alt="Store Logo" className="store-card-logo" loading="lazy" onError={(e) => { e.target.src = '/images/default-store.png'; }} style={{ position: 'absolute', bottom: '-20px', left: '15px', border: '3px solid white', background: 'white' }} />
              </div>
              <div className="store-card-body" style={{ marginTop: '20px' }}>
                <h3 className="store-card-title">{store.name}</h3>
                <p style={{ margin: '0.2rem 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>👨‍🌾 {store.farmer_name || 'Farmer'}</p>
                
                <div className="store-card-meta" style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                  <span style={{ background: '#FEF3C7', color: '#D97706', padding: '2px 6px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold' }}>⭐ {store.store_rating || '0.0'} ({store.review_count || 0})</span>
                  <span style={{ fontSize: '0.85rem' }}>📦 {store.product_count || 0} Products</span>
                </div>
                
                <div style={{ marginTop: '0.5rem', fontSize: '0.85rem', fontWeight: 'bold' }}>
                  {store.is_open ? <span style={{ color: 'var(--primary-green)' }}>🟢 Open</span> : <span style={{ color: 'var(--danger)' }}>🔴 Closed</span>}
                </div>
                
                <button className="btn-secondary" style={{ width: '100%', marginTop: '1rem' }} onClick={() => navigate(`/shop/store/${store.id}`)}>
                  View Store
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <NoStoresFound />
      )}
    </div>
  );
};

export default StoresPage;
