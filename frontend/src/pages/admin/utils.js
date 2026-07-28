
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
