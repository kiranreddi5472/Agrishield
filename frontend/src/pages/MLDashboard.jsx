import React from 'react';

const DashboardStyles = {
    container: { padding: '2rem', minHeight: '100vh', backgroundColor: '#f4f7f6', fontFamily: "'Inter', sans-serif" },
    header: { color: '#2E7D32', marginBottom: '2rem', fontWeight: 'bold' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' },
    card: { backgroundColor: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column' },
    chartMock: { backgroundColor: '#f9f9f9', height: '200px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '1rem 0', border: '1px dashed #ccc', color: '#888' },
    resultBadge: { display: 'inline-block', padding: '0.5rem 1rem', backgroundColor: '#e8f5e9', color: '#2E7D32', borderRadius: '20px', fontWeight: 'bold', alignSelf: 'flex-start', marginTop: 'auto' }
};

const MLDashboard = () => {
    return (
        <div style={DashboardStyles.container}>
            <h1 style={DashboardStyles.header}>AI & Machine Learning Insights</h1>
            <p style={{ marginBottom: '2rem', color: '#666' }}>Advanced predictive models powered by Agrishield ML infrastructure.</p>
            
            <div style={DashboardStyles.grid}>
                {/* Crop Recommendation */}
                <div style={DashboardStyles.card}>
                    <h2>Crop Recommendation</h2>
                    <p style={{ color: '#666', fontSize: '0.9rem' }}>Analyzes soil nutrients (N, P, K), temperature, humidity, pH, and rainfall.</p>
                    <div style={DashboardStyles.chartMock}>
                        [ Feature Importance Chart Mockup ]
                    </div>
                    <div style={{ marginTop: '1rem' }}>
                        <strong>Predicted Optimal Crop:</strong><br/>
                        <span style={DashboardStyles.resultBadge}>🌾 Rice (98% Confidence)</span>
                    </div>
                </div>

                {/* Fertilizer Recommendation */}
                <div style={DashboardStyles.card}>
                    <h2>Fertilizer Recommendation</h2>
                    <p style={{ color: '#666', fontSize: '0.9rem' }}>Suggests the best fertilizer based on soil conditions and selected crop.</p>
                    <div style={DashboardStyles.chartMock}>
                        [ Nutrient Deficiency Radar Chart Mockup ]
                    </div>
                    <div style={{ marginTop: '1rem' }}>
                        <strong>Recommended Fertilizer:</strong><br/>
                        <span style={DashboardStyles.resultBadge}>🧪 Urea (High N-requirement)</span>
                    </div>
                </div>

                {/* Plant Disease Detection */}
                <div style={DashboardStyles.card}>
                    <h2>Plant Disease Detection</h2>
                    <p style={{ color: '#666', fontSize: '0.9rem' }}>Computer vision model analyzing leaf images for disease classification.</p>
                    <div style={{ ...DashboardStyles.chartMock, backgroundColor: '#ffebee', color: '#c62828', borderColor: '#ef9a9a' }}>
                        [ Image Upload / Heatmap Mockup ]
                    </div>
                    <div style={{ marginTop: '1rem' }}>
                        <strong>Detected Condition:</strong><br/>
                        <span style={{...DashboardStyles.resultBadge, backgroundColor: '#ffebee', color: '#c62828'}}>⚠️ Tomato Early Blight</span>
                    </div>
                </div>

                {/* Yield Prediction */}
                <div style={DashboardStyles.card}>
                    <h2>Yield Prediction</h2>
                    <p style={{ color: '#666', fontSize: '0.9rem' }}>Forecasts expected yield per acre based on historical data and weather.</p>
                    <div style={DashboardStyles.chartMock}>
                        [ Time-Series Forecast Chart Mockup ]
                    </div>
                    <div style={{ marginTop: '1rem' }}>
                        <strong>Estimated Yield:</strong><br/>
                        <span style={DashboardStyles.resultBadge}>📈 4.2 Tons / Hectare</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MLDashboard;
