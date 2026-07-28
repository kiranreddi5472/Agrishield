import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './marketplace.css';

const API_URL = 'http://localhost:8000/api';

import ProductCard from '../../components/marketplace/ProductCard';

const SkeletonHeader = () => (
  <div style={{ marginBottom: '2rem' }}>
    <div className="skeleton" style={{ width: '100%', height: '300px', borderRadius: '12px' }}></div>
    <div className="store-header-info" style={{ marginTop: '-50px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div className="skeleton" style={{ width: '100px', height: '100px', borderRadius: '50%', border: '4px solid white', zIndex: 10 }}></div>
      <div className="skeleton skeleton-text" style={{ width: '200px', height: '30px', marginTop: '1rem' }}></div>
      <div className="skeleton skeleton-text" style={{ width: '300px', height: '20px', marginTop: '0.5rem' }}></div>
    </div>
  </div>
);

const SkeletonGrid = ({ count = 4 }) => (
  <div className="product-grid">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="skeleton skeleton-card"></div>
    ))}
  </div>
);

const EmptyState = ({ message, icon = "📦" }) => (
  <div className="empty-state">
    <div className="empty-state-icon">{icon}</div>
    <h3>{message}</h3>
  </div>
);

const StorePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStoreDetails = async () => {
      try {
        setLoading(true);
        setError('');
        const headers = { Authorization: `Bearer ${localStorage.getItem('access_token')}` };
        
        const [storeRes, productsRes, reviewsRes] = await Promise.all([
          axios.get(`${API_URL}/marketplace/stores/${id}/`, { headers }),
          axios.get(`${API_URL}/marketplace/products/?store=${id}`, { headers }),
          axios.get(`${API_URL}/marketplace/reviews/?store=${id}`, { headers }).catch(() => ({ data: [] }))
        ]);
        
        setStore(storeRes.data);
        setProducts(productsRes.data || []);
        setReviews(reviewsRes.data || []);
      } catch (err) {
        console.error("Error fetching store data", err);
        setError('Store not found or currently unavailable.');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchStoreDetails();
  }, [id]);



  if (loading) {
    return (
      <div>
        <SkeletonHeader />
        <h2 className="section-title">Store Products</h2>
        <SkeletonGrid count={4} />
      </div>
    );
  }

  if (error || !store) {
    return (
      <div style={{ padding: '2rem' }}>
        <EmptyState message={error || "Store not found"} icon="🏪" />
        <button className="btn-secondary" style={{ display: 'block', margin: '1rem auto' }} onClick={() => window.history.back()}>Go Back</button>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '3rem', position: 'relative' }}>
        <img 
          src={store.banner || '/images/default-store.png'} 
          alt="Store Banner" 
          className="store-banner" 
          loading="lazy"
          onError={(e) => { e.target.src = '/images/default-store.png'; }}
        />
        <div className="store-header-info" style={{ textAlign: 'center', marginTop: '-50px', background: 'white', margin: '-50px auto 2rem auto', width: '90%', maxWidth: '1000px', borderRadius: '16px', padding: '2rem', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', position: 'relative' }}>
          <img 
            src={store.logo || '/images/default-store.png'} 
            alt="Store Logo" 
            style={{ width: '120px', height: '120px', borderRadius: '50%', border: '5px solid white', marginTop: '-80px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)', objectFit: 'cover' }}
            loading="lazy"
            onError={(e) => { e.target.src = '/images/default-store.png'; }}
          />
          <h1 style={{ marginTop: '1rem', marginBottom: '0.5rem', fontSize: '2rem' }}>{store.name}</h1>
          <p style={{ margin: '0 0 1rem 0', color: 'var(--text-muted)', fontSize: '1.1rem' }}>👨‍🌾 {store.farmer_name || 'Farmer'}</p>
          
          <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
            <span style={{ background: '#FEF3C7', color: '#D97706', padding: '4px 12px', borderRadius: '8px', fontWeight: 'bold' }}>
              ⭐ {store.store_rating || '0.0'} ({store.review_count || 0} Reviews)
            </span>
            <span style={{ background: '#F1F5F9', padding: '4px 12px', borderRadius: '8px', fontWeight: '500' }}>
              📦 {store.product_count || 0} Products
            </span>
            {store.total_orders_delivered > 0 && (
              <span style={{ background: '#ECFDF5', color: '#047857', padding: '4px 12px', borderRadius: '8px', fontWeight: 'bold' }}>
                ✅ {store.total_orders_delivered}+ Orders Delivered
              </span>
            )}
            <span style={{ background: '#F8FAFC', padding: '4px 12px', borderRadius: '8px', color: 'var(--text-muted)' }}>
              📅 Joined {new Date(store.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', flexWrap: 'wrap', borderTop: '1px solid #eee', paddingTop: '1.5rem', marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.2rem' }}>📞</span>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Contact Farmer</div>
                <div style={{ fontWeight: 'bold' }}>{store.contact_number || 'N/A'}</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.2rem' }}>📍</span>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Farm Address</div>
                <div style={{ fontWeight: 'bold', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{store.address}</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.2rem' }}>🕒</span>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Working Hours</div>
                <div style={{ fontWeight: 'bold' }}>
                  {store.is_open ? <span style={{ color: 'var(--primary-green)' }}>Open</span> : <span style={{ color: 'var(--danger)' }}>Closed</span>}
                  {store.open_time && store.close_time && ` (${store.open_time.substring(0,5)} - ${store.close_time.substring(0,5)})`}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="section-header">
        <h2 className="section-title">Store Products</h2>
      </div>
      
      {products.length > 0 ? (
        <div className="product-grid">
          {products.map(product => (
            <ProductCard 
              key={product.id} 
              product={product} 
            />
          ))}
        </div>
      ) : (
        <EmptyState message="No products available." />
      )}

      <div className="section-header">
        <h2 className="section-title">Customer Reviews</h2>
      </div>
      
      <div className="glass-card" style={{ padding: '2rem' }}>
        {reviews.length > 0 ? (
          <div>
            {reviews.map(review => (
              <div key={review.id} className="review-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', alignItems: 'center' }}>
                  <strong style={{ fontSize: '1.2rem' }}>{review.customer_name || 'Anonymous User'}</strong>
                  <span style={{ color: 'var(--warning)', fontWeight: 'bold', fontSize: '1.1rem' }}>
                    {'⭐'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                  </span>
                </div>
                <p style={{ margin: 0, color: 'var(--text-gray)', lineHeight: '1.5' }}>"{review.comment}"</p>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState message="No reviews yet for this store." icon="⭐" />
        )}
      </div>
    </div>
  );
};

export default StorePage;
