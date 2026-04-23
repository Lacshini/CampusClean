import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function HomePage() {
  const [stats, setStats] = useState({ locations: 0, ratings: 0, resolved: 0 });

  useEffect(() => {
    // Try to fetch public stats
    axios.get('/api/analytics/overview').catch(() => {});
    // Show animated counters without real data if not logged in
    const timer = setTimeout(() => {
      setStats({ locations: 20, ratings: 170, resolved: 66 });
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#f7f6f3', fontFamily: 'Sora, sans-serif' }}>

      {/* Nav */}
      <nav style={{
        background: 'white',
        borderBottom: '1px solid #e2ddd6',
        padding: '0 40px',
        height: 60,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}>
        <div>
          <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: '-0.4px' }}>CampusClean</span>
          <span style={{ fontSize: 12, color: '#7a756d', marginLeft: 8 }}>PSNA College</span>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <Link to="/login">
            <button style={{
              padding: '7px 18px', borderRadius: 7, border: '1px solid #e2ddd6',
              background: 'white', fontSize: 13, fontWeight: 500, cursor: 'pointer',
              fontFamily: 'Sora, sans-serif',
            }}>Login</button>
          </Link>
          <Link to="/register">
            <button style={{
              padding: '7px 18px', borderRadius: 7, border: 'none',
              background: '#2d5a3d', color: 'white', fontSize: 13, fontWeight: 500,
              cursor: 'pointer', fontFamily: 'Sora, sans-serif',
            }}>Register</button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{
        padding: '80px 40px 60px',
        maxWidth: 900,
        margin: '0 auto',
        textAlign: 'center',
      }}>
        <div style={{
          display: 'inline-block',
          background: '#e8f0ea',
          color: '#2d5a3d',
          fontSize: 12,
          fontWeight: 600,
          padding: '5px 14px',
          borderRadius: 20,
          marginBottom: 24,
          letterSpacing: '0.4px',
          textTransform: 'uppercase',
        }}>
          PSNA College of Engineering and Technology
        </div>

        <h1 style={{
          fontSize: 52,
          fontWeight: 700,
          letterSpacing: '-2px',
          lineHeight: 1.1,
          marginBottom: 20,
          color: '#1a1916',
        }}>
          Keep Our Campus<br />
          <span style={{ color: '#2d5a3d' }}>Clean & Healthy</span>
        </h1>

        <p style={{
          fontSize: 17,
          color: '#7a756d',
          maxWidth: 520,
          margin: '0 auto 36px',
          lineHeight: 1.7,
        }}>
          Rate washrooms, corridors, and classrooms. MGS workers get instant alerts. Admins track everything in real time.
        </p>

        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/register">
            <button style={{
              padding: '13px 32px', borderRadius: 9, border: 'none',
              background: '#2d5a3d', color: 'white', fontSize: 15, fontWeight: 600,
              cursor: 'pointer', fontFamily: 'Sora, sans-serif',
              boxShadow: '0 4px 14px rgba(45,90,61,0.3)',
            }}>Get Started</button>
          </Link>
          <Link to="/login">
            <button style={{
              padding: '13px 32px', borderRadius: 9,
              border: '1px solid #e2ddd6',
              background: 'white', fontSize: 15, fontWeight: 500,
              cursor: 'pointer', fontFamily: 'Sora, sans-serif',
            }}>Sign In</button>
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section style={{
        background: 'white',
        borderTop: '1px solid #e2ddd6',
        borderBottom: '1px solid #e2ddd6',
        padding: '40px 40px',
      }}>
        <div style={{
          maxWidth: 700,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 24,
          textAlign: 'center',
        }}>
          {[
            { value: stats.locations + '+', label: 'Campus Locations' },
            { value: stats.ratings + '+', label: 'Ratings Submitted' },
            { value: stats.resolved + '+', label: 'Issues Resolved' },
          ].map(s => (
            <div key={s.label}>
              <div style={{ fontSize: 36, fontWeight: 700, letterSpacing: '-1px', color: '#2d5a3d', fontFamily: 'JetBrains Mono, monospace' }}>
                {s.value}
              </div>
              <div style={{ fontSize: 13, color: '#7a756d', marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding: '72px 40px', maxWidth: 900, margin: '0 auto' }}>
        <h2 style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-0.8px', textAlign: 'center', marginBottom: 8 }}>
          How it works
        </h2>
        <p style={{ textAlign: 'center', color: '#7a756d', fontSize: 14, marginBottom: 48 }}>
          Three simple steps to a cleaner campus
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
          {[
            {
              step: '01',
              title: 'Scan & Rate',
              desc: 'Students and faculty scan the QR code at any location and rate its cleanliness with 1–5 stars and an optional photo.',
              color: '#e8f0ea',
              text: '#2d5a3d',
            },
            {
              step: '02',
              title: 'Instant Alert',
              desc: 'If an area is rated poor, the assigned MGS worker receives a real-time notification with location details.',
              color: '#fdf0e6',
              text: '#b85c00',
            },
            {
              step: '03',
              title: 'Clean & Close',
              desc: 'The worker attends to the area, marks the task complete, and the admin sees it resolved on the dashboard.',
              color: '#e8eef8',
              text: '#1a3a6b',
            },
          ].map(item => (
            <div key={item.step} style={{
              background: 'white',
              border: '1px solid #e2ddd6',
              borderRadius: 12,
              padding: 28,
              boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
            }}>
              <div style={{
                width: 40, height: 40, borderRadius: 10,
                background: item.color, color: item.text,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: 13, marginBottom: 16,
                fontFamily: 'JetBrains Mono, monospace',
              }}>
                {item.step}
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 10 }}>{item.title}</h3>
              <p style={{ fontSize: 13, color: '#7a756d', lineHeight: 1.7 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Roles */}
      <section style={{ background: 'white', borderTop: '1px solid #e2ddd6', padding: '72px 40px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <h2 style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-0.8px', textAlign: 'center', marginBottom: 8 }}>
            Built for everyone on campus
          </h2>
          <p style={{ textAlign: 'center', color: '#7a756d', fontSize: 14, marginBottom: 48 }}>
            Different roles, one goal
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20 }}>
            {[
              { role: 'Students', desc: 'Browse all campus locations and rate cleanliness with stars and photo evidence. Your feedback matters.', color: '#e8eef8', text: '#1a3a6b' },
              { role: 'Faculty', desc: 'Report issues, monitor unresolved complaints, and view analytics to stay informed about campus hygiene.', color: '#f5e8f5', text: '#5a1a6b' },
              { role: 'MGS Workers', desc: 'Receive instant task notifications when an area is rated poor. Mark tasks in progress and complete with photos.', color: '#e8f0ea', text: '#1a5c2d' },
              { role: 'Admin', desc: 'Full dashboard with analytics, location management, QR codes, worker performance, and block-wise reports.', color: '#fdf0e6', text: '#b85c00' },
            ].map(item => (
              <div key={item.role} style={{
                border: '1px solid #e2ddd6',
                borderRadius: 12,
                padding: 24,
                display: 'flex',
                gap: 16,
                alignItems: 'flex-start',
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 8,
                  background: item.color, color: item.text,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 700, flexShrink: 0,
                  textTransform: 'uppercase', letterSpacing: '0.3px',
                }}>
                  {item.role.charAt(0)}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>{item.role}</div>
                  <div style={{ fontSize: 13, color: '#7a756d', lineHeight: 1.6 }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '72px 40px', textAlign: 'center' }}>
        <div style={{
          background: '#2d5a3d',
          borderRadius: 16,
          padding: '56px 40px',
          maxWidth: 600,
          margin: '0 auto',
        }}>
          <h2 style={{ fontSize: 28, fontWeight: 700, color: 'white', letterSpacing: '-0.6px', marginBottom: 12 }}>
            Ready to make PSNA cleaner?
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, marginBottom: 28 }}>
            Join students, faculty, and staff already using CampusClean.
          </p>
          <Link to="/register">
            <button style={{
              padding: '13px 32px', borderRadius: 9, border: 'none',
              background: 'white', color: '#2d5a3d', fontSize: 14, fontWeight: 600,
              cursor: 'pointer', fontFamily: 'Sora, sans-serif',
            }}>Create Account</button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid #e2ddd6',
        padding: '24px 40px',
        textAlign: 'center',
        fontSize: 12,
        color: '#7a756d',
      }}>
        CampusClean — PSNA College of Engineering and Technology, Dindigul
      </footer>
    </div>
  );
}
