import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaStar, FaQuoteLeft, FaRegStar } from 'react-icons/fa';

const API_URL = 'http://localhost:8000/api';

const CustomerReviews = ({ store }) => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReviews = async () => {
            if (!store) {
                setLoading(false);
                return;
            }
            try {
                const token = localStorage.getItem('access_token');
                const res = await axios.get(`${API_URL}/marketplace/reviews/?store=${store.id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setReviews(res.data);
                setLoading(false);
            } catch (err) {
                setLoading(false);
            }
        };
        fetchReviews();
    }, [store]);

    if (loading) return (
        <div className="glass-card" style={{ height: '300px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div className="skeleton skeleton-circle"></div>
        </div>
    );

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <h2 className="card-title" style={{ fontSize: '1.8rem', margin: 0 }}><FaStar style={{color: 'var(--warning)'}}/> Customer Feedback</h2>
                <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 0 0' }}>See what customers are saying about your farm's products.</p>
            </div>
            
            <div className="grid-auto">
                {reviews.length === 0 ? (
                    <div className="glass-card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem 2rem' }}>
                        <div style={{ fontSize: '3rem', color: '#E2E8F0', marginBottom: '1rem' }}>⭐</div>
                        <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-main)' }}>No reviews yet</h3>
                        <p style={{ color: 'var(--text-muted)' }}>Deliver great fresh products to start receiving 5-star ratings!</p>
                    </div>
                ) : (
                    reviews.map(review => (
                        <div key={review.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}>
                            <FaQuoteLeft style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', color: '#F1F5F9', fontSize: '3rem', zIndex: 0 }} />
                            
                            <div style={{ display: 'flex', gap: '0.2rem', color: '#F59E0B', fontSize: '1.2rem', marginBottom: '1rem', position: 'relative', zIndex: 1 }}>
                                {[1, 2, 3, 4, 5].map((star) => (
                                    star <= review.rating ? <FaStar key={star} /> : <FaRegStar key={star} style={{ color: '#E2E8F0' }} />
                                ))}
                            </div>
                            
                            <p style={{ color: 'var(--text-main)', fontSize: '1rem', fontStyle: 'italic', lineHeight: '1.6', flex: 1, position: 'relative', zIndex: 1 }}>
                                "{review.comment}"
                            </p>
                            
                            <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <strong style={{ fontSize: '0.9rem', color: 'var(--primary)' }}>Customer #{review.customer}</strong>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                                    {new Date(review.created_at).toLocaleDateString()}
                                </span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default CustomerReviews;
