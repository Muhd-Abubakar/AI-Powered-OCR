import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

const Dashboard = () => {
    return (
        <div style={{ display: 'flex' }}>
            <Sidebar />
            <div style={{ flexGrow: 1, padding: '2rem', background: '#f5f7fa', minHeight: '100vh', overflowY: 'auto' }}>
                <Outlet />
            </div>
        </div>
    );
};

export default Dashboard;
