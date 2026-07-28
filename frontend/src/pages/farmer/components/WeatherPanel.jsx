import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaTemperatureHigh, FaTint, FaCloudRain, FaWind } from 'react-icons/fa';

const WeatherPanel = ({ latitude, longitude, address }) => {
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchWeather = async () => {
            // Default to central India if no store location
            const lat = latitude || 21.1458;
            const lng = longitude || 79.0882;
            
            try {
                const res = await axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation&timezone=auto`);
                setWeather(res.data.current);
                setLoading(false);
            } catch (error) {
                console.error("Weather fetch error", error);
                setLoading(false);
            }
        };
        fetchWeather();
    }, [latitude, longitude]);

    if (loading) return <div className="glass-card">Loading Weather Data...</div>;

    // Simple weather condition logic based on precipitation and temp
    let condition = "Sunny";
    let icon = "☀️";
    
    if (weather) {
        if (weather.precipitation > 0) {
            condition = "Rainy";
            icon = "🌧️";
        } else if (weather.relative_humidity_2m > 80) {
            condition = "Cloudy";
            icon = "⛅";
        } else if (weather.temperature_2m > 35) {
            condition = "Hot";
            icon = "🔥";
        }
    }

    return (
        <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 className="card-title" style={{ margin: 0 }}>Weather Forecast</h2>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-gray)' }}>
                    📍 {address || 'Location Not Set'}
                </div>
            </div>

            {weather ? (
                <div>
                    <div className="weather-main">
                        <div className="weather-icon-large">{icon}</div>
                        <div>
                            <h3 className="weather-temp">{weather.temperature_2m}°C</h3>
                            <p className="weather-condition">{condition}</p>
                        </div>
                    </div>

                    <div className="weather-grid">
                        <div className="weather-item">
                            <FaTemperatureHigh style={{ color: '#E74C3C', fontSize: '1.5rem' }} />
                            <div>
                                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-gray)' }}>Temperature</p>
                                <p style={{ margin: 0, fontWeight: 'bold' }}>{weather.temperature_2m} °C</p>
                            </div>
                        </div>
                        <div className="weather-item">
                            <FaTint style={{ color: '#3498DB', fontSize: '1.5rem' }} />
                            <div>
                                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-gray)' }}>Humidity</p>
                                <p style={{ margin: 0, fontWeight: 'bold' }}>{weather.relative_humidity_2m} %</p>
                            </div>
                        </div>
                        <div className="weather-item">
                            <FaCloudRain style={{ color: '#9B59B6', fontSize: '1.5rem' }} />
                            <div>
                                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-gray)' }}>Rain Chance</p>
                                <p style={{ margin: 0, fontWeight: 'bold' }}>{weather.precipitation > 0 ? 'High' : 'Low'} ({weather.precipitation}mm)</p>
                            </div>
                        </div>
                        <div className="weather-item">
                            <FaWind style={{ color: '#95A5A6', fontSize: '1.5rem' }} />
                            <div>
                                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-gray)' }}>Wind Speed</p>
                                <p style={{ margin: 0, fontWeight: 'bold' }}>{weather.wind_speed_10m} km/h</p>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <p>Weather data unavailable</p>
            )}
        </div>
    );
};

export default WeatherPanel;
