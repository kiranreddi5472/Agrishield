import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaShoppingCart, FaHeart, FaBoxOpen, FaStoreSlash } from 'react-icons/fa';

export const EmptyState = ({ icon: Icon, title, message, buttonText, buttonLink }) => {
    const navigate = useNavigate();
    return (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'var(--bg-color)', borderRadius: '12px', margin: '2rem 0' }}>
            <div style={{ width: '120px', height: '120px', background: 'var(--surface)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto', boxShadow: 'var(--shadow-sm)' }}>
                <Icon style={{ fontSize: '3rem', color: 'var(--text-muted)' }} />
            </div>
            <h3 style={{ fontSize: '1.5rem', margin: '0 0 0.5rem 0', color: 'var(--text-main)' }}>{title}</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', maxWidth: '400px', margin: '0 auto 2rem auto' }}>{message}</p>
            {buttonText && buttonLink && (
                <button className="btn-primary" onClick={() => navigate(buttonLink)} style={{ padding: '0.75rem 2rem' }}>
                    {buttonText}
                </button>
            )}
        </div>
    );
};

export const EmptyCart = () => (
    <EmptyState 
        icon={FaShoppingCart} 
        title="Your Cart is Empty" 
        message="Looks like you haven't added any fresh produce to your cart yet." 
        buttonText="Browse Stores" 
        buttonLink="/shop/stores" 
    />
);

export const EmptyWishlist = () => (
    <EmptyState 
        icon={FaHeart} 
        title="Wishlist is Empty" 
        message="Save your favorite products here to easily find them later." 
        buttonText="Continue Shopping" 
        buttonLink="/shop" 
    />
);

export const EmptyOrders = () => (
    <EmptyState 
        icon={FaBoxOpen} 
        title="No Orders Yet" 
        message="When you place orders, they will appear here so you can track them." 
        buttonText="Start Shopping" 
        buttonLink="/shop" 
    />
);

export const NoStoresFound = () => (
    <EmptyState 
        icon={FaStoreSlash} 
        title="No Stores Found" 
        message="We couldn't find any stores matching your search criteria." 
        buttonText="Clear Filters" 
        buttonLink="/shop/stores" 
    />
);
