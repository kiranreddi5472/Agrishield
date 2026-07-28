import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaShoppingCart, FaChevronRight } from 'react-icons/fa';

const FloatingCartBar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [cartItems, setCartItems] = useState([]);
    
    useEffect(() => {
        const fetchCart = () => {
            const cart = JSON.parse(localStorage.getItem('agrishield_cart') || '[]');
            setCartItems(cart);
        };
        fetchCart();
        window.addEventListener('cartUpdated', fetchCart);
        return () => window.removeEventListener('cartUpdated', fetchCart);
    }, []);

    const hiddenRoutes = [
      '/shop/cart',
      '/shop/checkout',
      '/shop/orders',
      '/shop/profile',
      '/shop/wishlist'
    ];

    if (cartItems.length === 0 || hiddenRoutes.some(route => location.pathname.startsWith(route))) {
        return null;
    }

    const itemCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
    const totalPrice = cartItems.reduce((acc, item) => acc + (parseFloat(item.product.price) * item.quantity), 0);

    return (
        <div style={{
            position: 'fixed',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'calc(100% - 40px)',
            maxWidth: '600px',
            backgroundColor: 'var(--primary)',
            color: 'white',
            borderRadius: '12px',
            padding: '12px 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 10px 25px rgba(46, 125, 50, 0.4)',
            zIndex: 1000,
            cursor: 'pointer',
            transition: 'transform 0.3s ease-out'
        }} onClick={() => navigate('/shop/cart')}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ background: 'rgba(255,255,255,0.2)', padding: '10px', borderRadius: '50%', display: 'flex' }}>
                    <FaShoppingCart size={20} />
                </div>
                <div>
                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{itemCount} item{itemCount > 1 ? 's' : ''}</div>
                    <div style={{ fontSize: '0.9rem', opacity: 0.9 }}>Total: ₹{totalPrice.toFixed(2)}</div>
                </div>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' }}>
                View Cart <FaChevronRight size={14} />
            </div>
        </div>
    );
};

export default FloatingCartBar;
