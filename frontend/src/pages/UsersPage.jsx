import { useState, useEffect } from 'react';
import axios from 'axios';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    axios.get('/api/auth/users').then(r => setUsers(r.data));
  }, []);

  const roleBadgeStyle = {
    student: { bg: '#e8eef8', color: '#1a3a6b' },
    faculty: { bg: '#f5e8f5', color: '#5a1a6b' },
    mgs_worker: { bg: '#e8f0ea', color: '#1a5c2d' },
    admin: { bg: '#fdf0e6', color: '#b85c00' },
  };

  const filtered = filter ? users.filter(u => u.role === filter) : users;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">{users.length} registered users</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {['', 'student', 'faculty', 'mgs_worker', 'admin'].map(r => (
          <button key={r} className={`btn ${filter === r ? 'btn-primary' : 'btn-outline'}`}
            style={{ fontSize: 12 }} onClick={() => setFilter(r)}>
            {r === '' ? 'All' : r.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Department</th>
                <th>Block</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(user => {
                const rb = roleBadgeStyle[user.role] || {};
                return (
                  <tr key={user._id}>
                    <td style={{ fontWeight: 500 }}>{user.name}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{user.email}</td>
                    <td>
                      <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20,
                        background: rb.bg, color: rb.color, textTransform: 'capitalize' }}>
                        {user.role.replace('_', ' ')}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{user.department || '—'}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{user.assignedBlock || '—'}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
