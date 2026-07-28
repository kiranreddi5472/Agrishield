import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import ProductCard from '../../components/marketplace/ProductCard';
import { EmptyWishlist } from '../../components/marketplace/EmptyStates';
import { showToast } from '../../utils/toast';
import './marketplace.css';

const API_URL = 'http://localhost:8000/api';

const SkeletonGrid = ({ count = 4 }) => (
  <div className="product-grid">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="skeleton skeleton-card"></div>
    ))}
  </div>
);

const WishlistPage = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('access_token')) {
      navigate('/login');
      return;
    }
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      setLoading(true);
      setError('');
      const headers = { Authorization: `Bearer ${localStorage.getItem('access_token')}` };
      const res = await axios.get(`${API_URL}/marketplace/wishlists/`, { headers });
      setWishlist(res.data || []);
    } catch (err) {
      console.error("Error fetching wishlist", err);
      setError('Failed to load wishlist.');
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (id) => {
    try {
      const headers = { Authorization: `Bearer ${localStorage.getItem('access_token')}` };
      await axios.delete(`${API_URL}/marketplace/wishlists/${id}/`, { headers });
      setWishlist(wishlist.filter(w => w.id !== id));
      showToast('Removed from Wishlist', 'success');
    } catch (err) {
      showToast('Failed to remove item', 'error');
    }
  };

  if (loading) return <div style={{ padding: '2rem' }}><h1 className="section-title">My Wishlist</h1><SkeletonGrid count={4} /></div>;

  if (error || wishlist.length === 0) {
    return (
      <div style={{ padding: '2rem' }}>
        <h1 className="section-title">My Wishlist</h1>
        <EmptyWishlist />
        <button className="btn-primary" onClick={() => navigate('/shop')} style={{ marginTop: '1rem', display: 'block', margin: '1rem auto' }}>
          Explore Products
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="section-title">My Wishlist</h1>
      <div className="product-grid">
        {wishlist.map(item => {
          const product = item.product_details;
          if (!product) return null;
          return (
            <div key={item.id} className="glass-card product-card">
              <div className="product-image-container">
                <img src={product.image || '/images/default-product.jpg'} alt={product.name} className="product-image" loading="lazy" onError={(e) => { e.target.src = '/images/default-product.jpg'; }} />
                <button className="wishlist-btn active" onClick={() => removeFromWishlist(item.id)}>
                  ❤️
                </button>
              </div>
              <div className="product-details" onClick={() => navigate(`/shop/product/${product.id}`)} style={{cursor: 'pointer'}}>
                <h3 className="product-title">{product.name}</h3>
                <div className="product-meta">
                  <span className="product-quantity-tag">{product.quantity} {product.unit}</span>
                </div>
                <div className="product-bottom">
                  <p className="product-price">₹{parseFloat(product.price).toFixed(2)}</p>
                  <button className="btn-primary" onClick={(e) => { 
                    e.stopPropagation(); 
                    navigate(`/shop/product/${product.id}`); 
                  }}>
                    View
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WishlistPage;
