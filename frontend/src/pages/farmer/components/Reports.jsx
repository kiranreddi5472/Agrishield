import React from 'react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { FaFilePdf, FaFileExcel, FaDownload, FaFileCsv, FaChartBar } from 'react-icons/fa';

const Reports = ({ orders, products }) => {

    const generatePDF = () => {
        try {
            const doc = new jsPDF();
            doc.text("AGRISHIELD - Farmer Store Report", 14, 15);
            
            // Orders Table
            doc.text("Recent Orders", 14, 25);
            const orderData = orders.map(o => [
                `#${o.id}`, 
                new Date(o.created_at).toLocaleDateString(), 
                o.delivery_name || o.customer, 
                `Rs. ${o.total_amount}`, 
                o.status
            ]);
            
            if (typeof doc.autoTable === 'function') {
                doc.autoTable({
                    startY: 30,
                    head: [['Order ID', 'Date', 'Customer', 'Amount', 'Status']],
                    body: orderData,
                });
            } else {
                doc.text("Order data export requires autotable plugin.", 14, 35);
            }

            doc.save("Store_Report.pdf");
        } catch (e) {
            console.error("PDF generation failed", e);
            alert("Could not generate PDF at this time.");
        }
    };

    const generateExcel = () => {
        try {
            const wb = XLSX.utils.book_new();
            
            // Orders Sheet
            const orderData = orders.map(o => ({
                OrderID: o.id,
                Date: new Date(o.created_at).toLocaleDateString(),
                Customer: o.delivery_name || o.customer,
                Amount: o.total_amount,
                Status: o.status
            }));
            const wsOrders = XLSX.utils.json_to_sheet(orderData);
            XLSX.utils.book_append_sheet(wb, wsOrders, "Orders");

            // Inventory Sheet
            const inventoryData = products.map(p => ({
                ProductID: p.id,
                Name: p.name,
                Category: p.category,
                Price: p.price,
                Quantity: p.quantity,
                Unit: p.unit
            }));
            const wsInventory = XLSX.utils.json_to_sheet(inventoryData);
            XLSX.utils.book_append_sheet(wb, wsInventory, "Inventory");

            XLSX.writeFile(wb, "Store_Data_Export.xlsx");
        } catch (e) {
            console.error("Excel generation failed", e);
            alert("Could not generate Excel at this time.");
        }
    };

    const generateCSV = () => {
        try {
            const headers = "Order ID,Date,Customer,Amount,Status\n";
            const csvData = orders.map(o => 
                `${o.id},${new Date(o.created_at).toLocaleDateString()},"${o.delivery_name || o.customer}",${o.total_amount},${o.status}`
            ).join('\n');

            const blob = new Blob([headers + csvData], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.setAttribute('hidden', '');
            a.setAttribute('href', url);
            a.setAttribute('download', 'Store_Orders.csv');
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (e) {
            console.error("CSV generation failed", e);
            alert("Could not generate CSV at this time.");
        }
    };

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <h2 className="card-title" style={{ fontSize: '1.8rem', margin: 0 }}><FaChartBar style={{color: 'var(--primary)'}}/> Data & Reports</h2>
                <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 0 0' }}>Download detailed insights of your farm's sales, inventory, and performance.</p>
            </div>
            
            <div className="grid-3">
                <div 
                    className="glass-card" 
                    style={{ textAlign: 'center', padding: '3rem 2rem', cursor: 'pointer', borderTop: '4px solid #E74C3C', transition: 'all 0.3s ease' }}
                    onMouseOver={e => e.currentTarget.style.transform = 'translateY(-8px)'}
                    onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
                    onClick={generatePDF}
                >
                    <div style={{ width: '80px', height: '80px', background: '#FADBD8', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto' }}>
                        <FaFilePdf style={{ fontSize: '2.5rem', color: '#E74C3C' }} />
                    </div>
                    <h3 style={{ margin: '0 0 0.5rem 0' }}>PDF Summary</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>A beautifully formatted document summarizing your recent orders and inventory status.</p>
                    <span style={{ color: '#E74C3C', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}><FaDownload /> Download PDF</span>
                </div>

                <div 
                    className="glass-card" 
                    style={{ textAlign: 'center', padding: '3rem 2rem', cursor: 'pointer', borderTop: '4px solid #27AE60', transition: 'all 0.3s ease' }}
                    onMouseOver={e => e.currentTarget.style.transform = 'translateY(-8px)'}
                    onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
                    onClick={generateExcel}
                >
                    <div style={{ width: '80px', height: '80px', background: '#D5F5E3', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto' }}>
                        <FaFileExcel style={{ fontSize: '2.5rem', color: '#27AE60' }} />
                    </div>
                    <h3 style={{ margin: '0 0 0.5rem 0' }}>Excel Export</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Raw data for Orders and Inventory in XLSX format. Best for accounting tools.</p>
                    <span style={{ color: '#27AE60', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}><FaDownload /> Download Excel</span>
                </div>

                <div 
                    className="glass-card" 
                    style={{ textAlign: 'center', padding: '3rem 2rem', cursor: 'pointer', borderTop: '4px solid #F39C12', transition: 'all 0.3s ease' }}
                    onMouseOver={e => e.currentTarget.style.transform = 'translateY(-8px)'}
                    onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
                    onClick={generateCSV}
                >
                    <div style={{ width: '80px', height: '80px', background: '#FDEBD0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto' }}>
                        <FaFileCsv style={{ fontSize: '2.5rem', color: '#F39C12' }} />
                    </div>
                    <h3 style={{ margin: '0 0 0.5rem 0' }}>CSV Dump</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>A lightweight, comma-separated file of all your sales records. Ideal for quick imports.</p>
                    <span style={{ color: '#F39C12', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}><FaDownload /> Download CSV</span>
                </div>
            </div>
        </div>
    );
};

export default Reports;
