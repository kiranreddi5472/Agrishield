import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import './Auth.css';

const Auth = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const params = new URLSearchParams(location.search);
    const role = (params.get('role') || 'CUSTOMER').toUpperCase();

    const [authMode, setAuthMode] = useState('LOGIN'); // 'LOGIN', 'REGISTER', 'FORGOT_EMAIL', 'FORGOT_OTP'
    const [cooldown, setCooldown] = useState(0);
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirm_password: '',
        otp: '',
        new_password: ''
    });
    const [error, setError] = useState(null);
    const [successMsg, setSuccessMsg] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    React.useEffect(() => {
        let timer;
        if (cooldown > 0) {
            timer = setTimeout(() => setCooldown(c => c - 1), 1000);
        }
        return () => clearTimeout(timer);
    }, [cooldown]);

    const handleSendOTP = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccessMsg(null);
        try {
            await axios.post('http://127.0.0.1:8000/api/users/forgot-password/', {
                email: formData.email
            });
            setSuccessMsg("OTP sent to your email.");
            setAuthMode('FORGOT_OTP');
            setCooldown(60);
        } catch (error) {
            setError(error.response?.data?.error || "Failed to send OTP.");
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccessMsg(null);
        try {
            await axios.post('http://127.0.0.1:8000/api/users/reset-password/', {
                email: formData.email,
                otp: formData.otp,
                new_password: formData.new_password
            });
            alert("Password successfully reset! You can now login.");
            setAuthMode('LOGIN');
        } catch (error) {
            setError(error.response?.data?.error || "Failed to reset password.");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        
        if (authMode === 'REGISTER' && formData.password !== formData.confirm_password) {
            setError("Passwords do not match.");
            return;
        }

        try {
            if (authMode === 'LOGIN') {
                const res = await axios.post('http://127.0.0.1:8000/api/users/login/', {
                    username: formData.username,
                    password: formData.password
                });
                
                const responseData = res.data;
                localStorage.setItem('access_token', responseData.access);
                
                // Read the REAL role from the backend, not the URL parameter
                const userRole = responseData.user?.role || 'CUSTOMER';
                localStorage.setItem('role', userRole);
                
                if (userRole === 'ADMIN') {
                    navigate('/admin');
                } else if (userRole === 'FARMER') {
                    navigate('/farmer-dashboard');
                } else {
                    navigate('/shop');
                }
            } else if (authMode === 'REGISTER') {
                const payload = {
                    username: formData.username,
                    email: formData.email,
                    password: formData.password,
                    confirm_password: formData.confirm_password,
                    role: role
                };
                await axios.post('http://127.0.0.1:8000/api/users/register/', payload);
                setAuthMode('LOGIN');
                alert("Registration successful. Please login.");
            }
        } catch (error) {
            const errData = error.response?.data;
            if (errData && typeof errData === 'object') {
                const msg = Object.values(errData).flat().join(' ');
                setError(msg);
            } else {
                setError(error.message);
            }
        }
    };

    return (
        <div className="auth-container">
            <div className="glass-panel auth-card">
                {authMode === 'FORGOT_EMAIL' || authMode === 'FORGOT_OTP' ? (
                    <h2>Reset Password</h2>
                ) : (
                    <h2>AGRISHIELD {authMode === 'LOGIN' ? 'Login' : 'Register'}</h2>
                )}
                
                {authMode === 'FORGOT_EMAIL' && (
                    <form onSubmit={handleSendOTP}>
                        {error && <div className="auth-error" style={{color:'red', marginBottom:'1rem'}}>{error}</div>}
                        <input type="email" name="email" placeholder="Enter your registered email" required onChange={handleChange} />
                        <button type="submit" className="btn-primary" style={{width: '100%'}}>Send OTP</button>
                        <p onClick={() => setAuthMode('LOGIN')} className="toggle-auth" style={{marginTop: '1rem', cursor: 'pointer', textAlign: 'center'}}>
                            Back to Login
                        </p>
                    </form>
                )}

                {authMode === 'FORGOT_OTP' && (
                    <form onSubmit={handleResetPassword}>
                        {error && <div className="auth-error" style={{color:'red', marginBottom:'1rem'}}>{error}</div>}
                        {successMsg && <div style={{color:'green', marginBottom:'1rem'}}>{successMsg}</div>}
                        <input type="text" name="otp" placeholder="Enter 6-digit OTP" required maxLength="6" onChange={handleChange} />
                        <input type="password" name="new_password" placeholder="New Password" required onChange={handleChange} />
                        <button type="submit" className="btn-primary" style={{width: '100%', marginBottom: '1rem'}}>Reset Password</button>
                        
                        <div style={{textAlign: 'center', marginBottom: '1rem'}}>
                            {cooldown > 0 ? (
                                <span style={{color: 'var(--text-muted)'}}>Resend OTP in {cooldown}s</span>
                            ) : (
                                <span onClick={handleSendOTP} style={{color: 'var(--primary)', cursor: 'pointer', fontWeight: 'bold'}}>Resend OTP</span>
                            )}
                        </div>
                        
                        <p onClick={() => setAuthMode('LOGIN')} className="toggle-auth" style={{cursor: 'pointer', textAlign: 'center'}}>
                            Back to Login
                        </p>
                    </form>
                )}

                {(authMode === 'LOGIN' || authMode === 'REGISTER') && (
                    <form onSubmit={handleSubmit}>
                        {error && <div className="auth-error" style={{color:'red', marginBottom:'1rem'}}>{error}</div>}
                        <input type="text" name="username" placeholder="Username" required onChange={handleChange} />
                        {authMode === 'REGISTER' && (
                            <input type="email" name="email" placeholder="Email Address" required onChange={handleChange} />
                        )}
                        <input type="password" name="password" placeholder="Password" required onChange={handleChange} />
                        {authMode === 'REGISTER' && (
                            <input type="password" name="confirm_password" placeholder="Confirm Password" required onChange={handleChange} />
                        )}
                        
                        <button type="submit" className="btn-primary" style={{width: '100%'}}>{authMode === 'LOGIN' ? 'Login' : 'Register'}</button>
                    </form>
                )}

                {(authMode === 'LOGIN' || authMode === 'REGISTER') && (
                    <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                        {authMode === 'LOGIN' && (
                            <div style={{ marginBottom: '1rem' }}>
                                <span onClick={() => setAuthMode('FORGOT_EMAIL')} style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 'bold' }}>
                                    Forgot Password?
                                </span>
                            </div>
                        )}
                        <p onClick={() => setAuthMode(authMode === 'LOGIN' ? 'REGISTER' : 'LOGIN')} className="toggle-auth" style={{ cursor: 'pointer' }}>
                            {authMode === 'LOGIN' ? "Don't have an account? Register" : "Already have an account? Login"}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Auth;
