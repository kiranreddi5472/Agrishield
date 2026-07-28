import React, { useState } from 'react';
import axios from 'axios';
import { FaExclamationTriangle, FaTrash, FaEdit, FaPlus, FaCheckCircle, FaBoxOpen } from 'react-icons/fa';

const API_URL = 'http://localhost:8000/api';

const ProductManagement = ({ store, products, fetchDashboardData }) => {
    const [showAddForm, setShowAddForm] = useState(false);

    const handleAddProduct = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('access_token');
            const config = { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } };
            const formData = new FormData(e.target);
            await axios.post(`${API_URL}/marketplace/products/`, formData, config);
            e.target.reset();
            setShowAddForm(false);
            fetchDashboardData();
        } catch (error) {
            alert('Failed to add product');
        }
    };

    const handleDeleteProduct = async (id) => {
        if (!window.confirm("Delete this product?")) return;
        try {
            const token = localStorage.getItem('access_token');
            await axios.delete(`${API_URL}/marketplace/products/${id}/`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchDashboardData();
        } catch (err) {
            alert('Delete failed');
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 className="card-title" style={{ margin: 0, fontSize: '1.5rem' }}><FaBoxOpen style={{color: 'var(--primary)'}}/> Product Inventory</h2>
                <button className="btn-primary" onClick={() => setShowAddForm(!showAddForm)}>
                    <FaPlus /> {showAddForm ? 'Cancel' : 'Add Product'}
                </button>
            </div>

            {showAddForm && (
                <div className="glass-card" style={{ marginBottom: '2rem' }}>
                    <h3 className="card-title">Add New Product</h3>
                    <form onSubmit={handleAddProduct} className="form-group">
                        <div className="grid-2">
                            <div>
                                <label className="form-label">Product Name</label>
                                <input type="text" name="name" className="form-input" required />
                            </div>
                            <div>
                                <label className="form-label">Category</label>
                                <input type="text" name="category" className="form-input" required />
                            </div>
                        </div>
                        <div className="grid-3" style={{ marginTop: '1.5rem' }}>
                            <div>
                                <label className="form-label">Price (₹)</label>
                                <input type="number" name="price" className="form-input" required />
                            </div>
                            <div>
                                <label className="form-label">Quantity in Stock</label>
                                <input type="number" name="quantity" className="form-input" required />
                            </div>
                            <div>
                                <label className="form-label">Unit</label>
                                <select name="unit" className="form-select">
                                    <option value="KG">Kg</option>
                                    <option value="LITRE">Litre</option>
                                    <option value="PIECE">Piece</option>
                                </select>
                            </div>
                        </div>
                        <div className="grid-2" style={{ marginTop: '1.5rem' }}>
                            <div>
                                <label className="form-label">Product Image</label>
                                <input type="file" name="image" accept="image/*" className="form-input" />
                            </div>
                            <div>
                                <label className="form-label">Description</label>
                                <textarea name="description" className="form-textarea" rows="2"></textarea>
                            </div>
                        </div>
                        <button type="submit" className="btn-primary" style={{ marginTop: '1.5rem' }} disabled={!store}>
                            Save Product
                        </button>
                    </form>
                </div>
            )}

            {products.length === 0 ? (
                <div className="glass-card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                    <div style={{ fontSize: '4rem', color: '#E2E8F0', marginBottom: '1rem' }}>📦</div>
                    <h3 style={{ margin: '0 0 0.5rem 0' }}>Your inventory is empty</h3>
                    <p style={{ color: 'var(--text-muted)' }}>Add your first product to start selling to customers.</p>
                </div>
            ) : (
                <div className="grid-auto">
                    {products.map(p => (
                        <div className="product-card" key={p.id}>
                            <img 
                                src={p.image || '/images/default-product.jpg'} 
                                alt={p.name} 
                                className="product-card-img"
                                onError={(e) => { e.target.src = '/images/default-product.jpg'; }}
                            />
                            <div className="product-card-body">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <h3 className="product-card-title">{p.name}</h3>
                                    <span style={{ fontSize: '0.8rem', background: 'var(--bg-color)', padding: '0.2rem 0.5rem', borderRadius: '4px', color: 'var(--text-muted)' }}>
                                        {p.category}
                                    </span>
                                </div>
                                <div className="product-card-price">₹{p.price} <span style={{fontSize:'0.85rem', color:'var(--text-muted)', fontWeight:500}}>per {p.unit}</span></div>
                                
                                <div style={{ marginTop: 'auto', marginBottom: '1rem' }}>
                                    {p.quantity < 10 ? (
                                        <div style={{ color: 'var(--danger)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                                            <FaExclamationTriangle /> Low Stock: {p.quantity} {p.unit} left
                                        </div>
                                    ) : (
                                        <div style={{ color: 'var(--success)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                                            <FaCheckCircle /> In Stock: {p.quantity} {p.unit}
                                        </div>
                                    )}
                                </div>

                                <div className="product-card-actions">
                                    <button className="btn-outline" style={{ padding: '0.5rem' }} title="Edit"><FaEdit /></button>
                                    <button className="btn-outline" style={{ padding: '0.5rem', borderColor: '#FEE2E2', color: 'var(--danger)' }} onClick={() => handleDeleteProduct(p.id)} title="Delete">
                                        <FaTrash />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ProductManagement;
