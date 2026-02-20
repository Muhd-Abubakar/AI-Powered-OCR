import { useState, useEffect } from 'react';
import api from '../api/axios';

const AttendanceUpload = () => {
    const [file, setFile] = useState(null);
    const [status, setStatus] = useState('');
    const [uploads, setUploads] = useState([]);

    useEffect(() => {
        fetchUploads();
    }, []);

    const fetchUploads = async () => {
        try {
            const res = await api.get('attendance-files/');
            setUploads(res.data);
        } catch (err) {
            console.error("Failed to fetch uploads", err);
        }
    };

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleUpload = async () => {
        if (!file) return;
        const formData = new FormData();
        formData.append('image', file);

        try {
            setStatus('Uploading & Processing...');
            await api.post('attendance-files/', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            setStatus('Upload Successful! Processing in background.');
            setFile(null);
            fetchUploads();
        } catch (err) {
            setStatus('Upload Failed');
            console.error(err);
        }
    };

    return (
        <div>
            <h2>Upload Attendance Sheet</h2>
            <div style={{ background: 'white', padding: '2rem', borderRadius: '8px', maxWidth: '500px', marginBottom: '2rem' }}>
                <input type="file" onChange={handleFileChange} accept="image/*" />
                <button
                    onClick={handleUpload}
                    disabled={!file}
                    style={{ marginLeft: '1rem', padding: '0.5rem 1rem', background: file ? '#007bff' : '#ccc', color: 'white', border: 'none', borderRadius: '4px', cursor: file ? 'pointer' : 'default' }}
                >
                    Upload
                </button>
                {status && <p style={{ marginTop: '1rem', color: status.includes('Failed') ? 'red' : 'green' }}>{status}</p>}
            </div>

            <h3>Recent Uploads</h3>
            <div style={{ background: 'white', borderRadius: '8px', padding: '1rem' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ borderBottom: '2px solid #eee' }}>
                            <th style={{ textAlign: 'left', padding: '0.5rem' }}>ID</th>
                            <th style={{ textAlign: 'left', padding: '0.5rem' }}>Uploaded At</th>
                            <th style={{ textAlign: 'left', padding: '0.5rem' }}>Status</th>
                            <th style={{ textAlign: 'left', padding: '0.5rem' }}>Image</th>
                        </tr>
                    </thead>
                    <tbody>
                        {uploads.map(file => (
                            <tr key={file.id} style={{ borderBottom: '1px solid #eee' }}>
                                <td style={{ padding: '0.5rem' }}>{file.id.split('-')[0]}...</td>
                                <td style={{ padding: '0.5rem' }}>{new Date(file.uploaded_at).toLocaleString()}</td>
                                <td style={{ padding: '0.5rem' }}>
                                    <span style={{
                                        padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem',
                                        background: file.status === 'PROCESSED' ? '#d4edda' : '#fff3cd',
                                        color: file.status === 'PROCESSED' ? '#155724' : '#856404'
                                    }}>
                                        {file.status}
                                    </span>
                                </td>
                                <td style={{ padding: '0.5rem' }}>
                                    <a href={file.image?.startsWith('http') ? file.image : `${(import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')}${file.image || ''}`} target="_blank" rel="noopener noreferrer">View</a>
                                </td>
                            </tr>
                        ))}
                        {uploads.length === 0 && <tr><td colSpan="4" style={{ padding: '1rem', textAlign: 'center' }}>No uploads found</td></tr>}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AttendanceUpload;
