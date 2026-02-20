import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const DashboardHome = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        employees: 0,
        attendanceFiles: 0,
        payslips: 0,
        recentUploads: []
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setError(null);
                const [empRes, filesRes, payslipsRes] = await Promise.all([
                    api.get('employees/'),
                    api.get('attendance-files/').catch(() => ({ data: [] })),
                    api.get('payslips/').catch(() => ({ data: [] }))
                ]);
                const employees = Array.isArray(empRes.data) ? empRes.data : empRes.data?.results || [];
                const files = Array.isArray(filesRes.data) ? filesRes.data : filesRes.data?.results || [];
                const payslips = Array.isArray(payslipsRes.data) ? payslipsRes.data : payslipsRes.data?.results || [];
                setStats({
                    employees: employees.length,
                    attendanceFiles: files.length,
                    payslips: payslips.length,
                    recentUploads: files.slice(0, 5)
                });
            } catch (err) {
                console.error(err);
                setError('Failed to load dashboard data. Check that you are logged in.');
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) {
        return (
            <div style={{ padding: '2rem', background: '#f5f7fa', minHeight: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <p>Loading dashboard...</p>
            </div>
        );
    }

    const isAdminOrHR = user?.role === 'ADMIN' || user?.role === 'HR';

    return (
        <div>
            <h1 style={{ marginBottom: '0.5rem', color: '#1a202c' }}>Dashboard</h1>
            <p style={{ color: '#718096', marginBottom: '2rem' }}>Welcome back, {user?.username || 'User'}.</p>

            {error && (
                <div style={{ padding: '1rem', background: '#fed7d7', color: '#c53030', borderRadius: '8px', marginBottom: '1.5rem' }}>
                    {error}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                    <p style={{ color: '#718096', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Employees</p>
                    <p style={{ fontSize: '2rem', fontWeight: '700', color: '#2d3748' }}>{stats.employees}</p>
                    {isAdminOrHR && <Link to="/dashboard/employees" style={{ fontSize: '0.875rem', color: '#667eea' }}>Manage →</Link>}
                </div>
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                    <p style={{ color: '#718096', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Attendance uploads</p>
                    <p style={{ fontSize: '2rem', fontWeight: '700', color: '#2d3748' }}>{stats.attendanceFiles}</p>
                    {isAdminOrHR && <Link to="/dashboard/attendance-upload" style={{ fontSize: '0.875rem', color: '#667eea' }}>Upload →</Link>}
                </div>
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                    <p style={{ color: '#718096', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Payslips generated</p>
                    <p style={{ fontSize: '2rem', fontWeight: '700', color: '#2d3748' }}>{stats.payslips}</p>
                    {isAdminOrHR && <Link to="/dashboard/payroll" style={{ fontSize: '0.875rem', color: '#667eea' }}>Payroll →</Link>}
                </div>
            </div>

            {isAdminOrHR && (
                <>
                    <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: '#2d3748' }}>Quick actions</h2>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                        <Link to="/dashboard/employees" style={{ padding: '0.75rem 1.25rem', background: '#667eea', color: 'white', borderRadius: '8px', textDecoration: 'none', fontWeight: '500' }}>Add employee</Link>
                        <Link to="/dashboard/attendance-upload" style={{ padding: '0.75rem 1.25rem', background: '#48bb78', color: 'white', borderRadius: '8px', textDecoration: 'none', fontWeight: '500' }}>Upload attendance</Link>
                        <Link to="/dashboard/payroll" style={{ padding: '0.75rem 1.25rem', background: '#ed8936', color: 'white', borderRadius: '8px', textDecoration: 'none', fontWeight: '500' }}>Run payroll</Link>
                    </div>
                </>
            )}

            {stats.recentUploads.length > 0 && isAdminOrHR && (
                <>
                    <h2 style={{ fontSize: '1.25rem', marginTop: '2rem', marginBottom: '1rem', color: '#2d3748' }}>Recent attendance uploads</h2>
                    <div style={{ background: 'white', borderRadius: '12px', padding: '1rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                                    <th style={{ textAlign: 'left', padding: '0.75rem' }}>Uploaded</th>
                                    <th style={{ textAlign: 'left', padding: '0.75rem' }}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats.recentUploads.map((f) => (
                                    <tr key={f.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                        <td style={{ padding: '0.75rem' }}>{new Date(f.uploaded_at).toLocaleString()}</td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <span style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', background: f.status === 'PROCESSED' ? '#c6f6d5' : '#feebc8', color: f.status === 'PROCESSED' ? '#276749' : '#c05621' }}>
                                                {f.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    );
};

export default DashboardHome;
