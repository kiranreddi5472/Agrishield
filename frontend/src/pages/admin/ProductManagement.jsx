import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL, getToken, AdminStyles } from './utils';

const ProductManagement = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchProducts = async () => {
        try {
            const res = await axios.get(`${API_URL}/marketplace/products/`, getToken());
            setProducts(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const deleteProduct = async (id) => {
        if (!window.confirm("Are you sure you want to delete this product?")) return;
        try {
            await axios.delete(`${API_URL}/marketplace/products/${id}/`, getToken());
            fetchProducts();
        } catch (err) {
            alert('Failed to delete product');
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div style={AdminStyles.pageContainer}>
            <h1 style={AdminStyles.header}>Product Management</h1>
            <div style={AdminStyles.card}>
                <table style={AdminStyles.table}>
                    <thead>
                        <tr>
                            <th style={AdminStyles.th}>ID</th>
                            <th style={AdminStyles.th}>Name</th>
                            <th style={AdminStyles.th}>Store ID</th>
                            <th style={AdminStyles.th}>Category</th>
                            <th style={AdminStyles.th}>Price</th>
                            <th style={AdminStyles.th}>Stock</th>
                            <th style={AdminStyles.th}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map(product => (
                            <tr key={product.id}>
                                <td style={AdminStyles.td}>{product.id}</td>
                                <td style={AdminStyles.td}><strong>{product.name}</strong></td>
                                <td style={AdminStyles.td}>{product.store}</td>
                                <td style={AdminStyles.td}>{product.category}</td>
                                <td style={AdminStyles.td}>₹{product.price}</td>
                                <td style={AdminStyles.td}>
                                    {product.quantity < 5 ? 
                                        <span style={{color: 'red', fontWeight: 'bold'}}>{product.quantity} (Low)</span> : 
                                        product.quantity
                                    }
                                </td>
                                <td style={AdminStyles.td}>
                                    <button onClick={() => deleteProduct(product.id)} style={AdminStyles.btnDanger}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ProductManagement;
