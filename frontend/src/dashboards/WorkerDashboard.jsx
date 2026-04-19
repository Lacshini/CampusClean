import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useSocket } from '../context/SocketContext';

const priorityOrder = { high: 0, medium: 1, low: 2 };

export default function WorkerDashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [updatingId, setUpdatingId] = useState(null);
  const { setPendingCount } = useSocket();

  const fetchTasks = () => {
    axios.get('/api/tasks/my')
      .then(res => {
        setTasks(res.data);
        const pending = res.data.filter(t => t.status === 'pending').length;
        setPendingCount(pending);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchTasks(); }, []);

  const updateStatus = async (taskId, status) => {
    setUpdatingId(taskId);
    try {
      await axios.put(`/api/tasks/${taskId}/status`, { status });
      toast.success(status === 'in_progress' ? 'Task started' : 'Task marked complete');
      fetchTasks();
    } catch {
      toast.error('Failed to update task');
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = tasks
    .filter(t => t.status === activeTab)
    .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  const counts = {
    pending: tasks.filter(t => t.status === 'pending').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Tasks</h1>
          <p className="page-subtitle">Areas that need your attention</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {[
          { key: 'pending', label: 'Pending' },
          { key: 'in_progress', label: 'In Progress' },
          { key: 'completed', label: 'Completed' },
        ].map(tab => (
          <button
            key={tab.key}
            className={`btn ${activeTab === tab.key ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
            {counts[tab.key] > 0 && (
              <span style={{
                marginLeft: 4,
                background: activeTab === tab.key ? 'rgba(255,255,255,0.25)' : 'var(--surface-2)',
                borderRadius: 10, padding: '0 6px', fontSize: 11
              }}>
                {counts[tab.key]}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading tasks...</p>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <h3>No {activeTab.replace('_', ' ')} tasks</h3>
          <p>{activeTab === 'pending' ? 'All clear for now.' : 'Nothing here yet.'}</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map(task => (
            <div key={task._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                    <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                      {task.location?.type}
                    </span>
                  </div>
                  <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 2 }}>{task.location?.name}</h3>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{task.location?.block}{task.location?.floor ? ` — ${task.location?.floor}` : ''}</p>

                  {task.triggeredBy?.comment && (
                    <p style={{ marginTop: 10, fontSize: 12, color: 'var(--text-muted)', background: 'var(--surface-2)', padding: '8px 12px', borderRadius: 6 }}>
                      "{task.triggeredBy.comment}"
                    </p>
                  )}

                  {task.triggeredBy?.photos?.length > 0 && (
                    <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                      {task.triggeredBy.photos.map((p, i) => (
                        <img key={i} src={p} alt="evidence" style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--border)' }} />
                      ))}
                    </div>
                  )}

                  <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 10 }}>
                    Reported {new Date(task.createdAt).toLocaleString()}
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginLeft: 16 }}>
                  {task.status === 'pending' && (
                    <button className="btn btn-outline" style={{ fontSize: 12 }}
                      disabled={updatingId === task._id}
                      onClick={() => updateStatus(task._id, 'in_progress')}>
                      Start
                    </button>
                  )}
                  {task.status === 'in_progress' && (
                    <button className="btn btn-primary" style={{ fontSize: 12 }}
                      disabled={updatingId === task._id}
                      onClick={() => updateStatus(task._id, 'completed')}>
                      {updatingId === task._id ? 'Saving...' : 'Mark done'}
                    </button>
                  )}
                  {task.status === 'completed' && (
                    <span style={{ fontSize: 12, color: 'var(--good)', fontWeight: 500 }}>
                      Done {task.completedAt ? new Date(task.completedAt).toLocaleDateString() : ''}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
