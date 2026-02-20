import { useState, useEffect } from 'react';
import api from '../api/axios';

const Payroll = () => {
    const [activeTab, setActiveTab] = useState('run');
    const [message, setMessage] = useState('');

    // Run Payroll State
    const [month, setMonth] = useState('');
    const [year, setYear] = useState('');

    // Structures State
    const [employees, setEmployees] = useState([]);
    const [structures, setStructures] = useState([]);
    const [editingStructure, setEditingStructure] = useState(null); // Employee ID -> Form Data

    // History State
    const [payslips, setPayslips] = useState([]);

    useEffect(() => {
        if (activeTab === 'structures') fetchStructures();
        if (activeTab === 'history') fetchHistory();
    }, [activeTab]);

    const fetchStructures = async () => {
        try {
            const [empRes, structRes] = await Promise.all([
                api.get('employees/'),
                api.get('salary-structures/')
            ]);
            setEmployees(empRes.data);
            setStructures(structRes.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchHistory = async () => {
        try {
            const res = await api.get('payslips/');
            const data = res.data;
            const list = Array.isArray(data) ? data : (data?.results ?? []);
            setPayslips(list);
        } catch (err) {
            console.error(err);
            setPayslips([]);
        }
    };

    const handleGenerate = async () => {
        const monthNum = month === '' || month == null ? null : Number(month);
        const yearNum = year === '' || year == null ? null : Number(year);
        if (monthNum == null || yearNum == null || Number.isNaN(monthNum) || Number.isNaN(yearNum)) {
            setMessage('Please enter both Month (1-12) and Year.');
            return;
        }
        if (monthNum < 1 || monthNum > 12) {
            setMessage('Month must be between 1 and 12.');
            return;
        }
        if (yearNum < 2000 || yearNum > 2100) {
            setMessage('Year must be between 2000 and 2100.');
            return;
        }
        try {
            setMessage('Generating...');
            const res = await api.post('payslips/generate/', { month: monthNum, year: yearNum });
            const msg = res.data.message || 'Done.';
            const errs = res.data.errors || [];
            setMessage(errs.length ? `${msg} ${errs.length} issue(s): ${errs.join('; ')}` : msg);
            setActiveTab('history');
            await fetchHistory();
        } catch (err) {
            const data = err.response?.data;
            const status = err.response?.status;
            let errMsg = 'Error generating payroll.';
            if (data && typeof data === 'object') {
                if (data.error) errMsg = data.error;
                else if (data.detail) errMsg = typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail);
                else if (Object.keys(data).length) errMsg = JSON.stringify(data);
            } else if (data && typeof data === 'string') errMsg = data;
            if (status) errMsg = `[${status}] ${errMsg}`;
            setMessage(errMsg);
        }
    };

    const handleSaveStructure = async (e) => {
        e.preventDefault();
        const data = editingStructure;
        // Check if structure exists for this employee
        const existing = structures.find(s => s.employee === data.employee);

        try {
            if (existing) {
                await api.patch(`salary-structures/${existing.id}/`, data);
            } else {
                await api.post('salary-structures/', data);
            }
            setEditingStructure(null);
            fetchStructures();
        } catch (err) {
            console.error(err);
            alert("Failed to save structure");
        }
    };

    const handleDownload = async (id) => {
        try {
            const res = await api.get(`payslips/${id}/download/`, { responseType: 'blob' });
            const blob = res.data instanceof Blob ? res.data : new Blob([res.data]);
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            const disposition = res.headers?.['content-disposition'];
            const filename = disposition?.match(/filename="?([^";]+)"?/)?.[1] || 'payslip.pdf';
            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error(err);
            alert("Failed to download");
        }
    };

    const renderRunPayroll = () => (
        <div style={{ padding: '2rem', background: 'white', borderRadius: '8px' }}>
            <h3>Run Payroll Batch</h3>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginTop: '1rem' }}>
                <input type="number" placeholder="Month (1-12)" value={month} onChange={e => setMonth(e.target.value)} style={{ padding: '0.5rem' }} />
                <input type="number" placeholder="Year" value={year} onChange={e => setYear(e.target.value)} style={{ padding: '0.5rem' }} />
                <button onClick={handleGenerate} style={{ padding: '0.5rem 1rem', background: '#6610f2', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                    Run Payroll
                </button>
            </div>
            {message && <p style={{ marginTop: '1rem' }}>{message}</p>}
        </div>
    );

    const renderStructures = () => (
        <div>
            <h3>Salary Structures</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
                {employees.map(emp => {
                    const struct = structures.find(s => s.employee === emp.id);
                    const isEditing = editingStructure?.employee === emp.id;

                    return (
                        <div key={emp.id} style={{ background: 'white', padding: '1rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                            <h4>{emp.user.username}</h4>
                            <p style={{ color: '#666' }}>{emp.designation_details?.title || 'No Designation'}</p>

                            {isEditing ? (
                                <form onSubmit={handleSaveStructure} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
                                    <label>Basic: <input type="number" value={editingStructure.basic_salary} onChange={e => setEditingStructure({ ...editingStructure, basic_salary: e.target.value })} required /></label>
                                    <label>HRA: <input type="number" value={editingStructure.hra} onChange={e => setEditingStructure({ ...editingStructure, hra: e.target.value })} /></label>
                                    <label>Allowances: <input type="number" value={editingStructure.other_allowances} onChange={e => setEditingStructure({ ...editingStructure, other_allowances: e.target.value })} /></label>
                                    <label>PF Rate (%): <input type="number" value={editingStructure.pf_deduction_rate} onChange={e => setEditingStructure({ ...editingStructure, pf_deduction_rate: e.target.value })} /></label>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button type="submit" style={{ flex: 1, background: '#28a745', color: 'white', border: 'none', padding: '0.25rem', borderRadius: '4px' }}>Save</button>
                                        <button type="button" onClick={() => setEditingStructure(null)} style={{ flex: 1, background: '#6c757d', color: 'white', border: 'none', padding: '0.25rem', borderRadius: '4px' }}>Cancel</button>
                                    </div>
                                </form>
                            ) : (
                                <div style={{ marginTop: '1rem' }}>
                                    {struct ? (
                                        <>
                                            <p>Basic: {struct.basic_salary}</p>
                                            <p>HRA: {struct.hra}</p>
                                            <p>Total: {parseFloat(struct.basic_salary) + parseFloat(struct.hra) + parseFloat(struct.other_allowances)}</p>
                                        </>
                                    ) : <p style={{ color: '#dc3545' }}>Not Configured</p>}
                                    <button
                                        onClick={() => setEditingStructure(struct ? { ...struct } : { employee: emp.id, basic_salary: '', hra: 0, other_allowances: 0, pf_deduction_rate: 12, esi_enabled: true })}
                                        style={{ width: '100%', marginTop: '0.5rem', padding: '0.5rem', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                    >
                                        {struct ? 'Edit Structure' : 'Set Structure'}
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );

    const renderHistory = () => (
        <div>
            <h3>Payslip History</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: '8px', marginTop: '1rem' }}>
                <thead>
                    <tr style={{ borderBottom: '2px solid #eee' }}>
                        <th style={{ textAlign: 'left', padding: '1rem' }}>Employee</th>
                        <th style={{ textAlign: 'left', padding: '1rem' }}>Period</th>
                        <th style={{ textAlign: 'left', padding: '1rem' }}>Net Salary</th>
                        <th style={{ textAlign: 'left', padding: '1rem' }}>Generated At</th>
                        <th style={{ textAlign: 'left', padding: '1rem' }}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {payslips.length === 0 ? (
                        <tr>
                            <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: '#718096' }}>
                                No payslips yet. Run payroll for a month/year to generate payslips.
                            </td>
                        </tr>
                    ) : (
                        payslips.map(ps => (
                            <tr key={ps.id} style={{ borderBottom: '1px solid #eee' }}>
                                <td style={{ padding: '1rem' }}>{ps.employee_name ?? '—'}</td>
                                <td style={{ padding: '1rem' }}>{ps.month}/{ps.year}</td>
                                <td style={{ padding: '1rem' }}>{ps.net_salary != null ? Number(ps.net_salary).toLocaleString() : '—'}</td>
                                <td style={{ padding: '1rem' }}>{ps.generated_at ? new Date(ps.generated_at).toLocaleDateString() : '—'}</td>
                                <td style={{ padding: '1rem' }}>
                                    <button
                                        onClick={() => handleDownload(ps.id)}
                                        style={{ padding: '0.25rem 0.5rem', background: '#17a2b8', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                    >
                                        Download PDF
                                    </button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );

    return (
        <div>
            <h2>Payroll Management</h2>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                <button
                    onClick={() => setActiveTab('run')}
                    style={{ padding: '0.5rem 1rem', background: activeTab === 'run' ? '#6610f2' : 'white', color: activeTab === 'run' ? 'white' : 'black', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                    Run Payroll
                </button>
                <button
                    onClick={() => setActiveTab('structures')}
                    style={{ padding: '0.5rem 1rem', background: activeTab === 'structures' ? '#6610f2' : 'white', color: activeTab === 'structures' ? 'white' : 'black', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                    Salary Structures
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    style={{ padding: '0.5rem 1rem', background: activeTab === 'history' ? '#6610f2' : 'white', color: activeTab === 'history' ? 'white' : 'black', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                    History
                </button>
            </div>

            {activeTab === 'run' && renderRunPayroll()}
            {activeTab === 'structures' && renderStructures()}
            {activeTab === 'history' && renderHistory()}
        </div>
    );
};

export default Payroll;
