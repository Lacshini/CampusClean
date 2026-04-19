import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [worstLocations, setWorstLocations] = useState([]);
  const [blockData, setBlockData] = useState([]);
  const [recentTasks, setRecentTasks] = useState([]);

  useEffect(() => {
    axios.get('/api/analytics/overview').then(r => setStats(r.data));
    axios.get('/api/analytics/worst-locations').then(r => setWorstLocations(r.data.slice(0, 5)));
    axios.get('/api/analytics/blocks').then(r => setBlockData(r.data));
    axios.get('/api/tasks?status=pending').then(r => setRecentTasks(r.data.slice(0, 8)));
  }, []);

  const statCards = stats ? [
    { label: 'Total Ratings', value: stats.totalRatings, color: 'var(--text)' },
    { label: 'Poor Ratings', value: stats.poorRatings, color: 'var(--danger)' },
    { label: 'Pending Tasks', value: stats.pendingTasks, color: 'var(--warn)' },
    { label: 'Avg Response', value: `${stats.avgResponseTime}m`, color: 'var(--accent)' },
  ] : [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Campus cleanliness overview</p>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 24 }}>
        {statCards.map(s => (
          <div key={s.label} className="card">
            <div className="card-title">{s.label}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value ?? '—'}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <div style={{ marginBottom: 16, fontWeight: 600, fontSize: 14 }}>Rating by Block</div>
          {blockData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={blockData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ fontSize: 12, fontFamily: 'Sora', border: '1px solid var(--border)', borderRadius: 8 }}
                  formatter={(v) => [Number(v).toFixed(2), 'Avg Rating']}
                />
                <Bar dataKey="avgRating" radius={[4, 4, 0, 0]}>
                  {blockData.map((entry, i) => (
                    <Cell key={i} fill={entry.avgRating < 2.5 ? '#8b1a1a' : entry.avgRating < 3.5 ? '#c8942a' : '#1a5c2d'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No data yet</p>}
        </div>

        <div className="card">
          <div style={{ marginBottom: 16, fontWeight: 600, fontSize: 14 }}>Areas Needing Attention</div>
          {worstLocations.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {worstLocations.map((loc, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{loc.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{loc.block} — {loc.type}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--danger)', fontFamily: 'JetBrains Mono, monospace' }}>
                      {loc.poorCount} poor
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      avg {Number(loc.averageRating).toFixed(1)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No data yet</p>}
        </div>
      </div>

      <div className="card">
        <div style={{ marginBottom: 16, fontWeight: 600, fontSize: 14 }}>Pending Tasks</div>
        {recentTasks.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No pending tasks</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Location</th>
                  <th>Block</th>
                  <th>Assigned To</th>
                  <th>Priority</th>
                  <th>Reported</th>
                </tr>
              </thead>
              <tbody>
                {recentTasks.map(task => (
                  <tr key={task._id}>
                    <td style={{ fontWeight: 500 }}>{task.location?.name}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{task.location?.block}</td>
                    <td>{task.assignedTo?.name || '—'}</td>
                    <td><span className={`badge badge-${task.priority}`}>{task.priority}</span></td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                      {new Date(task.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
