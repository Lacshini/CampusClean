import { useState, useEffect } from 'react';
import axios from 'axios';
import StarRating from './StarRating';

export default function RatingsDrawer({ location, onClose }) {
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!location) return;
    axios.get(`/api/ratings/location/${location._id}`)
      .then(r => setRatings(r.data))
      .finally(() => setLoading(false));
  }, [location]);

  if (!location) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200 }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.3)' }} onClick={onClose} />
      <div style={{
        position: 'absolute', top: 0, right: 0, bottom: 0,
        width: 420, background: 'white',
        boxShadow: '-4px 0 24px rgba(0,0,0,0.1)',
        display: 'flex', flexDirection: 'column',
        overflowY: 'auto',
      }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 15 }}>{location.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{location.block} — Rating history</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div style={{ padding: 24, flex: 1 }}>
          {loading ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading...</p>
          ) : ratings.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No ratings yet for this location.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {ratings.map(r => (
                <div key={r._id} style={{ paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <div>
                      <StarRating value={r.rating} readonly size={14} />
                      <div style={{ marginTop: 4, display: 'flex', gap: 8, alignItems: 'center' }}>
                        <span className={`badge badge-${r.status}`}>{r.status}</span>
                        {r.isResolved && <span style={{ fontSize: 11, color: 'var(--good)', fontWeight: 500 }}>Resolved</span>}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 12, fontWeight: 500 }}>{r.ratedBy?.name || 'Anonymous'}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'capitalize' }}>{r.ratedBy?.role}</div>
                    </div>
                  </div>

                  {r.comment && (
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '8px 0', fontStyle: 'italic' }}>
                      "{r.comment}"
                    </p>
                  )}

                  {r.photos?.length > 0 && (
                    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                      {r.photos.map((p, i) => (
                        <img key={i} src={p} alt="evidence"
                          style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--border)', cursor: 'pointer' }}
                          onClick={() => window.open(p, '_blank')} />
                      ))}
                    </div>
                  )}

                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>
                    {new Date(r.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
