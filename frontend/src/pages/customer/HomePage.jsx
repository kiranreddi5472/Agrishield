
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { showToast } from '../../utils/toast';
import './marketplace.css';
import heroVideo from '../../assets/videos/128734-742053565_medium.mp4';
const API_URL = 'http://localhost:8000/api';

import ProductCard from '../../components/marketplace/ProductCard';

const StoreCard = React.memo(({ store, navigate, isNearby }) => (
  <div className="store-card">
    <div style={{ position: 'relative' }}>
      <img src={store.banner || '/images/default-store.png'} alt="Store Banner" className="store-banner-thumb" loading="lazy" onError={(e) => { e.target.src = '/images/default-store.png'; }} />
      <img src={store.logo || '/images/default-store.png'} alt="Store Logo" className="store-card-logo" loading="lazy" onError={(e) => { e.target.src = '/images/default-store.png'; }} style={{ position: 'absolute', bottom: '-20px', left: '15px', border: '3px solid white', background: 'white' }} />
    </div>
    <div className="store-card-body" style={{ marginTop: '20px' }}>
      <h3 className="store-card-title">{store.name}</h3>
      <p style={{ margin: '0.2rem 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>👨‍🌾 {store.farmer_name || 'Farmer'}</p>
      
      <div className="store-card-meta" style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
        <span style={{ background: '#FEF3C7', color: '#D97706', padding: '2px 6px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold' }}>⭐ {store.store_rating || '0.0'} ({store.review_count || 0})</span>
        <span style={{ fontSize: '0.85rem' }}>📦 {store.product_count || 0} Products</span>
        {store.total_orders_delivered > 0 && <span style={{ fontSize: '0.85rem', color: 'var(--primary)' }}>✅ {store.total_orders_delivered}+ Delivered</span>}
      </div>
      
      <div style={{ marginTop: '0.5rem', fontSize: '0.85rem', fontWeight: 'bold' }}>
        {store.is_open ? <span style={{ color: 'var(--primary-green)' }}>🟢 Open</span> : <span style={{ color: 'var(--danger)' }}>🔴 Closed</span>}
        {store.open_time && store.close_time && <span style={{ marginLeft: '10px', color: 'var(--text-muted)', fontWeight: 'normal' }}>{store.open_time.substring(0,5)} - {store.close_time.substring(0,5)}</span>}
      </div>
      
      {isNearby && <div style={{color:'var(--primary-green)', fontWeight:'bold', marginTop:'0.5rem', fontSize:'0.85rem'}}>📍 {store.distance} km away</div>}
      
      <button className="btn-secondary" style={{ width: '100%', marginTop: '1rem' }} onClick={() => navigate(`/shop/store/${store.id}`)}>
        View Store
      </button>
    </div>
  </div>
));

const SkeletonGrid = ({ count = 4 }) => (
  <div className="store-grid">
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

const HomePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const globalSearch = searchParams.get('search') || '';

  const [stores, setStores] = useState([]);
  const [products, setProducts] = useState([]);
  const [nearbyStores, setNearbyStores] = useState(null);
  const [loading, setLoading] = useState(true);
  const [locationLoading, setLocationLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [carouselIndex, setCarouselIndex] = useState(0);
  const carouselImages = [
    '/images/banner-1.jpg',
    '/images/banner-2.jpg',
    '/images/banner-3.jpg'
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCarouselIndex((prev) => (prev + 1) % carouselImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [carouselImages.length]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      const headers = { Authorization: `Bearer ${localStorage.getItem('access_token')}` };
      
      const storesRes = await axios.get(`${API_URL}/marketplace/stores/`, { headers });
      setStores(storesRes.data || []);
      
      const productsRes = await axios.get(`${API_URL}/marketplace/products/`, { headers });
      setProducts(productsRes.data || []);
    } catch (err) {
      console.error("API Error", err);
      setError('Failed to fetch stores. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleGetNearbyStores = () => {
    if ("geolocation" in navigator) {
      setLocationLoading(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            const headers = { Authorization: `Bearer ${localStorage.getItem('access_token')}` };
            const res = await axios.get(`${API_URL}/marketplace/stores/nearby/?lat=${lat}&lng=${lng}&radius=10`, { headers });
            setNearbyStores(res.data);
          } catch (err) {
            console.error(err);
            showToast("Failed to fetch nearby stores.", 'error');
          } finally {
            setLocationLoading(false);
          }
        },
        (error) => {
          showToast("Error getting location: " + error.message, 'error');
          setLocationLoading(false);
        }
      );
    } else {
      showToast("Geolocation is not supported by your browser", 'error');
    }
  };

  // Filter stores based on search
  const filteredStores = useMemo(() => {
    return stores.filter(s => {
      return s.name?.toLowerCase().includes(globalSearch.toLowerCase()) || 
             s.description?.toLowerCase().includes(globalSearch.toLowerCase());
    });
  }, [stores, globalSearch]);

  const topStores = useMemo(() => {
    return filteredStores.sort((a, b) => (parseFloat(b.store_rating) || 0) - (parseFloat(a.store_rating) || 0)).slice(0, 4);
  }, [filteredStores]);

  const newStores = useMemo(() => {
    return [...filteredStores].reverse().slice(0, 4);
  }, [filteredStores]);

  const trendingProducts = useMemo(() => {
    return [...products].sort(() => 0.5 - Math.random()).slice(0, 5); // Simulated trending for now
  }, [products]);

  if (error) {
    return (
      <div style={{ padding: '2rem' }}>
        <EmptyState message={error} icon="⚠️" />
        <button className="btn-primary" onClick={fetchData} style={{ marginTop: '1rem', display: 'block', margin: '1rem auto' }}>Retry</button>
      </div>
    );
  }

  return (
    <div className="home-container" style={{display: 'block'}}>
      
      {/* Main Feed */}
      <div className="main-feed" style={{width: '100%'}}>
        {/* Hero Banner */}
        {/*<div className="hero-carousel">
          {carouselImages.map((img, idx) => (
            <div key={idx} className={`carousel-slide ${idx === carouselIndex ? 'active' : ''}`}>
              <img src={img} alt="Farm" className="carousel-image" loading="lazy" />
            </div>
          ))}*/}
          <div className="hero-carousel">
              {carouselImages.map((_, idx) => (
                <div
                  key={idx}
                  className={`carousel-slide ${idx === carouselIndex ? 'active' : ''}`}
                >
                  <video
                    className="carousel-image"
                    autoPlay
                    muted
                    loop
                    playsInline
                  >
                    <source src={heroVideo} type="video/mp4" />
                  </video>
                </div>
              ))}

          <div className="carousel-content">
            <h1>Fresh From Farm To Your Home</h1>
            <p>100% Organic produce delivered directly from local farmer stores.</p>
            <button className="btn-primary" onClick={() => window.scrollTo({ top: 500, behavior: 'smooth' })}>
              Browse Stores
            </button>
          </div>
        </div>

        {globalSearch && (
          <h2 className="section-title" style={{marginBottom: '2rem'}}>Search Results for Stores: "{globalSearch}"</h2>
        )}

        {/* Nearby Stores */}
        <div className="section-header" style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
          <h2 className="section-title">Nearby Stores</h2>
          <button className="btn-primary" onClick={handleGetNearbyStores} disabled={locationLoading}>
            {locationLoading ? 'Locating...' : '📍 Use My Location'}
          </button>
        </div>
        {nearbyStores !== null ? (
          nearbyStores.length > 0 ? (
            <div className="store-grid" style={{marginBottom: '2rem'}}>
              {nearbyStores.map(store => (
                <StoreCard key={`nearby-${store.id}`} store={store} navigate={navigate} isNearby={true} />
              ))}
            </div>
          ) : <EmptyState message="No stores available." icon="🏪" />
        ) : (
          <div style={{padding:'2rem', textAlign:'center', color:'#666', marginBottom:'2rem', border:'1px dashed #ddd', borderRadius:'8px', backgroundColor: 'var(--glass-bg)'}}>
            Click "Use My Location" to find stores near you.
          </div>
        )}

        {/* Trending Products */}
        <div className="section-header">
          <h2 className="section-title">Trending Products 🔥</h2>
        </div>
        {loading ? <SkeletonGrid count={5} /> : 
          trendingProducts.length > 0 ? (
            <div className="store-grid" style={{marginBottom: '3rem'}}>
              {trendingProducts.map(product => (
                <ProductCard key={`trend-${product.id}`} product={product} />
              ))}
            </div>
          ) : <EmptyState message="No trending products right now." icon="📦" />
        }

        {/* Top Rated Farmers / Stores */}
        <div className="section-header">
          <h2 className="section-title">Top Rated Farmers ⭐</h2>
        </div>
        {loading ? <SkeletonGrid count={4} /> : 
          topStores.length > 0 ? (
            <div className="store-grid" style={{marginBottom: '3rem'}}>
              {topStores.map(store => (
                <StoreCard key={`top-${store.id}`} store={store} navigate={navigate} />
              ))}
            </div>
          ) : <EmptyState message="No stores available" icon="🏪" />
        }

        {/* Newly Added Stores */}
        <div className="section-header">
          <h2 className="section-title">Newly Added Stores 🚀</h2>
        </div>
        {loading ? <SkeletonGrid count={4} /> : 
          newStores.length > 0 ? (
            <div className="store-grid" style={{marginBottom: '3rem'}}>
              {newStores.map(store => (
                <StoreCard key={`new-${store.id}`} store={store} navigate={navigate} />
              ))}
            </div>
          ) : <EmptyState message="No stores available." icon="🏪" />
        }

      </div>
    </div>
  );
};

export default HomePage;
