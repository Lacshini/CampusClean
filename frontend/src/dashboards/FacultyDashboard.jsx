import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function FacultyDashboard() {
  const [poorRatings, setPoorRatings] = useState([]);
  const [locations, setLocations] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('/api/ratings/poor').then(r => setPoorRatings(r.data));
    axios.get('/api/locations').then(r => setLocations(r.data));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Faculty View</h1>
          <p className="page-subtitle">Report issues and monitor unresolved complaints</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/admin/analytics')}>
          View Analytics
        </button>
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card" style={{ cursor: 'default' }}>
          <div className="card-title">Unresolved Complaints</div>
          <div className="stat-value" style={{ color: 'var(--danger)' }}>{poorRatings.length}</div>
        </div>
        <div className="card">
          <div className="card-title">Total Locations</div>
          <div className="stat-value">{locations.length}</div>
        </div>
      </div>

      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: 15, fontWeight: 600 }}>Unresolved Poor Ratings</h2>
      </div>

      {poorRatings.length === 0 ? (
        <div className="empty-state">
          <h3>No unresolved complaints</h3>
          <p>Campus is looking clean.</p>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Location</th>
                  <th>Block</th>
                  <th>Reported By</th>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th>Time</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {poorRatings.map(r => (
                  <tr key={r._id}>
                    <td style={{ fontWeight: 500 }}>{r.location?.name}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{r.location?.block}</td>
                    <td style={{ fontSize: 13 }}>{r.ratedBy?.name} <span style={{ color: 'var(--text-muted)', textTransform: 'capitalize' }}>({r.ratedBy?.role})</span></td>
                    <td style={{ fontFamily: 'JetBrains Mono, monospace' }}>{r.rating}/5</td>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12, color: 'var(--text-muted)' }}>
                      {r.comment || '—'}
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {new Date(r.createdAt).toLocaleString()}
                    </td>
                    <td>
                      <button className="btn btn-outline" style={{ fontSize: 11, padding: '4px 10px' }}
                        onClick={() => navigate(`/rate/${r.location?._id}`)}>
                        Rate again
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
