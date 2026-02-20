import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

const Register = () => {
    const [formData, setFormData] = useState({
        company_name: '',
        company_domain: '',
        username: '',
        email: '',
        password: ''
    });
    const navigate = useNavigate();
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('auth/register/', formData);
            alert('Registration successful! Please login.');
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
            console.error(err);
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
            <div style={{ padding: '2rem', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', borderRadius: '8px', background: 'white', width: '350px' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '1rem' }}>Register Company</h2>
                {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <input name="company_name" placeholder="Company Name" onChange={handleChange} required style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }} />
                    <input name="company_domain" placeholder="Domain (e.g. acme)" onChange={handleChange} required style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }} />
                    <input name="username" placeholder="Admin Username" onChange={handleChange} required style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }} />
                    <input name="email" type="email" placeholder="Email" onChange={handleChange} required style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }} />
                    <input name="password" type="password" placeholder="Password" onChange={handleChange} required style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }} />
                    <button type="submit" style={{ padding: '0.5rem', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                        Register
                    </button>
                </form>
                <p style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.9rem' }}>
                    Already have an account? <Link to="/login">Login</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
