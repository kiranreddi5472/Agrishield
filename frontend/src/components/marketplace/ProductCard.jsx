import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaHeart, FaStar, FaRegHeart, FaLeaf } from 'react-icons/fa';

const ProductCard = ({ product }) => {
    const navigate = useNavigate();
    const [quantityInCart, setQuantityInCart] = useState(0);
    const [isWishlisted, setIsWishlisted] = useState(false);

    useEffect(() => {
        const updateCartState = () => {
            const cart = JSON.parse(localStorage.getItem('agrishield_cart') || '[]');
            const item = cart.find(i => i.product.id === product.id);
            setQuantityInCart(item ? item.quantity : 0);
        };
        updateCartState();
        window.addEventListener('cartUpdated', updateCartState);
        return () => window.removeEventListener('cartUpdated', updateCartState);
    }, [product.id]);

    const handleAddToCart = (e) => {
        e.stopPropagation();
        
        // Single Store Logic Enforcement
        const cart = JSON.parse(localStorage.getItem('agrishield_cart') || '[]');
        if (cart.length > 0) {
            const existingStoreId = cart[0].product.store.id || cart[0].product.store;
            const newStoreId = product.store.id || product.store;
            if (existingStoreId !== newStoreId) {
                const confirmClear = window.confirm("Your cart contains items from another store. Clear cart and add this item?");
                if (!confirmClear) return;
                localStorage.setItem('agrishield_cart', JSON.stringify([]));
            }
        }
        
        updateQuantity(1);
    };

    const updateQuantity = (change, e) => {
        if (e) e.stopPropagation();
        
        let cart = JSON.parse(localStorage.getItem('agrishield_cart') || '[]');
        const existingIndex = cart.findIndex(i => i.product.id === product.id);
        
        if (existingIndex >= 0) {
            const newQty = cart[existingIndex].quantity + change;
            if (newQty <= 0) {
                cart.splice(existingIndex, 1);
            } else if (newQty <= product.quantity) {
                cart[existingIndex].quantity = newQty;
            } else {
                alert(`Only ${product.quantity} ${product.unit} available in stock.`);
            }
        } else if (change > 0) {
            cart.push({ product, quantity: 1 });
        }
        
        localStorage.setItem('agrishield_cart', JSON.stringify(cart));
        window.dispatchEvent(new Event('cartUpdated'));
    };

    const handleWishlist = (e) => {
        e.stopPropagation();
        setIsWishlisted(!isWishlisted);
        // Toast notification (simulated)
        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.innerText = !isWishlisted ? '❤️ Added to Wishlist' : 'Removed from Wishlist';
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    };

    const isOutOfStock = product.quantity <= 0;
    
    // Fallback logic for images
    const imageUrl = product.image ? (product.image.startsWith('http') ? product.image : `http://localhost:8000${product.image}`) : '/images/default-product.jpg';

    return (
        <div className="product-card" onClick={() => navigate(`/shop/product/${product.id}`)}>
            <div style={{ position: 'relative' }}>
                <img 
                    src={imageUrl} 
                    alt={product.name} 
                    className="product-card-img" 
                    loading="lazy" 
                    onError={(e) => { e.target.src = '/images/default-product.jpg'; }}
                />
                
                {/* Badges */}
                <div style={{ position: 'absolute', top: '10px', left: '10px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {isOutOfStock ? (
                        <span className="badge badge-danger">Out of Stock</span>
                    ) : product.quantity <= 10 ? (
                        <span className="badge badge-warning">Only {product.quantity} Left</span>
                    ) : (
                        <span className="badge badge-success">In Stock</span>
                    )}
                </div>

                {/* Wishlist Heart */}
                <button 
                    className="wishlist-btn-float" 
                    onClick={handleWishlist}
                    style={{ position: 'absolute', top: '10px', right: '10px', background: 'white', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-sm)', cursor: 'pointer', color: isWishlisted ? '#E74C3C' : '#94A3B8' }}
                >
                    {isWishlisted ? <FaHeart /> : <FaRegHeart />}
                </button>
            </div>

            <div className="product-card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.25rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-main)' }}>{product.name}</h3>
                    <div style={{ background: '#FEF3C7', color: '#D97706', padding: '2px 6px', borderRadius: '4px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 'bold' }}>
                        <FaStar /> {product.store_rating || '4.5'}
                    </div>
                </div>
                
                <p style={{ margin: '0 0 1rem 0', fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <FaLeaf style={{ color: 'var(--primary)' }} /> {product.store_name || product.category || 'Farm Fresh'}
                </p>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                    <div>
                        <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--text-main)' }}>₹{product.price}</span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}> / {product.unit}</span>
                    </div>

                    {isOutOfStock ? (
                        <button className="btn-secondary" disabled style={{ padding: '0.4rem 0.8rem', fontSize: '0.9rem', opacity: 0.5 }}>Sold Out</button>
                    ) : quantityInCart === 0 ? (
                        <button className="btn-primary" onClick={handleAddToCart} style={{ padding: '0.4rem 1.2rem', fontSize: '0.9rem', borderRadius: '6px' }}>
                            ADD
                        </button>
                    ) : (
                        <div style={{ display: 'flex', alignItems: 'center', background: 'var(--primary)', color: 'white', borderRadius: '6px', overflow: 'hidden' }}>
                            <button onClick={(e) => updateQuantity(-1, e)} style={{ background: 'transparent', border: 'none', color: 'white', padding: '0.4rem 0.8rem', cursor: 'pointer', fontWeight: 'bold' }}>-</button>
                            <span style={{ padding: '0 0.5rem', fontWeight: 'bold' }}>{quantityInCart}</span>
                            <button onClick={(e) => updateQuantity(1, e)} style={{ background: 'transparent', border: 'none', color: 'white', padding: '0.4rem 0.8rem', cursor: 'pointer', fontWeight: 'bold' }}>+</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductCard;
