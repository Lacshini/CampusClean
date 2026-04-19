import { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

export default function AnalyticsPage() {
  const [trend, setTrend] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [stats, setStats] = useState(null);
  const [workers, setWorkers] = useState([]);

  useEffect(() => {
    axios.get('/api/analytics/overview').then(r => setStats(r.data));
    axios.get('/api/analytics/trend').then(r => {
      const byDate = {};
      r.data.forEach(item => {
        const d = item._id.date;
        if (!byDate[d]) byDate[d] = { date: d, poor: 0, average: 0, good: 0 };
        byDate[d][item._id.status] = item.count;
      });
      setTrend(Object.values(byDate).slice(-14));
    });
    axios.get('/api/analytics/blocks').then(r => setBlocks(r.data));
    axios.get('/api/analytics/workers').catch(() => {}).then(r => r && setWorkers(r.data));
  }, []);

  const statusDistribution = stats ? [
    { name: 'Good', value: stats.goodRatings, color: 'var(--good)' },
    { name: 'Average', value: stats.averageRatings, color: '#c8942a' },
    { name: 'Poor', value: stats.poorRatings, color: 'var(--danger)' },
  ] : [];

  const tooltipStyle = {
    contentStyle: { fontSize: 12, fontFamily: 'Sora', border: '1px solid var(--border)', borderRadius: 8 },
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Cleanliness trends across campus</p>
        </div>
      </div>

      {stats && (
        <div className="grid-4" style={{ marginBottom: 24 }}>
          {[
            { label: 'Total Ratings', value: stats.totalRatings },
            { label: 'Good', value: stats.goodRatings, color: 'var(--good)' },
            { label: 'Average', value: stats.averageRatings, color: '#c8942a' },
            { label: 'Poor', value: stats.poorRatings, color: 'var(--danger)' },
          ].map(s => (
            <div key={s.label} className="card">
              <div className="card-title">{s.label}</div>
              <div className="stat-value" style={{ color: s.color || 'var(--text)' }}>{s.value}</div>
            </div>
          ))}
        </div>
      )}

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>Rating Trend — Last 14 Days</div>
        {trend.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trend} margin={{ left: -20, right: 10 }}>
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={d => d.slice(5)} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip {...tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="good" stroke="var(--good)" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="average" stroke="#c8942a" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="poor" stroke="var(--danger)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        ) : <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No trend data yet</p>}
      </div>

      <div className="grid-2">
        <div className="card">
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>Block Performance</div>
          {blocks.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={blocks} margin={{ left: -20 }}>
                <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                <Tooltip {...tooltipStyle} formatter={v => [Number(v).toFixed(2), 'Avg Rating']} />
                <Bar dataKey="avgRating" radius={[4, 4, 0, 0]}>
                  {blocks.map((b, i) => (
                    <Cell key={i} fill={b.avgRating < 2.5 ? '#8b1a1a' : b.avgRating < 3.5 ? '#c8942a' : '#1a5c2d'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No data yet</p>}
        </div>

        <div className="card">
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>Task Resolution</div>
          {stats && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 8 }}>
              {[
                { label: 'Pending Tasks', value: stats.pendingTasks, color: 'var(--warn)' },
                { label: 'Completed Tasks', value: stats.completedTasks, color: 'var(--good)' },
                { label: 'Avg Response Time', value: `${stats.avgResponseTime} min`, color: 'var(--accent)' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{item.label}</span>
                  <span style={{ fontSize: 18, fontWeight: 600, fontFamily: 'JetBrains Mono, monospace', color: item.color }}>
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {workers.length > 0 && (
        <div className="card" style={{ marginTop: 24 }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>MGS Worker Performance</div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '8px 12px', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid var(--border)' }}>Worker</th>
                <th style={{ textAlign: 'left', padding: '8px 12px', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid var(--border)' }}>Block</th>
                <th style={{ textAlign: 'left', padding: '8px 12px', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid var(--border)' }}>Tasks</th>
                <th style={{ textAlign: 'left', padding: '8px 12px', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid var(--border)' }}>Completed</th>
                <th style={{ textAlign: 'left', padding: '8px 12px', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid var(--border)' }}>Rate</th>
                <th style={{ textAlign: 'left', padding: '8px 12px', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid var(--border)' }}>Avg Response</th>
              </tr>
            </thead>
            <tbody>
              {workers.map((w, i) => (
                <tr key={i}>
                  <td style={{ padding: '10px 12px', fontWeight: 500, borderBottom: '1px solid var(--border)' }}>{w.name}</td>
                  <td style={{ padding: '10px 12px', color: 'var(--text-muted)', borderBottom: '1px solid var(--border)' }}>{w.assignedBlock || '—'}</td>
                  <td style={{ padding: '10px 12px', fontFamily: 'JetBrains Mono, monospace', borderBottom: '1px solid var(--border)' }}>{w.total}</td>
                  <td style={{ padding: '10px 12px', fontFamily: 'JetBrains Mono, monospace', color: 'var(--good)', borderBottom: '1px solid var(--border)' }}>{w.completed}</td>
                  <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 1, height: 5, background: 'var(--surface-2)', borderRadius: 3, overflow: 'hidden', maxWidth: 60 }}>
                        <div style={{ height: '100%', width: `${w.completionRate}%`, background: w.completionRate >= 80 ? 'var(--good)' : w.completionRate >= 50 ? '#c8942a' : 'var(--danger)', borderRadius: 3 }} />
                      </div>
                      <span style={{ fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}>{w.completionRate}%</span>
                    </div>
                  </td>
                  <td style={{ padding: '10px 12px', fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: 'var(--text-muted)', borderBottom: '1px solid var(--border)' }}>
                    {w.avgResponseMinutes > 0 ? `${w.avgResponseMinutes} min` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
