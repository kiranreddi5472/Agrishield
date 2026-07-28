import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { reverseGeocode } from '../../utils/geocode';
import { showToast } from '../../utils/toast';
import './marketplace.css';

const API_URL = 'http://localhost:8000/api';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  
  // Checkout States
  const [activeStep, setActiveStep] = useState(1);
  const [deliveryData, setDeliveryData] = useState({
    fullName: '', mobile: '', addressLine: '', city: '', state: '', pincode: '', lat: '', lng: ''
  });
  const [locationLoading, setLocationLoading] = useState(false);
  
  const [paymentMethod, setPaymentMethod] = useState('COD'); // 'COD', 'UPI', 'CARD'
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  
  const [orderSuccess, setOrderSuccess] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('access_token')) {
      navigate('/login');
      return;
    }
    const stored = JSON.parse(localStorage.getItem('agrishield_cart') || '[]');
    if (stored.length === 0) {
        navigate('/shop/cart');
        return;
    }
    setCartItems(stored);
  }, [navigate]);

  const totalAmount = cartItems.reduce((sum, item) => sum + (parseFloat(item.product.price) * item.quantity), 0);
  const deliveryCharge = totalAmount > 0 && totalAmount < 500 ? 50 : 0;
  const gst = totalAmount * 0.05;
  const finalTotal = totalAmount + deliveryCharge + gst;

  const handleGetLocation = () => {
    if ("geolocation" in navigator) {
        setLocationLoading(true);
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const lat = position.coords.latitude.toFixed(6);
                const lng = position.coords.longitude.toFixed(6);
                
                const geoData = await reverseGeocode(lat, lng);
                
                if (geoData.rawAddress) {
                    setDeliveryData({
                        ...deliveryData,
                        lat,
                        lng,
                        addressLine: geoData.rawAddress.road || geoData.rawAddress.suburb || geoData.formattedAddress,
                        city: geoData.rawAddress.city || geoData.rawAddress.county || '',
                        state: geoData.rawAddress.state || '',
                        pincode: geoData.rawAddress.postcode || ''
                    });
                }
                setLocationLoading(false);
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

  const handlePlaceOrder = async () => {
    try {
      const headers = { Authorization: `Bearer ${localStorage.getItem('access_token')}` };
      const fullAddress = `${deliveryData.addressLine}, ${deliveryData.city}, ${deliveryData.state} - ${deliveryData.pincode}`;
      
      const payload = {
        store: cartItems[0]?.product?.store.id || cartItems[0]?.product?.store,
        total_amount: finalTotal,
        status: 'PENDING',
        delivery_name: deliveryData.fullName,
        delivery_phone: deliveryData.mobile,
        delivery_address: fullAddress,
        latitude: deliveryData.lat || null,
        longitude: deliveryData.lng || null,
        payment_method: paymentMethod,
        delivery_instructions: deliveryInstructions,
        items: cartItems?.map(item => ({ product_id: item.product.id, quantity: item.quantity }))
      };
      
      await axios.post(`${API_URL}/marketplace/orders/`, payload, { headers });
      localStorage.removeItem('agrishield_cart');
      window.dispatchEvent(new Event('cartUpdated'));
      setCartItems([]);
      setOrderSuccess(true);
    } catch (error) {
      console.error("Checkout failed", error);
      
      let errMsg = 'Checkout failed. Please try again.';
      if (error.response?.data) {
        if (Array.isArray(error.response.data) && error.response.data.length > 0) {
            errMsg = error.response.data[0];
        } else if (error.response.data.error) {
            errMsg = error.response.data.error;
        } else if (typeof error.response.data === 'string') {
            errMsg = error.response.data;
        }
      }
      showToast(errMsg, 'error');
    }
  };

  if (orderSuccess) {
      return (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', maxWidth: '600px', margin: '0 auto' }}>
              <div style={{ width: '100px', height: '100px', background: 'var(--primary-green)', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem auto', fontSize: '3rem' }}>
                  ✓
              </div>
              <h1 style={{ marginBottom: '1rem' }}>Order Placed Successfully!</h1>
              <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '1.1rem' }}>
                  Thank you for shopping at AgriShield Market. Your order has been placed and is waiting for the farmer to accept it.
              </p>
              <button className="btn-primary" onClick={() => navigate('/shop/orders')} style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>
                  Track Your Order
              </button>
          </div>
      );
  }

  return (
    <div className="cart-page-container">
      <h1 className="section-title">Checkout</h1>
      
      <div className="cart-layout">
        {/* Left Column: Form Steps */}
        <div className="cart-items-column">
          
          {/* Step 1: Address */}
          <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem', opacity: activeStep === 1 ? 1 : 0.6, pointerEvents: activeStep === 1 ? 'auto' : 'none' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ background: 'var(--primary)', color: 'white', width: '30px', height: '30px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>1</div>
                  Delivery Address
              </h3>
              {activeStep === 1 && (
                  <button type="button" onClick={handleGetLocation} disabled={locationLoading} className="btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                    {locationLoading ? 'Locating...' : '📍 Use Current Location'}
                  </button>
              )}
            </div>
            
            <form onSubmit={(e) => { e.preventDefault(); setActiveStep(2); }}>
                <div className="checkout-form-grid">
                  <input type="text" placeholder="Full Name" required value={deliveryData.fullName} onChange={e => setDeliveryData({...deliveryData, fullName: e.target.value})} className="form-input"/>
                  <input type="text" placeholder="Mobile Number" required value={deliveryData.mobile} onChange={e => setDeliveryData({...deliveryData, mobile: e.target.value})} className="form-input"/>
                  <input type="text" placeholder="House No / Street / Area" required value={deliveryData.addressLine} onChange={e => setDeliveryData({...deliveryData, addressLine: e.target.value})} className="form-input full-width"/>
                  
                  <input type="text" placeholder="City" required value={deliveryData.city} onChange={e => setDeliveryData({...deliveryData, city: e.target.value})} className="form-input"/>
                  <input type="text" placeholder="State" required value={deliveryData.state} onChange={e => setDeliveryData({...deliveryData, state: e.target.value})} className="form-input"/>
                  <input type="text" placeholder="Pincode" required value={deliveryData.pincode} onChange={e => setDeliveryData({...deliveryData, pincode: e.target.value})} className="form-input"/>
                </div>
                
                {activeStep === 1 && (
                    <button type="submit" className="btn-primary" style={{ marginTop: '1.5rem', width: '100%' }}>Continue to Payment</button>
                )}
            </form>
            {activeStep > 1 && (
                <button className="btn-secondary" style={{ marginTop: '1rem', background: 'transparent', border: 'none', color: 'var(--primary)', padding: 0 }} onClick={() => setActiveStep(1)}>
                    Edit Address
                </button>
            )}
          </div>
          
          {/* Step 2: Payment & Final Details */}
          <div className="glass-card" style={{ padding: '1.5rem', opacity: activeStep === 2 ? 1 : 0.6, pointerEvents: activeStep === 2 ? 'auto' : 'none' }}>
            <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ background: activeStep === 2 ? 'var(--primary)' : '#ccc', color: 'white', width: '30px', height: '30px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>2</div>
                  Payment & Delivery Options
            </h3>
            
            <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.5rem' }}>Payment Method</label>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <label style={{ flex: 1, padding: '1rem', border: paymentMethod === 'COD' ? '2px solid var(--primary)' : '1px solid var(--border-color)', borderRadius: '8px', cursor: 'pointer', background: paymentMethod === 'COD' ? 'var(--bg-secondary)' : 'white' }}>
                        <input type="radio" name="payment" value="COD" checked={paymentMethod === 'COD'} onChange={(e) => setPaymentMethod(e.target.value)} style={{ display: 'none' }} />
                        <div style={{ fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '0.2rem' }}>💵 Cash on Delivery</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Pay when you receive the order</div>
                    </label>
                    <label style={{ flex: 1, padding: '1rem', border: paymentMethod === 'UPI' ? '2px solid var(--primary)' : '1px solid var(--border-color)', borderRadius: '8px', cursor: 'pointer', background: paymentMethod === 'UPI' ? 'var(--bg-secondary)' : 'white', opacity: 0.5 }}>
                        <input type="radio" name="payment" value="UPI" checked={paymentMethod === 'UPI'} onChange={() => {}} disabled style={{ display: 'none' }} />
                        <div style={{ fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '0.2rem' }}>📱 UPI (Coming Soon)</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Pay via PhonePe, GPay, etc.</div>
                    </label>
                </div>
            </div>
            
            <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.5rem' }}>Delivery Instructions (Optional)</label>
                <textarea 
                    placeholder="E.g., Please leave the package with the security guard." 
                    className="form-input" 
                    style={{ width: '100%', minHeight: '80px', resize: 'vertical' }}
                    value={deliveryInstructions}
                    onChange={(e) => setDeliveryInstructions(e.target.value)}
                />
            </div>
            
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div className="checkout-column">
          <div className="glass-card summary-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>Order Summary</h3>
            
            <div style={{ marginBottom: '1rem', maxHeight: '200px', overflowY: 'auto' }}>
                {cartItems.map((item, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                        <span>{item.quantity}x {item.product.name}</span>
                        <span>₹{(parseFloat(item.product.price) * item.quantity).toFixed(2)}</span>
                    </div>
                ))}
            </div>
            
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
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
            </div>
            
            <button 
                type="button" 
                className="btn-primary place-order-btn" 
                disabled={activeStep !== 2}
                onClick={handlePlaceOrder}
            >
              Confirm Order (₹{finalTotal.toFixed(2)})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
