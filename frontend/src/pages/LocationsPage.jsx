import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import RatingsDrawer from '../components/RatingsDrawer';

export default function LocationsPage() {
  const [locations, setLocations] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [qrModal, setQrModal] = useState(null);
  const [drawerLocation, setDrawerLocation] = useState(null);
  const [form, setForm] = useState({ name: '', type: 'washroom', block: '', floor: '', assignedWorker: '' });
  const [loading, setLoading] = useState(false);

  const fetch = () => {
    axios.get('/api/locations').then(r => setLocations(r.data));
    axios.get('/api/auth/users').then(r => setWorkers(r.data.filter(u => u.role === 'mgs_worker')));
  };

  useEffect(() => { fetch(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('/api/locations', form);
      toast.success('Location created');
      setShowForm(false);
      setForm({ name: '', type: 'washroom', block: '', floor: '', assignedWorker: '' });
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deactivate this location?')) return;
    await axios.delete(`/api/locations/${id}`);
    toast.success('Location deactivated');
    fetch();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Locations</h1>
          <p className="page-subtitle">Manage campus areas and QR codes</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Location'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>New Location</div>
          <form onSubmit={handleCreate}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Name</label>
                <input className="form-input" placeholder="e.g. Ground Floor Washroom" value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-input" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  <option value="washroom">Washroom</option>
                  <option value="corridor">Corridor</option>
                  <option value="classroom">Classroom</option>
                  <option value="cafeteria">Cafeteria</option>
                  <option value="lab">Lab</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Block</label>
                <input className="form-input" placeholder="e.g. A Block" value={form.block}
                  onChange={e => setForm({ ...form, block: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Floor (optional)</label>
                <input className="form-input" placeholder="e.g. Ground Floor" value={form.floor}
                  onChange={e => setForm({ ...form, floor: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Assign Worker</label>
                <select className="form-input" value={form.assignedWorker}
                  onChange={e => setForm({ ...form, assignedWorker: e.target.value })}>
                  <option value="">Auto-assign</option>
                  {workers.map(w => <option key={w._id} value={w._id}>{w.name}</option>)}
                </select>
              </div>
            </div>
            <button className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Location'}
            </button>
          </form>
        </div>
      )}

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Block</th>
                <th>Avg Rating</th>
                <th>Worker</th>
                <th>Last Cleaned</th>
                <th>QR</th>
                <th>History</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {locations.map(loc => (
                <tr key={loc._id}>
                  <td style={{ fontWeight: 500 }}>{loc.name}</td>
                  <td style={{ textTransform: 'capitalize', color: 'var(--text-muted)' }}>{loc.type}</td>
                  <td>{loc.block}</td>
                  <td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13 }}>
                    {loc.averageRating > 0 ? Number(loc.averageRating).toFixed(1) : '—'}
                    <span style={{ color: 'var(--text-muted)', fontSize: 11, marginLeft: 4 }}>
                      {loc.totalRatings > 0 ? `(${loc.totalRatings})` : ''}
                    </span>
                  </td>
                  <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    {loc.assignedWorker?.name || '—'}
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {loc.lastCleaned ? new Date(loc.lastCleaned).toLocaleDateString() : '—'}
                  </td>
                  <td>
                    {loc.qrCode && (
                      <button className="btn btn-outline" style={{ fontSize: 11, padding: '4px 10px' }}
                        onClick={() => setQrModal(loc)}>
                        View QR
                      </button>
                    )}
                  </td>
                  <td>
                    <button className="btn btn-outline" style={{ fontSize: 11, padding: '4px 10px' }}
                      onClick={() => setDrawerLocation(loc)}>
                      History
                    </button>
                  </td>
                  <td>
                    <button className="btn btn-danger" style={{ fontSize: 11, padding: '4px 10px' }}
                      onClick={() => handleDelete(loc._id)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {qrModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}
          onClick={() => setQrModal(null)}>
          <div className="card" style={{ maxWidth: 320, width: '100%', textAlign: 'center' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ marginBottom: 4, fontSize: 15, fontWeight: 600 }}>{qrModal.name}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 16 }}>{qrModal.block}</p>
            <img src={qrModal.qrCode} alt="QR Code" style={{ width: 200, height: 200, margin: '0 auto', display: 'block', borderRadius: 8 }} />
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 12 }}>Scan to rate this location</p>
            <button className="btn btn-outline" style={{ marginTop: 16, width: '100%', justifyContent: 'center' }}
              onClick={() => setQrModal(null)}>
              Close
            </button>
          </div>
        </div>
      )}

      <RatingsDrawer location={drawerLocation} onClose={() => setDrawerLocation(null)} />
    </div>
  );
}
