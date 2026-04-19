import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import StarRating from '../components/StarRating';
import { useAuth } from '../context/AuthContext';

export default function RatePage() {
  const { locationId } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [location, setLocation] = useState(null);
  const [rating, setRating] = useState(0);
  const [status, setStatus] = useState('');
  const [comment, setComment] = useState('');
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!token) { navigate(`/login?redirect=/rate/${locationId}`); return; }
    axios.get(`/api/locations/${locationId}`)
      .then(res => setLocation(res.data))
      .catch(() => toast.error('Location not found'));
  }, [locationId, token]);

  useEffect(() => {
    if (rating >= 4) setStatus('good');
    else if (rating === 3) setStatus('average');
    else if (rating > 0) setStatus('poor');
  }, [rating]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) return toast.error('Please select a rating');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('location', locationId);
      fd.append('rating', rating);
      fd.append('status', status);
      fd.append('comment', comment);
      photos.forEach(p => fd.append('photos', p));

      await axios.post('/api/ratings', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSubmitted(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="rate-page">
        <div className="rate-card" style={{ textAlign: 'center' }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--good-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <svg width="22" height="22" fill="none" stroke="var(--good)" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Rating submitted</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 24 }}>
            {status === 'poor' ? 'An MGS worker has been notified and will attend to this area.' : 'Thank you for helping keep campus clean.'}
          </p>
          <button className="btn btn-outline" onClick={() => navigate(user?.role === 'student' ? '/student' : '/')}>
            Back to home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rate-page">
      <div className="rate-card">
        <div style={{ marginBottom: 24 }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>
            {location?.type} — {location?.block}
          </p>
          <h2 style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.4px' }}>
            {location?.name || 'Loading...'}
          </h2>
          {location?.floor && <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 2 }}>{location.floor}</p>}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">How clean is this area?</label>
            <StarRating value={rating} onChange={setRating} size={32} />
            {status && (
              <span className={`badge badge-${status}`} style={{ marginTop: 8 }}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Comment (optional)</label>
            <textarea
              className="form-input"
              placeholder="Any specific issue to note..."
              value={comment}
              onChange={e => setComment(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Photo evidence (optional, max 3)</label>
            <input
              type="file"
              accept="image/*"
              multiple
              className="form-input"
              style={{ padding: '6px 10px', cursor: 'pointer' }}
              onChange={e => setPhotos(Array.from(e.target.files).slice(0, 3))}
            />
            {photos.length > 0 && (
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                {photos.length} photo{photos.length > 1 ? 's' : ''} selected
              </p>
            )}
          </div>

          <button
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}
            disabled={loading || !rating}
          >
            {loading ? 'Submitting...' : 'Submit rating'}
          </button>
        </form>
      </div>
    </div>
  );
}
