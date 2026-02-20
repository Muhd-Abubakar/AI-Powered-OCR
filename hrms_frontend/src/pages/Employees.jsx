import { useEffect, useState } from 'react';
import api from '../api/axios';

const Employees = () => {
    const [employees, setEmployees] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [designations, setDesignations] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        username: '', email: '', password: '',
        department: '', designation: '',
        joining_date: '', basic_salary: '',
        address: '', phone: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [empRes, deptRes, desigRes] = await Promise.all([
                api.get('employees/'),
                api.get('departments/'),
                api.get('designations/')
            ]);
            setEmployees(empRes.data);
            setDepartments(deptRes.data);
            setDesignations(desigRes.data);
        } catch (err) {
            console.error("Failed to fetch data", err);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('employees/', formData);
            setShowModal(false);
            fetchData(); // Refresh list
            setFormData({
                username: '', email: '', password: '',
                department: '', designation: '',
                joining_date: '', basic_salary: '',
                address: '', phone: ''
            });
        } catch (err) {
            console.error("Failed to create employee", err);
            alert("Failed to create employee");
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2>Employee Management</h2>
                <button
                    onClick={() => setShowModal(true)}
                    style={{ padding: '0.5rem 1rem', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                    Add Employee
                </button>
            </div>

            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center'
                }}>
                    <div style={{ background: 'white', padding: '2rem', borderRadius: '8px', width: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3>Add New Employee</h3>
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <input name="username" placeholder="Username" value={formData.username} onChange={handleChange} required style={{ padding: '0.5rem' }} />
                            <input name="email" type="email" placeholder="Email" value={formData.email} onChange={handleChange} required style={{ padding: '0.5rem' }} />
                            <input name="password" type="password" placeholder="Password" value={formData.password} onChange={handleChange} required style={{ padding: '0.5rem' }} />

                            <select name="department" value={formData.department} onChange={handleChange} style={{ padding: '0.5rem' }}>
                                <option value="">Select Department</option>
                                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                            </select>

                            <select name="designation" value={formData.designation} onChange={handleChange} style={{ padding: '0.5rem' }}>
                                <option value="">Select Designation</option>
                                {designations.map(d => <option key={d.id} value={d.id}>{d.title}</option>)}
                            </select>

                            <input name="joining_date" type="date" placeholder="Joining Date" value={formData.joining_date} onChange={handleChange} required style={{ padding: '0.5rem' }} />
                            <input name="basic_salary" type="number" placeholder="Basic Salary" value={formData.basic_salary} onChange={handleChange} required style={{ padding: '0.5rem' }} />
                            <textarea name="address" placeholder="Address" value={formData.address} onChange={handleChange} style={{ padding: '0.5rem' }} />
                            <input name="phone" placeholder="Phone" value={formData.phone} onChange={handleChange} style={{ padding: '0.5rem' }} />

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="submit" style={{ flex: 1, padding: '0.5rem', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Save</button>
                                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '0.5rem', background: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                <thead style={{ background: '#f8f9fa' }}>
                    <tr>
                        <th style={{ padding: '1rem', textAlign: 'left' }}>Username</th>
                        <th style={{ padding: '1rem', textAlign: 'left' }}>Email</th>
                        <th style={{ padding: '1rem', textAlign: 'left' }}>Department</th>
                        <th style={{ padding: '1rem', textAlign: 'left' }}>Designation</th>
                        <th style={{ padding: '1rem', textAlign: 'left' }}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {employees.map(emp => (
                        <tr key={emp.id} style={{ borderBottom: '1px solid #eee' }}>
                            <td style={{ padding: '1rem' }}>{emp.user?.username || emp.username}</td>
                            <td style={{ padding: '1rem' }}>{emp.user?.email || emp.email}</td>
                            <td style={{ padding: '1rem' }}>{emp.department_details?.name || '-'}</td>
                            <td style={{ padding: '1rem' }}>{emp.designation_details?.title || '-'}</td>
                            <td style={{ padding: '1rem' }}>
                                <button style={{ marginRight: '0.5rem', padding: '0.25rem 0.5rem', cursor: 'pointer' }}>Edit</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Employees;
