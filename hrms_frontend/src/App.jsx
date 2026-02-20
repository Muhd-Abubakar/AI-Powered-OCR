import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import { AuthProvider, useAuth } from './context/AuthContext';
import Employees from './pages/Employees';
import AttendanceUpload from './pages/AttendanceUpload';
import Payroll from './pages/Payroll';
import DashboardHome from './pages/DashboardHome';

const PrivateRoute = ({ children }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) return <div>Loading...</div>;
    return user ? children : <Navigate to="/login" state={{ from: location }} replace />;
};

function App() {
    return (
        <Router>
            <AuthProvider>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>}>
                        <Route index element={<DashboardHome />} />
                        <Route path="employees" element={<Employees />} />
                        <Route path="attendance-upload" element={<AttendanceUpload />} />
                        <Route path="payroll" element={<Payroll />} />
                        <Route path="my-profile" element={<h2>My Profile (Coming Soon)</h2>} />
                        <Route path="my-attendance" element={<h2>My Attendance (Coming Soon)</h2>} />
                        <Route path="my-payslips" element={<h2>My Payslips (Coming Soon)</h2>} />
                    </Route>

                    <Route path="/" element={<Navigate to="/dashboard" />} />
                </Routes>
            </AuthProvider>
        </Router>
    );
}

export default App;
