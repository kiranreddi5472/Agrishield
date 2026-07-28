import React from 'react';
import { useNavigate } from 'react-router-dom';
import './LandingPage.css';

const LandingPage = () => {
  const navigate = useNavigate();

  const handleRoleSelection = (role) => {
    navigate(`/login?role=${role}`);
  };

  return (
    <div className="landing-container">
      <div className="landing-overlay">
        <div className="glass-panel role-selection-card">
          <div className="logo-container">
            <h1 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
              <span>🌿</span> AGRISHIELD
            </h1>
            <p className="subtitle">From Farm to Customer</p>
          </div>
          
          <h2 className="question">Who Are You?</h2>
          
          <div className="button-group">
            <button 
              className="role-btn farmer-btn" 
              onClick={() => handleRoleSelection('farmer')}
            >
              <div className="btn-content">
                <span className="icon">🌾</span>
                <span className="text">Farmer</span>
              </div>
            </button>
            
            <button 
              className="role-btn customer-btn" 
              onClick={() => handleRoleSelection('customer')}
            >
              <div className="btn-content">
                <span className="icon">🛒</span>
                <span className="text">Customer</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
