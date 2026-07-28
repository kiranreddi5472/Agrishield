import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { reverseGeocode } from '../../utils/geocode';
import './marketplace.css';

const API_URL = 'http://localhost:8000/api';

const EmptyState = ({ message, icon = "📦" }) => (
  <div className="empty-state">
    <div className="empty-state-icon">{icon}</div>
    <h3>{message}</h3>
  </div>
);

import { EmptyCart } from '../../components/marketplace/EmptyStates';

const CartPage = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    if (!localStorage.getItem('access_token')) {
      navigate('/login');
      return;
    }
    const stored = JSON.parse(localStorage.getItem('agrishield_cart') || '[]');
    setCartItems(stored);
  }, [navigate]);

  const updateQuantity = (index, delta) => {
    const newItems = [...cartItems];
    const newQty = newItems[index].quantity + delta;
    
    if (newQty > newItems[index].product.quantity) {
      alert(`Only ${newItems[index].product.quantity} ${newItems[index].product.unit || 'units'} available in stock.`);
      return;
    }
    
    newItems[index].quantity = Math.max(1, newQty);
    setCartItems(newItems);
    localStorage.setItem('agrishield_cart', JSON.stringify(newItems));
  };

  const removeItem = (index) => {
    const newItems = cartItems.filter((_, i) => i !== index);
    setCartItems(newItems);
    localStorage.setItem('agrishield_cart', JSON.stringify(newItems));
  };

  const totalAmount = cartItems.reduce((sum, item) => sum + (parseFloat(item.product.price) * item.quantity), 0);
  const deliveryCharge = totalAmount > 0 && totalAmount < 500 ? 50 : 0;
  const gst = totalAmount * 0.05; // 5% GST
  const finalTotal = totalAmount + deliveryCharge + gst;

  const handleCheckoutClick = () => {
    navigate('/shop/checkout');
  };

  if (cartItems.length === 0) {
    return (
      <div style={{ padding: '2rem' }}>
        <EmptyCart />
      </div>
    );
  }

  return (
    <div className="cart-page-container">
      <h1 className="section-title">Shopping Cart</h1>
      
      <div className="cart-layout">
        {/* Left Column: Cart Items */}
        <div className="cart-items-column">
          <div className="glass-card" style={{ padding: '0' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
              <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Items in your Cart ({cartItems.length})</h2>
            </div>
            
            <div className="cart-item-list">
              {cartItems?.map((item, index) => {
                const itemTotal = parseFloat(item.product.price) * item.quantity;
                return (
                  <div key={index} className="cart-row">
                    <div className="cart-item-image-wrapper">
                      <img src={item.product.image || '/images/default-product.jpg'} alt={item.product.name} className="cart-row-image" loading="lazy" onError={(e) => { e.target.src = '/images/default-product.jpg'; }} />
                    </div>
                    
                    <div className="cart-row-details">
                      <div className="cart-row-header">
                        <h3 className="cart-product-title">{item.product.name}</h3>
                        <div className="cart-item-price">₹{itemTotal.toFixed(2)}</div>
                      </div>
                      
                      <div className="cart-product-store">Sold by: {item.product.store_name || 'Farm Store'}</div>
                      <div className="cart-product-unitPrice">₹{parseFloat(item.product.price).toFixed(2)} / {item.product.unit}</div>
                      
                      <div className="cart-row-actions">
                        <div className="quantity-control-group">
                          <button type="button" className="qty-btn" onClick={() => updateQuantity(index, -1)}>-</button>
                          <span className="qty-display">{item.quantity}</span>
                          <button type="button" className="qty-btn" onClick={() => updateQuantity(index, 1)}>+</button>
                        </div>
                        <button type="button" className="remove-item-btn" onClick={() => removeItem(index)}>
                          🗑️ Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Checkout & Summary */}
        <div className="checkout-column">
          <div className="glass-card summary-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>Order Summary</h3>
            
            <div className="summary-row">
              <span>Items Subtotal:</span>
              <strong>₹{totalAmount.toFixed(2)}</strong>
            </div>
            <div className="summary-row text-muted">
              <span>Delivery Fee:</span>
              <strong>{deliveryCharge > 0 ? `₹${deliveryCharge.toFixed(2)}` : 'FREE'}</strong>
            </div>
            <div className="summary-row text-muted">
              <span>GST (5%):</span>
              <strong>₹{gst.toFixed(2)}</strong>
            </div>
            
            <div className="summary-total-row">
              <span>Order Total:</span>
              <span className="total-amount">₹{finalTotal.toFixed(2)}</span>
            </div>
            
            <button className="btn-primary place-order-btn" onClick={handleCheckoutClick}>
              Proceed to Checkout
            </button>
            <button className="btn-secondary" style={{ width: '100%', marginTop: '1rem', padding: '0.75rem' }} onClick={() => navigate('/shop')}>
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
