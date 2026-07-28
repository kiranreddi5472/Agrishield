import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './marketplace.css';

import ProductCard from '../../components/marketplace/ProductCard';

const API_URL = 'http://localhost:8000/api';

const SkeletonDetail = () => (
  <div className="detail-container">
    <div className="detail-grid">
      <div className="skeleton" style={{ height: '400px', borderRadius: '12px' }}></div>
      <div>
        <div className="skeleton skeleton-text" style={{ width: '80%', height: '40px', marginBottom: '20px' }}></div>
        <div className="skeleton skeleton-text" style={{ width: '40%' }}></div>
        <div className="skeleton skeleton-text" style={{ width: '30%' }}></div>
        <div className="skeleton skeleton-text" style={{ width: '100%', height: '100px', marginTop: '20px' }}></div>
        <div className="skeleton skeleton-text" style={{ width: '50%', height: '50px', marginTop: '30px' }}></div>
      </div>
    </div>
  </div>
);

const EmptyState = ({ message }) => (
  <div className="empty-state">
    <div className="empty-state-icon">🚫</div>
    <h3>{message}</h3>
    <button className="btn-secondary" style={{marginTop: '1rem'}} onClick={() => window.history.back()}>Go Back</button>
  </div>
);

const ProductPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [storeDetails, setStoreDetails] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError('');
        const headers = { Authorization: `Bearer ${localStorage.getItem('access_token')}` };
        
        const res = await axios.get(`${API_URL}/marketplace/products/${id}/`, { headers });
        const pData = res.data;
        setProduct(pData);

        if (pData.store) {
          const storeId = typeof pData.store === 'object' ? pData.store.id : pData.store;
          const [storeRes, simRes] = await Promise.all([
              axios.get(`${API_URL}/marketplace/stores/${storeId}/`, { headers }),
              axios.get(`${API_URL}/marketplace/products/?store=${storeId}`, { headers })
          ]);
          setStoreDetails(storeRes.data);
          setSimilarProducts(simRes.data.filter(p => p.id !== pData.id).slice(0, 4));
        }
      } catch (err) {
        console.error("Error fetching product", err);
        setError('Product not found or currently unavailable.');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    const cart = JSON.parse(localStorage.getItem('agrishield_cart') || '[]');
    if (cart.length > 0) {
        const existingStoreId = cart[0].product.store.id || cart[0].product.store;
        const newStoreId = product.store.id || product.store;
        if (existingStoreId !== newStoreId) {
            const confirmClear = window.confirm("Your cart contains items from another store. Clear cart and add this item?");
            if (!confirmClear) return;
            localStorage.setItem('agrishield_cart', JSON.stringify([]));
            cart.length = 0;
        }
    }
    
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({ product, quantity });
    }
    localStorage.setItem('agrishield_cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated'));
    
    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.innerText = '🛒 Added to Cart';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  };

  const handleAddToWishlist = async () => {
    try {
      const headers = { Authorization: `Bearer ${localStorage.getItem('access_token')}` };
      await axios.post(`${API_URL}/marketplace/wishlists/`, { product: product.id }, { headers });
      const toast = document.createElement('div');
      toast.className = 'toast-notification';
      toast.innerText = '❤️ Added to Wishlist';
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 3000);
    } catch (error) {
      console.error("Error adding to wishlist", error);
      alert('Could not add to Wishlist. Maybe it is already there.');
    }
  };

  if (loading) return <SkeletonDetail />;
  if (error || !product) return <div style={{padding: '2rem'}}><EmptyState message={error || "Product not found"} /></div>;

  return (
    <div className="detail-container">
      <div className="detail-grid">
        {/* Left: Image Gallery */}
        <div className="detail-image-wrapper">
          <img src={product.image || '/images/default-product.jpg'} alt={product.name} className="detail-image" loading="lazy" onError={(e) => { e.target.src = '/images/default-product.jpg'; }} />
        </div>

        {/* Right: Info */}
        <div className="detail-info">
          <h1>{product.name}</h1>
          <p className="detail-price">₹{parseFloat(product.price).toFixed(2)}</p>
          
          <div style={{ marginBottom: '1rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ background: 'var(--bg-secondary)', padding: '0.5rem 1rem', borderRadius: '8px', fontWeight: 'bold' }}>
              Unit: {product.quantity} {product.unit}
            </span>
            <span style={{ color: product.quantity > 0 ? (product.quantity <= 10 ? 'orange' : 'var(--primary-green)') : 'var(--danger)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {product.quantity > 0 ? (
                  product.quantity <= 10 ? 
                  <>🟡 Low Stock <span style={{ color: 'var(--text-muted)', fontWeight: 'normal', fontSize: '0.9rem' }}>({product.quantity} left)</span></>
                  :
                  <>🟢 In Stock <span style={{ color: 'var(--text-muted)', fontWeight: 'normal', fontSize: '0.9rem' }}>({product.quantity} available)</span></>
              ) : '🔴 Out of Stock'}
            </span>
          </div>
          
          <div style={{ background: '#F0F9FF', border: '1px solid #BAE6FD', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', color: '#0369A1', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold' }}>
            <span style={{ fontSize: '1.2rem' }}>⚡</span> Estimated Delivery: 30–45 Minutes
          </div>

          <div style={{ margin: '1.5rem 0' }}>
            <h3 style={{ marginBottom: '0.5rem' }}>Description</h3>
            <p style={{ lineHeight: '1.6', color: 'var(--text-gray)' }}>
              {product.description || 'No description provided.'}
            </p>
          </div>
          
          {storeDetails && (
              <div style={{ padding: '1rem', border: '1px solid #eee', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', cursor: 'pointer', background: 'var(--glass-bg)' }} onClick={() => navigate(`/shop/stores/${storeDetails.id}`)}>
                  <img src={storeDetails.logo || '/images/default-store.png'} alt="Store Logo" style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }} onError={(e) => { e.target.src = '/images/default-store.png'; }} />
                  <div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Sold by</div>
                      <div style={{ fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--primary-green)' }}>{storeDetails.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>⭐ {storeDetails.store_rating || 'N/A'} • 👨‍🌾 {storeDetails.farmer_name || 'Farmer'}</div>
                  </div>
              </div>
          )}
          
          <div style={{ margin: '2rem 0' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Quantity</label>
            <div className="quantity-selector">
              <button className="quantity-btn" onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
              <span style={{ fontSize: '1.2rem', fontWeight: 'bold', width: '40px', textAlign: 'center' }}>{quantity}</span>
              <button className="quantity-btn" onClick={() => setQuantity(Math.min(product.quantity || 99, quantity + 1))}>+</button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button className="btn-primary" style={{ flex: 1, fontSize: '1.1rem', padding: '1rem' }} onClick={handleAddToCart} disabled={product.quantity <= 0}>
              🛒 Add to Cart
            </button>
            <button className="btn-secondary" style={{ flex: 1, fontSize: '1.1rem', padding: '1rem' }} onClick={handleAddToWishlist}>
              ❤️ Add to Wishlist
            </button>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '4rem', borderTop: '2px solid var(--border-color)', paddingTop: '2rem' }}>
        <h2 className="section-title">Customer Reviews</h2>
        <div className="empty-state" style={{ padding: '2rem', marginTop: '1rem' }}>
          <div className="empty-state-icon">⭐</div>
          <h3>No reviews yet for this product.</h3>
          <p style={{ color: 'var(--text-muted)' }}>Buy this product and be the first to review it!</p>
        </div>
      </div>
      
      {similarProducts.length > 0 && (
          <div style={{ marginTop: '4rem', borderTop: '2px solid var(--border-color)', paddingTop: '2rem' }}>
            <h2 className="section-title">More products from this store</h2>
            <div className="product-grid" style={{ marginTop: '2rem' }}>
              {similarProducts.map(p => (
                  <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
      )}
    </div>
  );
};

export default ProductPage;
