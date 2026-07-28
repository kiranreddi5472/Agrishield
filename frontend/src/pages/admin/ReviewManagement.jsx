import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL, getToken, AdminStyles } from './utils';

const ReviewManagement = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchReviews = async () => {
        try {
            const res = await axios.get(`${API_URL}/marketplace/reviews/`, getToken());
            setReviews(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    const deleteReview = async (id) => {
        if (!window.confirm("Are you sure you want to delete this review?")) return;
        try {
            await axios.delete(`${API_URL}/marketplace/reviews/${id}/`, getToken());
            fetchReviews();
        } catch (err) {
            alert('Failed to delete review');
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div style={AdminStyles.pageContainer}>
            <h1 style={AdminStyles.header}>Review Management</h1>
            <div style={AdminStyles.card}>
                <table style={AdminStyles.table}>
                    <thead>
                        <tr>
                            <th style={AdminStyles.th}>ID</th>
                            <th style={AdminStyles.th}>Store ID</th>
                            <th style={AdminStyles.th}>Customer</th>
                            <th style={AdminStyles.th}>Rating</th>
                            <th style={AdminStyles.th}>Comment</th>
                            <th style={AdminStyles.th}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reviews.map(review => (
                            <tr key={review.id}>
                                <td style={AdminStyles.td}>{review.id}</td>
                                <td style={AdminStyles.td}>{review.store}</td>
                                <td style={AdminStyles.td}>{review.customer_name}</td>
                                <td style={AdminStyles.td}>{review.rating} ⭐</td>
                                <td style={AdminStyles.td}>{review.comment}</td>
                                <td style={AdminStyles.td}>
                                    <button onClick={() => deleteReview(review.id)} style={AdminStyles.btnDanger}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ReviewManagement;
