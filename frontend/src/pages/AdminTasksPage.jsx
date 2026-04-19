import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function AdminTasksPage() {
  const [tasks, setTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  const fetch = () => {
    const params = statusFilter ? { status: statusFilter } : {};
    axios.get('/api/tasks', { params })
      .then(r => setTasks(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, [statusFilter]);

  const counts = {
    '': tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
  };

  const priorityOrder = { high: 0, medium: 1, low: 2 };
  const sorted = [...tasks].sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">All Tasks</h1>
          <p className="page-subtitle">Cleanliness tasks across campus</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {[
          { key: '', label: 'All' },
          { key: 'pending', label: 'Pending' },
          { key: 'in_progress', label: 'In Progress' },
          { key: 'completed', label: 'Completed' },
        ].map(tab => (
          <button key={tab.key}
            className={`btn ${statusFilter === tab.key ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setStatusFilter(tab.key)}>
            {tab.label}
            {counts[tab.key] > 0 && (
              <span style={{
                marginLeft: 4, fontSize: 11,
                background: statusFilter === tab.key ? 'rgba(255,255,255,0.25)' : 'var(--surface-2)',
                borderRadius: 10, padding: '0 6px',
              }}>{counts[tab.key]}</span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading...</p>
      ) : sorted.length === 0 ? (
        <div className="empty-state">
          <h3>No tasks found</h3>
          <p>Tasks are created automatically when an area is rated poor.</p>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Location</th>
                  <th>Block</th>
                  <th>Assigned To</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Resolved</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {sorted.map(task => (
                  <>
                    <tr key={task._id} style={{ cursor: 'pointer' }} onClick={() => setExpandedId(expandedId === task._id ? null : task._id)}>
                      <td style={{ fontWeight: 500 }}>{task.location?.name}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{task.location?.block}</td>
                      <td style={{ fontSize: 13 }}>{task.assignedTo?.name || '—'}</td>
                      <td><span className={`badge badge-${task.priority}`}>{task.priority}</span></td>
                      <td><span className={`badge badge-${task.status}`}>{task.status.replace('_', ' ')}</span></td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {new Date(task.createdAt).toLocaleDateString()}
                      </td>
                      <td style={{ fontSize: 12, color: task.completedAt ? 'var(--good)' : 'var(--text-muted)' }}>
                        {task.completedAt ? new Date(task.completedAt).toLocaleDateString() : '—'}
                      </td>
                      <td>
                        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"
                          style={{ transform: expandedId === task._id ? 'rotate(180deg)' : 'none', transition: '0.2s', color: 'var(--text-muted)' }}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                        </svg>
                      </td>
                    </tr>
                    {expandedId === task._id && (
                      <tr key={`${task._id}-expand`}>
                        <td colSpan={8} style={{ background: 'var(--surface-2)', padding: '14px 16px' }}>
                          <div style={{ display: 'flex', gap: 32 }}>
                            {task.triggeredBy?.comment && (
                              <div>
                                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>Report comment</div>
                                <div style={{ fontSize: 13 }}>"{task.triggeredBy.comment}"</div>
                              </div>
                            )}
                            {task.triggeredBy?.photos?.length > 0 && (
                              <div>
                                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>Photos</div>
                                <div style={{ display: 'flex', gap: 8 }}>
                                  {task.triggeredBy.photos.map((p, i) => (
                                    <img key={i} src={p} alt="evidence" style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--border)', cursor: 'pointer' }}
                                      onClick={() => window.open(p, '_blank')} />
                                  ))}
                                </div>
                              </div>
                            )}
                            {task.afterPhoto && (
                              <div>
                                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>After cleaning</div>
                                <img src={task.afterPhoto} alt="after" style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--border)', cursor: 'pointer' }}
                                  onClick={() => window.open(task.afterPhoto, '_blank')} />
                              </div>
                            )}
                            {task.notes && (
                              <div>
                                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>Worker notes</div>
                                <div style={{ fontSize: 13 }}>{task.notes}</div>
                              </div>
                            )}
                            {task.completedAt && (
                              <div>
                                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>Response time</div>
                                <div style={{ fontSize: 13, fontFamily: 'JetBrains Mono, monospace' }}>
                                  {Math.round((new Date(task.completedAt) - new Date(task.createdAt)) / 60000)} min
                                </div>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
