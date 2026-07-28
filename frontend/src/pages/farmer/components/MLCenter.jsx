import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaSeedling, FaChartLine, FaRupeeSign, FaBug, FaCloudUploadAlt, FaBrain, FaFlask, FaHistory } from 'react-icons/fa';
import { showToast } from '../../../utils/toast';

const API_URL = 'http://localhost:8000/api';

const MLCenter = () => {
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState({});
    const [history, setHistory] = useState([]);

    // Forms State
    const [cropData, setCropData] = useState({ N: '', P: '', K: '', temperature: '', humidity: '', ph: '', rainfall: '' });
    const [yieldData, setYieldData] = useState({ land_area: '', soil_type_encoded: '', rainfall: '' });
    const [priceData, setPriceData] = useState({ crop_encoded: '', market_encoded: '', month: '' });
    const [fertData, setFertData] = useState({ N: '', P: '', K: '', crop_type: '' });
    
    const [diseaseFile, setDiseaseFile] = useState(null);
    const [diseasePreview, setDiseasePreview] = useState(null);

    const loadHistory = async () => {
        try {
            const headers = { Authorization: `Bearer ${localStorage.getItem('access_token')}` };
            const res = await axios.get(`${API_URL}/ml/user-history/`, { headers });
            setHistory(res.data);
        } catch (err) {
            console.error("Failed to load history", err);
        }
    };

    useEffect(() => {
        loadHistory();
    }, []);

    const extractError = (err) => {
        return err.response?.data?.error || "Prediction failed. Please try again.";
    };

    const handlePredict = async (e, endpoint, data, resultKey, labelKey, confidenceKey = null, extraData = null) => {
        e.preventDefault();
        setLoading(true);
        try {
            const headers = { Authorization: `Bearer ${localStorage.getItem('access_token')}` };
            const res = await axios.post(`${API_URL}/ml/${endpoint}/`, data, { headers });
            
            setResults(prev => ({ 
                ...prev, 
                [resultKey]: { 
                    value: res.data[labelKey], 
                    conf: confidenceKey ? res.data[confidenceKey] : 95,
                    ...extraData && { extra: res.data[extraData] }
                } 
            }));
            showToast("Prediction successful!", "success");
            loadHistory();
        } catch (err) {
            showToast(extractError(err), "error");
        }
        setLoading(false);
    };

    const handleDiseasePredict = async (e) => {
        e.preventDefault();
        if (!diseaseFile) {
            showToast("Please select an image first", "error");
            return;
        }
        setLoading(true);
        try {
            const headers = { Authorization: `Bearer ${localStorage.getItem('access_token')}` };
            const formData = new FormData();
            formData.append('image', diseaseFile);
            const res = await axios.post(`${API_URL}/ml/disease-detection/`, formData, { headers });
            
            setResults(prev => ({ 
                ...prev, 
                disease: { 
                    value: res.data.disease_name, 
                    conf: Math.round(res.data.confidence_score * 100),
                    treatment: res.data.treatment_suggestions
                } 
            }));
            showToast("Disease detection complete!", "success");
            loadHistory();
        } catch (err) {
            showToast(extractError(err), "error");
        }
        setLoading(false);
    };

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <h2 className="card-title" style={{ fontSize: '1.8rem', margin: 0 }}><FaBrain style={{color: 'var(--primary)'}}/> AI / ML Prediction Center</h2>
                <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 0 0' }}>Leverage our trained machine learning models to make data-driven farming decisions.</p>
            </div>
            
            <div className="grid-2">
                
                {/* 1. Crop Recommendation */}
                <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <div>
                            <h3 className="card-title" style={{margin: 0}}><FaSeedling style={{color: 'var(--success)'}}/> Crop Recommendation</h3>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: 0 }}>Input soil metrics to get the best crop match.</p>
                        </div>
                        <button type="button" className="btn-secondary" style={{fontSize: '0.8rem', padding: '0.3rem 0.6rem'}} onClick={() => setCropData({ N: 90, P: 42, K: 43, temperature: 23.6, humidity: 80.3, ph: 6.5, rainfall: 202.9 })}>
                            Load Sample
                        </button>
                    </div>
                    
                    <form onSubmit={(e) => handlePredict(e, 'crop-recommendation', cropData, 'crop', 'recommended_crop')} className="form-group" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <div style={{ background: 'var(--bg-color)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
                            <p style={{ margin: '0 0 0.5rem 0', fontWeight: 600, fontSize: '0.85rem' }}>Soil Nutrients (mg/kg)</p>
                            <div className="grid-3" style={{ gap: '0.5rem' }}>
                                <input type="number" placeholder="N" className="form-input" required value={cropData.N} onChange={e=>setCropData({...cropData, N: e.target.value})} />
                                <input type="number" placeholder="P" className="form-input" required value={cropData.P} onChange={e=>setCropData({...cropData, P: e.target.value})} />
                                <input type="number" placeholder="K" className="form-input" required value={cropData.K} onChange={e=>setCropData({...cropData, K: e.target.value})} />
                            </div>
                        </div>
                        <div style={{ background: 'var(--bg-color)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
                            <p style={{ margin: '0 0 0.5rem 0', fontWeight: 600, fontSize: '0.85rem' }}>Environment</p>
                            <div className="grid-2" style={{ gap: '0.5rem' }}>
                                <input type="number" step="0.1" placeholder="Temp (°C)" className="form-input" required value={cropData.temperature} onChange={e=>setCropData({...cropData, temperature: e.target.value})} />
                                <input type="number" step="0.1" placeholder="Humidity (%)" className="form-input" required value={cropData.humidity} onChange={e=>setCropData({...cropData, humidity: e.target.value})} />
                                <input type="number" step="0.1" placeholder="Soil pH" className="form-input" required value={cropData.ph} onChange={e=>setCropData({...cropData, ph: e.target.value})} />
                                <input type="number" step="0.1" placeholder="Rainfall (mm)" className="form-input" required value={cropData.rainfall} onChange={e=>setCropData({...cropData, rainfall: e.target.value})} />
                            </div>
                        </div>
                        <div style={{ marginTop: 'auto' }}>
                            <button type="submit" className="btn-primary" style={{width: '100%'}} disabled={loading}>{loading ? 'Analyzing...' : 'Predict Optimal Crop'}</button>
                        </div>
                    </form>
                    {results.crop && (
                        <div className="card-gradient-green" style={{ marginTop: '1.5rem', padding: '1.5rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                            <h2 style={{ margin: 0, fontSize: '2.2rem' }}>{String(results.crop.value).toUpperCase()}</h2>
                        </div>
                    )}
                </div>

                {/* 2. Yield Prediction */}
                <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <div>
                            <h3 className="card-title" style={{margin: 0}}><FaChartLine style={{color: 'var(--info)'}}/> Yield Prediction</h3>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: 0 }}>Estimate crop yield accurately.</p>
                        </div>
                        <button type="button" className="btn-secondary" style={{fontSize: '0.8rem', padding: '0.3rem 0.6rem'}} onClick={() => setYieldData({ land_area: 5.5, soil_type_encoded: 1, rainfall: 150.0 })}>
                            Load Sample
                        </button>
                    </div>
                    <form onSubmit={(e) => handlePredict(e, 'yield-prediction', yieldData, 'yield', 'expected_yield_tons')} className="form-group" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <input type="number" step="0.1" placeholder="Land Area (Acres)" className="form-input" required value={yieldData.land_area} onChange={e=>setYieldData({...yieldData, land_area: e.target.value})} style={{marginBottom:'1rem'}}/>
                        <select className="form-input" required value={yieldData.soil_type_encoded} onChange={e=>setYieldData({...yieldData, soil_type_encoded: e.target.value})} style={{marginBottom:'1rem'}}>
                            <option value="">Select Soil Type</option>
                            <option value="0">Loamy</option>
                            <option value="1">Sandy</option>
                            <option value="2">Clay</option>
                        </select>
                        <input type="number" step="0.1" placeholder="Expected Rainfall (mm)" className="form-input" required value={yieldData.rainfall} onChange={e=>setYieldData({...yieldData, rainfall: e.target.value})} style={{marginBottom:'1.5rem'}}/>
                        <div style={{ marginTop: 'auto' }}>
                            <button type="submit" className="btn-primary" style={{width: '100%'}} disabled={loading}>Predict Yield</button>
                        </div>
                    </form>
                    {results.yield && (
                        <div style={{ background: '#E0F2FE', color: '#0369A1', marginTop: '1.5rem', padding: '1.5rem', borderRadius: 'var(--radius-md)', textAlign: 'center', border: '1px solid #BAE6FD' }}>
                            <h2 style={{ margin: 0, fontSize: '2.2rem' }}>{results.yield.value} Tons</h2>
                        </div>
                    )}
                </div>

                {/* 3. Price Prediction */}
                <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <div>
                            <h3 className="card-title" style={{margin: 0}}><FaRupeeSign style={{color: 'var(--warning)'}}/> Price Prediction</h3>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: 0 }}>Forecast future market prices.</p>
                        </div>
                        <button type="button" className="btn-secondary" style={{fontSize: '0.8rem', padding: '0.3rem 0.6rem'}} onClick={() => setPriceData({ crop_encoded: 1, market_encoded: 2, month: 10 })}>
                            Load Sample
                        </button>
                    </div>
                    <form onSubmit={(e) => handlePredict(e, 'price-prediction', priceData, 'price', 'predicted_price')} className="form-group" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <select className="form-input" required value={priceData.crop_encoded} onChange={e=>setPriceData({...priceData, crop_encoded: e.target.value})} style={{marginBottom:'1rem'}}>
                            <option value="">Select Crop</option>
                            <option value="0">Rice</option>
                            <option value="1">Wheat</option>
                            <option value="2">Cotton</option>
                            <option value="3">Maize</option>
                            <option value="4">Sugarcane</option>
                        </select>
                        <select className="form-input" required value={priceData.market_encoded} onChange={e=>setPriceData({...priceData, market_encoded: e.target.value})} style={{marginBottom:'1rem'}}>
                            <option value="">Select Market</option>
                            <option value="0">Local Mandi</option>
                            <option value="1">District Market</option>
                            <option value="2">State Hub</option>
                        </select>
                        <input type="number" min="1" max="12" placeholder="Forecast Month (1-12)" className="form-input" required value={priceData.month} onChange={e=>setPriceData({...priceData, month: e.target.value})} style={{marginBottom:'1.5rem'}}/>
                        <div style={{ marginTop: 'auto' }}>
                            <button type="submit" className="btn-primary" style={{width: '100%', backgroundColor: 'var(--warning)', color: 'white'}} disabled={loading}>Predict Price</button>
                        </div>
                    </form>
                    {results.price && (
                        <div style={{ background: '#FEF3C7', color: '#B45309', marginTop: '1.5rem', padding: '1.5rem', borderRadius: 'var(--radius-md)', textAlign: 'center', border: '1px solid #FDE68A' }}>
                            <h2 style={{ margin: 0, fontSize: '2.2rem' }}>₹{results.price.value} / Quintal</h2>
                        </div>
                    )}
                </div>

                {/* 4. Fertilizer Recommendation */}
                <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <div>
                            <h3 className="card-title" style={{margin: 0}}><FaFlask style={{color: 'purple'}}/> Fertilizer Match</h3>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: 0 }}>Find the right nutrients for your crop.</p>
                        </div>
                        <button type="button" className="btn-secondary" style={{fontSize: '0.8rem', padding: '0.3rem 0.6rem'}} onClick={() => setFertData({ N: 15, P: 40, K: 40, crop_type: 1 })}>
                            Load Sample
                        </button>
                    </div>
                    <form onSubmit={(e) => handlePredict(e, 'fertilizer-recommendation', fertData, 'fert', 'recommended_fertilizer')} className="form-group" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <div className="grid-3" style={{ gap: '0.5rem', marginBottom: '1rem' }}>
                            <input type="number" placeholder="N" className="form-input" required value={fertData.N} onChange={e=>setFertData({...fertData, N: e.target.value})} />
                            <input type="number" placeholder="P" className="form-input" required value={fertData.P} onChange={e=>setFertData({...fertData, P: e.target.value})} />
                            <input type="number" placeholder="K" className="form-input" required value={fertData.K} onChange={e=>setFertData({...fertData, K: e.target.value})} />
                        </div>
                        <select className="form-input" required value={fertData.crop_type} onChange={e=>setFertData({...fertData, crop_type: e.target.value})} style={{marginBottom:'1.5rem'}}>
                            <option value="">Select Crop Type</option>
                            <option value="0">Rice</option>
                            <option value="1">Wheat</option>
                            <option value="2">Cotton</option>
                            <option value="3">Maize</option>
                            <option value="4">Sugarcane</option>
                        </select>
                        <div style={{ marginTop: 'auto' }}>
                            <button type="submit" className="btn-primary" style={{width: '100%', backgroundColor: 'purple'}} disabled={loading}>Recommend Fertilizer</button>
                        </div>
                    </form>
                    {results.fert && (
                        <div style={{ background: '#F3E8FF', color: '#7E22CE', marginTop: '1.5rem', padding: '1.5rem', borderRadius: 'var(--radius-md)', textAlign: 'center', border: '1px solid #E9D5FF' }}>
                            <h2 style={{ margin: 0, fontSize: '2.2rem' }}>{results.fert.value}</h2>
                        </div>
                    )}
                </div>

                {/* 5. Disease Detection */}
                <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <h3 className="card-title"><FaBug style={{color: 'var(--danger)'}}/> Disease Detection</h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Upload a photo of an affected leaf.</p>
                    <form onSubmit={handleDiseasePredict} className="form-group" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <div style={{ border: '2px dashed #CBD5E1', borderRadius: 'var(--radius-md)', padding: '2rem', textAlign: 'center', marginBottom: '1.5rem', background: 'var(--bg-color)', position: 'relative' }}>
                            {diseasePreview ? (
                                <img src={diseasePreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '150px', borderRadius: '8px', objectFit: 'contain' }} />
                            ) : (
                                <>
                                    <FaCloudUploadAlt style={{ fontSize: '3rem', color: '#94A3B8', marginBottom: '1rem' }} />
                                    <p style={{ margin: '0 0 0.5rem 0', fontWeight: 600 }}>Click or Drag & Drop</p>
                                </>
                            )}
                            <input 
                                type="file" accept="image/*" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
                                onChange={e => {
                                    const file = e.target.files[0];
                                    setDiseaseFile(file);
                                    if(file) setDiseasePreview(URL.createObjectURL(file));
                                }} required 
                            />
                        </div>
                        <div style={{ marginTop: 'auto' }}>
                            <button type="submit" className="btn-primary" style={{width: '100%', backgroundColor: 'var(--danger)'}} disabled={loading}>Detect Disease</button>
                        </div>
                    </form>
                    {results.disease && (
                        <div style={{ marginTop: '1.5rem', padding: '1.5rem', background: 'var(--danger-bg)', borderRadius: 'var(--radius-md)', textAlign: 'center', border: '1px solid #FECACA' }}>
                            <h2 style={{ margin: '0 0 0.5rem 0', color: 'var(--danger)', fontSize: '1.8rem' }}>{results.disease.value}</h2>
                            <p style={{ margin: '0 0 1rem 0', fontSize: '0.9rem', color: '#B91C1C', fontWeight: 'bold' }}>Confidence: {results.disease.conf}%</p>
                            <div style={{ background: 'white', padding: '1rem', borderRadius: '8px', textAlign: 'left' }}>
                                <strong style={{ color: 'var(--text-main)' }}>Treatment:</strong>
                                <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem', color: 'var(--text-muted)' }}>{results.disease.treatment}</p>
                            </div>
                        </div>
                    )}
                </div>

            </div>

            {/* Prediction History Section */}
            <div className="glass-card" style={{ marginTop: '2rem' }}>
                <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <FaHistory style={{ color: 'var(--primary)' }}/> Recent Predictions
                </h3>
                {history.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)' }}>No predictions made yet. Try one of the modules above!</p>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                            <thead>
                                <tr style={{ background: 'var(--bg-secondary)', textAlign: 'left' }}>
                                    <th style={{ padding: '1rem', borderBottom: '2px solid var(--border-color)' }}>Date</th>
                                    <th style={{ padding: '1rem', borderBottom: '2px solid var(--border-color)' }}>Model</th>
                                    <th style={{ padding: '1rem', borderBottom: '2px solid var(--border-color)' }}>Result</th>
                                    <th style={{ padding: '1rem', borderBottom: '2px solid var(--border-color)' }}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {history.map(item => (
                                    <tr key={item.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '1rem' }}>{new Date(item.created_at).toLocaleString()}</td>
                                        <td style={{ padding: '1rem', fontWeight: 'bold' }}>{item.model_used}</td>
                                        <td style={{ padding: '1rem', color: item.is_successful ? 'var(--text-main)' : 'var(--danger)' }}>
                                            {item.prediction_result}
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            {item.is_successful ? (
                                                <span style={{ background: '#DCFCE7', color: '#166534', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold' }}>Success</span>
                                            ) : (
                                                <span style={{ background: '#FEE2E2', color: '#991B1B', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold' }}>Failed</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MLCenter;
