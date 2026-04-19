import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function WorkerProfile() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentCompleted, setRecentCompleted] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/tasks/my').then(res => {
      const tasks = res.data;
      const completed = tasks.filter(t => t.status === 'completed');
      const pending = tasks.filter(t => t.status === 'pending');
      const inProgress = tasks.filter(t => t.status === 'in_progress');

      // Avg response time
      let avgTime = 0;
      const timed = completed.filter(t => t.completedAt);
      if (timed.length > 0) {
        const total = timed.reduce((s, t) => s + (new Date(t.completedAt) - new Date(t.createdAt)), 0);
        avgTime = Math.round(total / timed.length / 60000);
      }

      setStats({
        total: tasks.length,
        completed: completed.length,
        pending: pending.length,
        inProgress: inProgress.length,
        avgTime,
        completionRate: tasks.length > 0 ? Math.round((completed.length / tasks.length) * 100) : 0,
      });

      setRecentCompleted(completed.slice(0, 5));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <p style={{ color: 'var(--text-muted)' }}>Loading...</p>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">{user?.assignedBlock || 'Campus'} — performance overview</p>
        </div>
      </div>

      {/* Profile card */}
      <div className="card" style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{
          width: 52, height: 52, borderRadius: '50%',
          background: 'var(--accent-light)', color: 'var(--accent)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 20, fontWeight: 600, flexShrink: 0,
        }}>
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <div style={{ fontWeight: 600, fontSize: 16 }}>{user?.name}</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>MGS Worker — {user?.assignedBlock || 'General'}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{user?.email}</div>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid-4" style={{ marginBottom: 24 }}>
          {[
            { label: 'Tasks Assigned', value: stats.total, color: 'var(--text)' },
            { label: 'Completed', value: stats.completed, color: 'var(--good)' },
            { label: 'Completion Rate', value: `${stats.completionRate}%`, color: 'var(--accent)' },
            { label: 'Avg Response', value: `${stats.avgTime}m`, color: 'var(--warn)' },
          ].map(s => (
            <div key={s.label} className="card">
              <div className="card-title">{s.label}</div>
              <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Progress bar */}
      {stats && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 12 }}>Task breakdown</div>
          <div style={{ display: 'flex', gap: 12, marginBottom: 10 }}>
            {[
              { label: 'Completed', count: stats.completed, color: 'var(--good)' },
              { label: 'In Progress', count: stats.inProgress, color: '#1a3a6b' },
              { label: 'Pending', count: stats.pending, color: 'var(--warn)' },
            ].map(item => (
              <div key={item.label} style={{ flex: 1 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{item.label}</div>
                <div style={{ height: 6, borderRadius: 3, background: 'var(--surface-2)', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: stats.total ? `${(item.count / stats.total) * 100}%` : '0%',
                    background: item.color,
                    borderRadius: 3,
                    transition: 'width 0.6s ease',
                  }} />
                </div>
                <div style={{ fontSize: 12, fontFamily: 'JetBrains Mono, monospace', marginTop: 4, color: item.color, fontWeight: 500 }}>
                  {item.count}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent completed */}
      <div className="card">
        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>Recently completed</div>
        {recentCompleted.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No completed tasks yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {recentCompleted.map((task, i) => (
              <div key={task._id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '11px 0',
                borderBottom: i < recentCompleted.length - 1 ? '1px solid var(--border)' : 'none',
              }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{task.location?.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{task.location?.block}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 12, color: 'var(--good)', fontWeight: 500 }}>
                    {task.completedAt
                      ? `${Math.round((new Date(task.completedAt) - new Date(task.createdAt)) / 60000)} min`
                      : '—'}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {task.completedAt ? new Date(task.completedAt).toLocaleDateString() : ''}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
