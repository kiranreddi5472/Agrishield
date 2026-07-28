import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './marketplace.css';

const ProfilePage = () => {
  const navigate = useNavigate();
  console.log("Page Loaded");
  const [profile, setProfile] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem('access_token')) {
      navigate('/login');
      return;
    }
    const fetchProfile = async () => {
      try {
        const headers = { Authorization: `Bearer ${localStorage.getItem('access_token')}` };
        const [profileRes, addressRes] = await Promise.all([
            axios.get('http://localhost:8000/api/users/profile/', { headers }).catch(() => ({
              data: {
                first_name: 'John',
                last_name: 'Doe',
                email: 'john.doe@example.com',
                phone: '+1 234 567 8900'
              }
            })),
            axios.get('http://localhost:8000/api/marketplace/addresses/', { headers }).catch(() => ({ data: [] }))
        ]);
        setProfile(profileRes.data);
        setAddresses(addressRes.data || []);
      } catch (error) {
        console.error("Error fetching profile", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) return <div>Loading profile...</div>;

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2 className="section-title">My Profile</h2>
      <div className="glass-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', marginBottom: '2rem' }}>
          <div style={{ 
            width: '100px', 
            height: '100px', 
            backgroundColor: 'var(--primary-green)', 
            color: 'white', 
            borderRadius: '50%', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            fontSize: '2.5rem',
            fontWeight: 'bold',
            boxShadow: 'var(--shadow)'
          }}>
            {profile?.first_name?.[0] || 'U'}
          </div>
          <div>
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.5rem' }}>{profile?.first_name} {profile?.last_name}</h3>
            <p style={{ margin: 0, color: 'gray' }}>Customer</p>
          </div>
        </div>

        <div style={{ display: 'grid', gap: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: 'gray', marginBottom: '0.25rem' }}>Email</label>
            <div style={{ padding: '0.75rem', background: 'white', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
              {profile?.email}
            </div>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', color: 'gray', marginBottom: '0.25rem' }}>Phone</label>
            <div style={{ padding: '0.75rem', background: 'white', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
              {profile?.phone || 'Not provided'}
            </div>
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label style={{ fontSize: '0.875rem', color: 'gray', fontWeight: 'bold' }}>Saved Addresses</label>
                <button className="btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}>+ Add New</button>
            </div>
            
            {addresses.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {addresses.map(addr => (
                        <div key={addr.id} style={{ padding: '1rem', background: 'white', border: '1px solid var(--border-color)', borderRadius: '8px', position: 'relative' }}>
                            {addr.is_default && <span style={{ position: 'absolute', top: '10px', right: '10px', background: 'var(--primary-green)', color: 'white', fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px' }}>Default</span>}
                            <div style={{ fontWeight: 'bold', marginBottom: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                {addr.address_type === 'HOME' ? '🏠 Home' : addr.address_type === 'WORK' ? '🏢 Work' : '📍 Other'}
                            </div>
                            <div style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{addr.full_name}, {addr.phone_number}</div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                {addr.street_address}, {addr.city}, {addr.state} - {addr.pincode}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div style={{ padding: '2rem', background: 'white', border: '1px dashed var(--border-color)', borderRadius: '8px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No addresses saved yet.
                </div>
            )}
          </div>
        </div>

        <button className="btn-primary" style={{ width: '100%', marginTop: '2rem' }}>
          Edit Profile
        </button>
      </div>
    </div>
  );
};

export default ProfilePage;
