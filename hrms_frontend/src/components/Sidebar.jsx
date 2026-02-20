import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const role = user?.role || 'EMPLOYEE';

    return (
        <div style={{ width: '250px', background: '#333', color: 'white', height: '100vh', padding: '1rem', display: 'flex', flexDirection: 'column' }}>
            <h3>HRMS ({role})</h3>
            <ul style={{ listStyle: 'none', padding: 0, marginTop: '2rem', flexGrow: 1 }}>
                <li style={{ marginBottom: '1rem' }}><Link to="/dashboard" style={{ color: 'white', textDecoration: 'none' }}>Home</Link></li>

                {(role === 'ADMIN' || role === 'HR') && (
                    <>
                        <li style={{ marginBottom: '1rem' }}><Link to="/dashboard/employees" style={{ color: 'white', textDecoration: 'none' }}>Employees</Link></li>
                        <li style={{ marginBottom: '1rem' }}><Link to="/dashboard/attendance-upload" style={{ color: 'white', textDecoration: 'none' }}>Upload Attendance</Link></li>
                        <li style={{ marginBottom: '1rem' }}><Link to="/dashboard/payroll" style={{ color: 'white', textDecoration: 'none' }}>Payroll</Link></li>
                    </>
                )}

                {role === 'EMPLOYEE' && (
                    <>
                        <li style={{ marginBottom: '1rem' }}><Link to="/dashboard/my-profile" style={{ color: 'white', textDecoration: 'none' }}>My Profile</Link></li>
                        <li style={{ marginBottom: '1rem' }}><Link to="/dashboard/my-attendance" style={{ color: 'white', textDecoration: 'none' }}>My Attendance</Link></li>
                        <li style={{ marginBottom: '1rem' }}><Link to="/dashboard/my-payslips" style={{ color: 'white', textDecoration: 'none' }}>My Payslips</Link></li>
                    </>
                )}
            </ul>
            <button onClick={logout} style={{ padding: '0.5rem', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                Logout
            </button>
        </div>
    );
};

export default Sidebar;
