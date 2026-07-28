import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { showToast } from '../../utils/toast';
import './marketplace.css';

const API_URL = 'http://localhost:8000/api';

import { EmptyOrders } from '../../components/marketplace/EmptyStates';

const SkeletonGrid = ({ count = 3 }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="skeleton" style={{ height: '150px', borderRadius: '12px' }}></div>
    ))}
  </div>
);

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modals state
  const [showComplaintModal, setShowComplaintModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  
  const [complaintData, setComplaintData] = useState({ title: '', description: '' });
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
  
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('access_token')) {
      navigate('/login');
      return;
    }
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError('');
        const headers = { Authorization: `Bearer ${localStorage.getItem('access_token')}` };
        const res = await axios.get(`${API_URL}/marketplace/orders/`, { headers });
        setOrders(res.data || []);
      } catch (err) {
        console.error("Error fetching orders", err);
        setError('Failed to load orders.');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getTimelineSteps = (status) => {
    const steps = ['PENDING', 'ACCEPTED', 'PACKED', 'SHIPPED', 'DELIVERED'];
    // For Swiggy like: Order Placed -> Accepted -> Packed -> Out for Delivery -> Delivered
    const displaySteps = ['Order Placed', 'Accepted', 'Packed', 'Out for Delivery', 'Delivered'];
    
    let currentIndex = steps.indexOf(status);
    if (status === 'CANCELLED') currentIndex = -1;
    
    return displaySteps.map((s, i) => ({ 
        label: s, 
        active: i <= currentIndex || status === 'DELIVERED' 
    }));
  };

  const handleComplaintSubmit = async (e) => {
      e.preventDefault();
      try {
          const headers = { Authorization: `Bearer ${localStorage.getItem('access_token')}` };
          await axios.post(`${API_URL}/marketplace/complaints/`, {
              order: selectedOrder.id,
              title: complaintData.title,
              description: complaintData.description
          }, { headers });
          
          showToast("Complaint registered successfully. Support will contact you.");
          setShowComplaintModal(false);
          setComplaintData({ title: '', description: '' });
      } catch (err) {
          showToast("Failed to register complaint.", 'error');
      }
  };

  const handleReviewSubmit = async (e) => {
      e.preventDefault();
      try {
          const headers = { Authorization: `Bearer ${localStorage.getItem('access_token')}` };
          await axios.post(`${API_URL}/marketplace/reviews/`, {
              product: selectedProduct.id,
              store: selectedOrder.store,
              rating: reviewData.rating,
              comment: reviewData.comment
          }, { headers });
          
          showToast("Review submitted!");
          setShowReviewModal(false);
          setReviewData({ rating: 5, comment: '' });
      } catch (err) {
          showToast("Failed to submit review.", 'error');
      }
  };

  if (loading) return <div style={{ padding: '2rem' }}><h1 className="section-title">My Orders</h1><SkeletonGrid count={3} /></div>;

  if (error || orders.length === 0) {
    return (
      <div style={{ padding: '2rem' }}>
        <h1 className="section-title">My Orders</h1>
        <EmptyOrders />
      </div>
    );
  }

  return (
    <div>
      <h1 className="section-title">My Orders</h1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {orders.map(order => {
          const timelineSteps = getTimelineSteps(order.status);
          return (
            <div key={order.id} className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1rem' }}>
                <div>
                  <h3 style={{ margin: 0 }}>Order #{order.id}</h3>
                  <p style={{ margin: '0.5rem 0 0 0', color: 'var(--text-gray)' }}>Placed on: {new Date(order.created_at).toLocaleDateString()}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <h3 style={{ margin: 0, color: 'var(--primary-green)' }}>₹{parseFloat(order.total_amount).toFixed(2)}</h3>
                  <span style={{ fontWeight: 'bold', color: order.status === 'DELIVERED' ? 'green' : 'orange' }}>{order.status}</span>
                </div>
              </div>

              <div className="timeline">
                {order.status === 'CANCELLED' ? (
                    <div style={{ color: 'var(--danger)', fontWeight: 'bold', padding: '1rem', textAlign: 'center', background: '#FEE2E2', borderRadius: '8px' }}>
                        Order Cancelled
                    </div>
                ) : (
                    timelineSteps.map((step, index) => (
                      <div key={index} className={`timeline-step ${step.active ? 'active' : ''}`}>
                        {step.active && <span style={{ color: 'white' }}>✓</span>}
                        <div className="timeline-step-label">{step.label}</div>
                      </div>
                    ))
                )}
              </div>

              {order.items && order.items.length > 0 && (
                <div style={{ marginTop: '2rem' }}>
                  <h4>Items</h4>
                  {order.items.map(item => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', alignItems: 'center' }}>
                      <span>{item.quantity}x {item.product_name}</span>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                          <span>₹{parseFloat(item.price).toFixed(2)}</span>
                          {order.status === 'DELIVERED' && (
                              <button className="btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }} onClick={() => {
                                  setSelectedProduct(item);
                                  setSelectedOrder(order);
                                  setShowReviewModal(true);
                              }}>Rate Product</button>
                          )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {order.status === 'DELIVERED' && (
                  <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px dashed var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ color: 'var(--text-muted)' }}>Need help with this order?</div>
                      <button className="btn-secondary" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }} onClick={() => {
                          setSelectedOrder(order);
                          setShowComplaintModal(true);
                      }}>
                          Report Issue
                      </button>
                  </div>
              )}
            </div>
          );
        })}
      </div>
      
      {/* Complaint Modal */}
      {showComplaintModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
              <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', width: '90%', maxWidth: '500px' }}>
                  <h3>Report Issue for Order #{selectedOrder?.id}</h3>
                  <form onSubmit={handleComplaintSubmit}>
                      <input type="text" className="form-input" placeholder="Issue Title (e.g. Missing Item)" required value={complaintData.title} onChange={e => setComplaintData({...complaintData, title: e.target.value})} />
                      <textarea className="form-input" placeholder="Describe the issue..." rows="4" required value={complaintData.description} onChange={e => setComplaintData({...complaintData, description: e.target.value})}></textarea>
                      <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                          <button type="submit" className="btn-primary" style={{ flex: 1, background: 'var(--danger)' }}>Submit Issue</button>
                          <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setShowComplaintModal(false)}>Cancel</button>
                      </div>
                  </form>
              </div>
          </div>
      )}
      
      {/* Review Modal */}
      {showReviewModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
              <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', width: '90%', maxWidth: '500px' }}>
                  <h3>Review: {selectedProduct?.product_name}</h3>
                  <form onSubmit={handleReviewSubmit}>
                      <div style={{ marginBottom: '1rem' }}>
                          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Rating</label>
                          <select className="form-input" value={reviewData.rating} onChange={e => setReviewData({...reviewData, rating: e.target.value})}>
                              <option value="5">⭐⭐⭐⭐⭐ (5/5)</option>
                              <option value="4">⭐⭐⭐⭐ (4/5)</option>
                              <option value="3">⭐⭐⭐ (3/5)</option>
                              <option value="2">⭐⭐ (2/5)</option>
                              <option value="1">⭐ (1/5)</option>
                          </select>
                      </div>
                      <textarea className="form-input" placeholder="Write your review here..." rows="4" required value={reviewData.comment} onChange={e => setReviewData({...reviewData, comment: e.target.value})}></textarea>
                      <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                          <button type="submit" className="btn-primary" style={{ flex: 1 }}>Submit Review</button>
                          <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setShowReviewModal(false)}>Cancel</button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default OrdersPage;
