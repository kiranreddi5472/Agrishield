import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';
import { FaChartPie } from 'react-icons/fa';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Analytics = ({ orders }) => {
    
    // Group orders by Month for Revenue and Sales
    const monthlyRevenue = {};
    const monthlySales = {};
    
    orders.forEach(o => {
        const date = new Date(o.created_at);
        const month = date.toLocaleString('default', { month: 'short' });
        if (!monthlyRevenue[month]) monthlyRevenue[month] = 0;
        if (!monthlySales[month]) monthlySales[month] = 0;
        
        monthlyRevenue[month] += parseFloat(o.total_amount);
        monthlySales[month] += 1;
    });

    const labels = Object.keys(monthlyRevenue).length > 0 ? Object.keys(monthlyRevenue) : ['Jan', 'Feb', 'Mar', 'Apr'];
    const revenueData = Object.keys(monthlyRevenue).length > 0 ? Object.values(monthlyRevenue) : [0, 0, 0, 0];
    const salesData = Object.keys(monthlySales).length > 0 ? Object.values(monthlySales) : [0, 0, 0, 0];

    // Chart Options
    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                labels: { font: { family: 'Inter', size: 13 }, color: '#64748B' }
            },
            tooltip: {
                backgroundColor: '#1E293B',
                titleFont: { family: 'Inter', size: 14 },
                bodyFont: { family: 'Inter', size: 13 },
                padding: 12,
                cornerRadius: 8,
                displayColors: false
            }
        },
        scales: {
            y: { grid: { color: '#F1F5F9', drawBorder: false }, ticks: { color: '#94A3B8', font: { family: 'Inter' } } },
            x: { grid: { display: false, drawBorder: false }, ticks: { color: '#94A3B8', font: { family: 'Inter' } } }
        }
    };

    const lineOptions = {
        ...commonOptions,
        plugins: { ...commonOptions.plugins, title: { display: false } },
    };

    const barOptions = {
        ...commonOptions,
        plugins: { ...commonOptions.plugins, title: { display: false } },
    };

    const pieOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: 'bottom', labels: { font: { family: 'Inter' }, padding: 20 } },
            tooltip: commonOptions.plugins.tooltip
        },
        cutout: '70%' // Donut chart
    };

    const lineChartData = {
        labels,
        datasets: [
            { 
                label: 'Revenue (₹)', 
                data: revenueData, 
                borderColor: '#2E7D32', 
                backgroundColor: 'rgba(46, 125, 50, 0.1)', 
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#FFFFFF',
                pointBorderColor: '#2E7D32',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            }
        ],
    };

    const barChartData = {
        labels,
        datasets: [
            { 
                label: 'Order Volume', 
                data: salesData, 
                backgroundColor: '#3B82F6',
                borderRadius: 6,
                barPercentage: 0.5
            }
        ],
    };

    const activeCount = orders.filter(o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED').length;
    const deliveredCount = orders.filter(o => o.status === 'DELIVERED').length;
    const cancelledCount = orders.filter(o => o.status === 'CANCELLED').length;

    const pieChartData = {
        labels: ['Active', 'Delivered', 'Cancelled'],
        datasets: [
            {
                data: [activeCount, deliveredCount, cancelledCount],
                backgroundColor: ['#F59E0B', '#10B981', '#EF4444'],
                borderWidth: 0,
                hoverOffset: 4
            },
        ],
    };

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <h2 className="card-title" style={{ fontSize: '1.8rem', margin: 0 }}><FaChartPie style={{color: 'var(--primary)'}}/> Farm Analytics</h2>
                <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 0 0' }}>Visualize your sales performance and order fulfillment trends.</p>
            </div>

            <div className="grid-2">
                
                <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.1rem', color: 'var(--text-main)' }}>Revenue Trends</h3>
                    <div style={{ height: '300px', flex: 1 }}>
                        <Line options={lineOptions} data={lineChartData} />
                    </div>
                </div>

                <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.1rem', color: 'var(--text-main)' }}>Monthly Orders</h3>
                    <div style={{ height: '300px', flex: 1 }}>
                        <Bar options={barOptions} data={barChartData} />
                    </div>
                </div>

                <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.1rem', color: 'var(--text-main)' }}>Fulfillment Status</h3>
                    <div style={{ height: '300px', flex: 1, position: 'relative' }}>
                        <Pie options={pieOptions} data={pieChartData} />
                        {/* Center text for donut */}
                        <div style={{ position: 'absolute', top: '40%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
                            <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-main)' }}>{orders.length}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Orders</div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Analytics;
