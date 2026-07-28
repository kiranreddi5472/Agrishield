import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { reverseGeocode } from '../../../utils/geocode';
import { FaStore, FaMapMarkerAlt, FaImage, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';

const API_URL = 'http://localhost:8000/api';

const StoreManagement = ({ store, fetchDashboardData }) => {
    const [locationLoading, setLocationLoading] = useState(false);
    const [location, setLocation] = useState({ lat: store?.latitude || '', lng: store?.longitude || '' });
    
    // Preview states
    const [logoPreview, setLogoPreview] = useState(store?.logo || '');
    const [bannerPreview, setBannerPreview] = useState(store?.banner || '');

    useEffect(() => {
        if (store) {
            setLogoPreview(store.logo);
            setBannerPreview(store.banner);
            setLocation({ lat: store.latitude, lng: store.longitude });
        }
    }, [store]);

    const handleGetLocation = () => {
        if ("geolocation" in navigator) {
            setLocationLoading(true);
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const lat = position.coords.latitude.toFixed(6);
                    const lng = position.coords.longitude.toFixed(6);
                    setLocation({ lat, lng });
                    
                    const geoData = await reverseGeocode(lat, lng);
                    if (geoData.formattedAddress && geoData.formattedAddress !== "Address not found") {
                        const addrField = document.getElementById('store-address-input');
                        if (addrField) {
                            addrField.value = geoData.formattedAddress;
                        }
                    }
                    setLocationLoading(false);
                },
                (error) => {
                    alert("Error getting location: " + error.message);
                    setLocationLoading(false);
                }
            );
        } else {
            alert("Geolocation is not supported by your browser");
        }
    };

    const handleImageChange = (e, setPreview) => {
        const file = e.target.files[0];
        if (file) {
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('access_token');
            const config = { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } };
            const formData = new FormData(e.target);
            if (location.lat && location.lng) {
                formData.append('latitude', location.lat);
                formData.append('longitude', location.lng);
            }
            
            if (store) {
                await axios.patch(`${API_URL}/marketplace/stores/${store.id}/`, formData, config);
            } else {
                await axios.post(`${API_URL}/marketplace/stores/`, formData, config);
            }
            alert('Store details saved!');
            fetchDashboardData();
        } catch (error) {
            alert('Failed to save store.');
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* Store Profile Header */}
            {store && (
                <div className="glass-card" style={{ padding: 0, position: 'relative' }}>
                    <div 
                        style={{ 
                            height: '150px', 
                            background: bannerPreview ? `url(${bannerPreview}) center/cover` : 'var(--primary)',
                            backgroundColor: 'var(--primary)'
                        }}
                    ></div>
                    <div style={{ padding: '0 2rem 2rem 2rem', display: 'flex', gap: '2rem', marginTop: '-50px' }}>
                        <img 
                            src={logoPreview || '/images/default-store.png'} 
                            alt="Logo" 
                            style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover', border: '5px solid var(--surface)', boxShadow: 'var(--shadow-md)', background: 'white' }} 
                            onError={(e) => { e.target.src = '/images/default-store.png'; }}
                        />
                        <div style={{ marginTop: '60px', flex: 1 }}>
                            <h1 style={{ margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                {store.name} 
                                {store.is_approved ? <FaCheckCircle style={{color: 'var(--success)', fontSize: '1.2rem'}} title="Verified Store"/> : <FaExclamationCircle style={{color: 'var(--warning)', fontSize: '1.2rem'}} title="Pending Approval"/>}
                            </h1>
                            <p style={{ margin: '0 0 1rem 0', color: 'var(--text-muted)' }}>{store.description}</p>
                            <div style={{ display: 'flex', gap: '2rem', fontSize: '0.9rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <strong>Status: </strong>
                                    <span className={`status-badge status-${store.is_approved ? 'DELIVERED' : 'PENDING'}`}>
                                        {store.is_approved ? 'Approved' : 'Pending'}
                                    </span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <strong>Visibility: </strong>
                                    <span className={`status-badge status-${store.is_open ? 'DELIVERED' : 'CANCELLED'}`}>
                                        {store.is_open ? 'Open' : 'Closed'}
                                    </span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <strong>Rating: </strong> ⭐ {store.store_rating || 'N/A'}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Store Form */}
            <div className="glass-card">
                <h2 className="card-title" style={{ marginBottom: '2rem' }}><FaStore style={{color: 'var(--primary)'}}/> Store Settings</h2>
                <form onSubmit={handleSubmit} className="form-group">
                    <div className="grid-2">
                        <div>
                            <label className="form-label">Store Name</label>
                            <input type="text" name="name" className="form-input" defaultValue={store?.name || ''} required />
                        </div>
                        <div>
                            <label className="form-label">Contact Number</label>
                            <input type="text" name="contact_number" className="form-input" defaultValue={store?.contact_number || ''} required />
                        </div>
                    </div>

                    <div style={{ marginTop: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <label className="form-label" style={{margin: 0}}>Physical Address</label>
                            <button type="button" onClick={handleGetLocation} className="btn-outline" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} disabled={locationLoading}>
                                {locationLoading ? 'Locating...' : <><FaMapMarkerAlt /> Auto-Detect Location</>}
                            </button>
                        </div>
                        <textarea id="store-address-input" name="address" className="form-textarea" rows="2" defaultValue={store?.address || ''} required placeholder="Enter the exact address for customer deliveries and pickups..."></textarea>
                        <small style={{color: 'var(--text-muted)'}}>We securely store your exact GPS coordinates in the background when you auto-detect.</small>
                    </div>

                    <div style={{ marginTop: '1.5rem' }}>
                        <label className="form-label">Description / Bio</label>
                        <textarea name="description" className="form-textarea" rows="3" defaultValue={store?.description || ''} required placeholder="Tell customers about your farm and what you grow..."></textarea>
                    </div>

                    <div className="grid-2" style={{ marginTop: '2rem', padding: '1.5rem', background: 'var(--bg-color)', borderRadius: 'var(--radius-md)' }}>
                        <div>
                            <label className="form-label"><FaImage /> Update Store Logo</label>
                            <input type="file" name="logo" accept="image/*" className="form-input" style={{background: 'var(--surface)'}} onChange={(e) => handleImageChange(e, setLogoPreview)} />
                        </div>
                        <div>
                            <label className="form-label"><FaImage /> Update Cover Banner</label>
                            <input type="file" name="banner" accept="image/*" className="form-input" style={{background: 'var(--surface)'}} onChange={(e) => handleImageChange(e, setBannerPreview)} />
                        </div>
                    </div>

                    <div style={{ marginTop: '2rem', padding: '1rem', border: '1px solid #E2E8F0', borderRadius: 'var(--radius-md)' }}>
                        <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', margin: 0, fontSize: '1rem' }}>
                            <input type="checkbox" name="is_open" defaultChecked={store?.is_open ?? true} style={{transform: 'scale(1.2)'}} />
                            My store is currently open and accepting orders
                        </label>
                    </div>

                    <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
                        <button type="submit" className="btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>
                            {store ? 'Save Changes' : 'Create Store'}
                        </button>
                    </div>
                </form>
            </div>

        </div>
    );
};

export default StoreManagement;
