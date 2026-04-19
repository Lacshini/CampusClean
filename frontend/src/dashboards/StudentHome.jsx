import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import StarRating from '../components/StarRating';

const typeColors = {
  washroom: { bg: '#e8eef8', color: '#1a3a6b' },
  corridor: { bg: '#f0ede8', color: '#5a4a2d' },
  classroom: { bg: '#e8f0ea', color: '#1a5c2d' },
  cafeteria: { bg: '#fdf0e6', color: '#b85c00' },
  lab: { bg: '#f5e8f5', color: '#5a1a6b' },
};

export default function StudentHome() {
  const [locations, setLocations] = useState([]);
  const [filter, setFilter] = useState({ type: '', block: '' });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const params = {};
    if (filter.type) params.type = filter.type;
    if (filter.block) params.block = filter.block;
    axios.get('/api/locations', { params })
      .then(res => setLocations(res.data))
      .finally(() => setLoading(false));
  }, [filter]);

  const blocks = [...new Set(locations.map(l => l.block))].sort();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Campus Locations</h1>
          <p className="page-subtitle">Select a location to rate its cleanliness</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        <select className="form-input" style={{ width: 160 }} value={filter.type}
          onChange={e => setFilter({ ...filter, type: e.target.value })}>
          <option value="">All types</option>
          <option value="washroom">Washroom</option>
          <option value="corridor">Corridor</option>
          <option value="classroom">Classroom</option>
          <option value="cafeteria">Cafeteria</option>
          <option value="lab">Lab</option>
        </select>
        <select className="form-input" style={{ width: 160 }} value={filter.block}
          onChange={e => setFilter({ ...filter, block: e.target.value })}>
          <option value="">All blocks</option>
          {blocks.map(b => <option key={b} value={b}>{b}</option>)}
        </select>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading locations...</p>
      ) : locations.length === 0 ? (
        <div className="empty-state">
          <h3>No locations found</h3>
          <p>Try changing the filters</p>
        </div>
      ) : (
        <div className="grid-3">
          {locations.map(loc => {
            const tc = typeColors[loc.type] || { bg: 'var(--surface-2)', color: 'var(--text-muted)' };
            return (
              <div key={loc._id} className="card" style={{ cursor: 'pointer', transition: 'box-shadow 0.15s' }}
                onClick={() => navigate(`/rate/${loc._id}`)}
                onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
                onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20, background: tc.bg, color: tc.color, textTransform: 'capitalize' }}>
                    {loc.type}
                  </span>
                  {loc.averageRating > 0 && (
                    <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13, fontWeight: 500, color: 'var(--text-muted)' }}>
                      {Number(loc.averageRating).toFixed(1)}
                    </span>
                  )}
                </div>

                <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 4, letterSpacing: '-0.2px' }}>{loc.name}</h3>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>{loc.block}{loc.floor ? ` — ${loc.floor}` : ''}</p>

                {loc.averageRating > 0 && (
                  <StarRating value={Math.round(loc.averageRating)} readonly size={14} />
                )}

                <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {loc.totalRatings} rating{loc.totalRatings !== 1 ? 's' : ''}
                  </span>
                  {loc.lastCleaned && (
                    <span style={{ fontSize: 11, color: 'var(--good)', fontWeight: 500 }}>
                      Cleaned {new Date(loc.lastCleaned).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
