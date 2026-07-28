import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaWater, FaLeaf, FaClock, FaCogs, FaWifi } from 'react-icons/fa';

const API_URL = 'http://localhost:8000/api';

const MotorController = () => {
    const [motorState, setMotorState] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchMotorState = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const res = await axios.get(`${API_URL}/marketplace/motor-control/`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMotorState(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMotorState();
        const interval = setInterval(fetchMotorState, 10000); // Poll every 10s
        return () => clearInterval(interval);
    }, []);

    const toggleMotor = async () => {
        if (!motorState) return;
        if (motorState.mode === 'AUTO') {
            alert('Cannot toggle motor while in AUTO mode. Switch to MANUAL first.');
            return;
        }

        const newStatus = motorState.status === 'ON' ? 'OFF' : 'ON';
        
        // Optimistic UI update
        setMotorState({ ...motorState, status: newStatus });
        
        try {
            const token = localStorage.getItem('access_token');
            await axios.post(`${API_URL}/marketplace/motor-control/`, { status: newStatus }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchMotorState();
        } catch (err) {
            alert('Failed to send command to motor');
            fetchMotorState(); // Revert
        }
    };

    const toggleMode = async () => {
        if (!motorState) return;
        const newMode = motorState.mode === 'AUTO' ? 'MANUAL' : 'AUTO';
        
        setMotorState({ ...motorState, mode: newMode });
        try {
            const token = localStorage.getItem('access_token');
            await axios.post(`${API_URL}/marketplace/motor-control/`, { mode: newMode }, {
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) return (
        <div className="glass-card" style={{ height: '400px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div className="skeleton skeleton-circle"></div>
        </div>
    );
    
    if (!motorState) return (
        <div className="glass-card" style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-muted)' }}>
            <FaWifi style={{ fontSize: '3rem', color: 'var(--danger)', marginBottom: '1rem' }} />
            <h3>Failed to connect to IoT Gateway</h3>
            <p>Please check your hardware connection and try again.</p>
        </div>
    );

    const isOn = motorState.status === 'ON';
    const isAuto = motorState.mode === 'AUTO';

    return (
        <div className="grid-2">
            
            {/* Control Panel */}
            <div className="glass-card iot-panel">
                <h2 className="card-title" style={{ justifyContent: 'center', marginBottom: '2rem' }}>
                    <FaCogs style={{color: 'var(--primary)'}}/> Smart Irrigation Panel
                </h2>
                
                <div style={{ padding: '2rem 0' }}>
                    <div 
                        className={`iot-switch ${isOn ? 'on' : 'off'}`} 
                        onClick={toggleMotor}
                        title={isAuto ? "Cannot toggle in AUTO mode" : "Click to toggle"}
                        style={{ opacity: isAuto ? 0.5 : 1, cursor: isAuto ? 'not-allowed' : 'pointer' }}
                    >
                        <div className="iot-switch-knob"></div>
                    </div>
                    <h1 style={{ fontSize: '2.5rem', margin: '0.5rem 0', color: isOn ? 'var(--success)' : 'var(--danger)' }}>
                        {isOn ? 'PUMP IS ON' : 'PUMP IS OFF'}
                    </h1>
                </div>

                <div style={{ background: 'var(--bg-color)', padding: '1.5rem', borderRadius: 'var(--radius-md)', marginTop: '1rem' }}>
                    <p style={{ margin: '0 0 1rem 0', fontWeight: 600 }}>Operation Mode</p>
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                        <button 
                            onClick={toggleMode} 
                            className={`btn-primary ${isAuto ? 'active' : ''}`}
                            style={{ flex: 1, background: isAuto ? 'var(--primary)' : 'var(--bg-color)', color: isAuto ? 'white' : 'var(--text-main)', border: isAuto ? 'none' : '1px solid #ccc' }}
                        >
                            AUTO (AI)
                        </button>
                        <button 
                            onClick={toggleMode} 
                            className={`btn-primary ${!isAuto ? 'active' : ''}`}
                            style={{ flex: 1, background: !isAuto ? 'var(--warning)' : 'var(--bg-color)', color: !isAuto ? 'white' : 'var(--text-main)', border: !isAuto ? 'none' : '1px solid #ccc' }}
                        >
                            MANUAL
                        </button>
                    </div>
                    {isAuto && <p style={{ color: 'var(--success)', fontSize: '0.85rem', marginTop: '1rem', marginBottom: 0 }}>🧠 Motor is controlled automatically by Soil Moisture sensors.</p>}
                </div>
            </div>

            {/* Sensor Data */}
            <div className="grid-2">
                
                {/* Water Level Gauge */}
                <div className="glass-card" style={{ textAlign: 'center' }}>
                    <h3 className="card-title" style={{ justifyContent: 'center' }}><FaWater style={{color: 'var(--info)'}}/> Tank Level</h3>
                    <div className="gauge-container" style={{ marginTop: '2rem', height: '250px' }}>
                        <div className="gauge-fill" style={{ height: `${motorState.water_level}%` }}></div>
                    </div>
                    <h2 style={{ marginTop: '1.5rem', fontSize: '2rem', color: 'var(--text-main)' }}>{motorState.water_level}%</h2>
                </div>

                {/* Soil Moisture Gauge */}
                <div className="glass-card" style={{ textAlign: 'center' }}>
                    <h3 className="card-title" style={{ justifyContent: 'center' }}><FaLeaf style={{color: 'var(--primary)'}}/> Soil Moisture</h3>
                    <div className="gauge-container" style={{ marginTop: '2rem', height: '250px' }}>
                        <div className="gauge-fill moisture" style={{ height: `${motorState.soil_moisture}%` }}></div>
                    </div>
                    <h2 style={{ marginTop: '1.5rem', fontSize: '2rem', color: 'var(--text-main)' }}>{motorState.soil_moisture}%</h2>
                </div>

                {/* Last Active Info */}
                <div className="glass-card" style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--success-bg)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                            <FaWifi />
                        </div>
                        <div>
                            <h4 style={{ margin: 0 }}>Gateway Status</h4>
                            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>Connected & Online</p>
                        </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <h4 style={{ margin: 0 }}><FaClock /> Last Sync</h4>
                        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>{motorState.last_active || 'Just now'}</p>
                    </div>
                </div>

            </div>

        </div>
    );
};

export default MotorController;
