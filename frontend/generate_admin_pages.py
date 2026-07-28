import os

base_dir = "src/pages/admin"
components_dir = "src/components/admin"
os.makedirs(base_dir, exist_ok=True)
os.makedirs(components_dir, exist_ok=True)

pages = [
    "AdminOverview", "FarmerManagement", "CustomerManagement", "StoreManagement",
    "ProductManagement", "OrderManagement", "ReviewManagement", "Reports",
    "AIDashboard", "Announcements", "SystemLogs", "Settings"
]

page_template = """import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL, getToken, AdminStyles } from './utils';

const {name} = () => {
    return (
        <div style={AdminStyles.pageContainer}>
            <h1 style={AdminStyles.header}>{name}</h1>
            <div style={AdminStyles.card}>
                <p>Welcome to the {name} page.</p>
            </div>
        </div>
    );
};

export default {name};
"""

for page in pages:
    with open(os.path.join(base_dir, f"{page}.jsx"), "w") as f:
        f.write(page_template.replace("{name}", page))

# utils.js for admin
utils_content = """
export const API_URL = 'http://localhost:8000/api';

export const getToken = () => {
    return { headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` } };
};

export const AdminStyles = {
    pageContainer: { padding: '2rem', minHeight: '100vh', backgroundColor: '#F4F7F6', fontFamily: "'Inter', sans-serif" },
    header: { color: '#2E7D32', marginBottom: '2rem', fontWeight: 'bold' },
    card: { backgroundColor: 'white', padding: '1.5rem', borderRadius: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '1.5rem' },
    table: { width: '100%', borderCollapse: 'collapse', marginTop: '1rem' },
    th: { textAlign: 'left', padding: '12px', borderBottom: '2px solid #eee', color: '#666' },
    td: { padding: '12px', borderBottom: '1px solid #eee' },
    btnPrimary: { backgroundColor: '#2E7D32', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
    btnDanger: { backgroundColor: '#d32f2f', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
    btnWarning: { backgroundColor: '#f57c00', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
    btnSuccess: { backgroundColor: '#4CAF50', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
    statGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' },
    statCard: { backgroundColor: 'white', padding: '1.5rem', borderRadius: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', textAlign: 'center' },
    statValue: { fontSize: '2rem', fontWeight: 'bold', color: '#2E7D32', margin: '0.5rem 0' },
};
"""
with open(os.path.join(base_dir, "utils.js"), "w") as f:
    f.write(utils_content)

print("Pages generated successfully.")
