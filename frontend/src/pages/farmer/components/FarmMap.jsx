import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix leaflet marker icons
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const FarmMap = ({ store }) => {
    
    // Default to central India if store lacks coords
    const position = [
        store?.latitude || 21.1458, 
        store?.longitude || 79.0882
    ];

    return (
        <div className="glass-card">
            <h2 className="card-title">Store Location Map</h2>
            <p style={{ color: 'var(--text-gray)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                {store?.address || 'No address provided'}
            </p>
            
            <div className="map-container" style={{ height: '400px', width: '100%', borderRadius: '12px', overflow: 'hidden' }}>
                <MapContainer center={position} zoom={13} style={{ height: '100%', width: '100%' }}>
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <Marker position={position}>
                        <Popup>
                            <strong>{store?.name || 'Your Store'}</strong><br />
                            {store?.address || 'Location'}
                        </Popup>
                    </Marker>
                </MapContainer>
            </div>
        </div>
    );
};

export default FarmMap;
