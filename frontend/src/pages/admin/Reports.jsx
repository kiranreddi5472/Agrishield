import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL, getToken, AdminStyles } from './utils';

const Reports = () => {
    return (
        <div style={AdminStyles.pageContainer}>
            <h1 style={AdminStyles.header}>Reports & Analytics</h1>
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px'}}>
                
                <div style={AdminStyles.card}>
                    <h3>Financial Reports</h3>
                    <p style={{color: '#666', marginBottom: '15px'}}>Generate and download revenue and commission reports.</p>
                    <button style={AdminStyles.btnSuccess}>Download Revenue Report (PDF)</button>
                </div>

                <div style={AdminStyles.card}>
                    <h3>Farmer Performance</h3>
                    <p style={{color: '#666', marginBottom: '15px'}}>Export data on farmer sales, store ratings, and order fulfillment.</p>
                    <button style={AdminStyles.btnPrimary}>Export Farmer Data (Excel)</button>
                </div>

                <div style={AdminStyles.card}>
                    <h3>Product Inventory</h3>
                    <p style={{color: '#666', marginBottom: '15px'}}>Export complete catalog including low-stock alerts.</p>
                    <button style={AdminStyles.btnPrimary}>Export Inventory (Excel)</button>
                </div>

                <div style={AdminStyles.card}>
                    <h3>System Health Backup</h3>
                    <p style={{color: '#666', marginBottom: '15px'}}>Download full database backup for disaster recovery.</p>
                    <a href={`${API_URL}/marketplace/admin/backup/`} download>
                        <button style={AdminStyles.btnWarning}>Download Database Backup (.json)</button>
                    </a>
                </div>

            </div>
        </div>
    );
};

export default Reports;
