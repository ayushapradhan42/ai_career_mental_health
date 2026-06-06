import React, { useState, useEffect } from 'react';
import { electivesAPI } from '../api/services';

const INTEREST_OPTIONS = [
  'Machine Learning','Web Development','Data Science','Cloud Computing',
  'Cybersecurity','Mobile Apps','UI/UX Design','Blockchain','IoT',
  'Natural Language Processing','DevOps','Business Analytics',
];

const RatingStars = ({ value }) => (
  <span style={{ color:'var(--accent-amber)', fontSize: 13 }}>
    {'★'.repeat(Math.round(value))}{'☆'.repeat(5 - Math.round(value))} {value.toFixed(1)}
  </span>
);

export default function ElectivesPage() {
  const [interests, setInterests] = useState([]);
  const [cgpa, setCgpa]           = useState('');
  const [completed, setCompleted] = useState('');
  const [loading, setLoading]     = useState(false);
  const [result, setResult]       = useState(null);
  const [history, setHistory]     = useState([]);
  const [view, setView]           = useState('form');
  const [error, setError]         = useState('');

  useEffect(() => { loadHistory(); }, []);

  const loadHistory = async () => {
    try {
      const res = await electivesAPI.history();
      setHistory(res.data.data);
    } catch {}
  };

  const toggleInterest = (item) => {
    setInterests(prev =>
      prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]
    );
  };

  const submit = async () => {
    if (interests.length === 0) { setError('Select at least one interest.'); return; }
    setError('');
    setLoading(true);
    try {
      const completedArr = completed.split(',').map(s => s.trim()).filter(Boolean);
      const res = await electivesAPI.recommend({
        interests,
        cgpa: parseFloat(cgpa) || 0,
        completedCourses: completedArr,
      });
      setResult(res.data.data);
      setView('result');
      loadHistory();
    } catch (err) {
      setError(err.message || 'Recommendation failed.');
    } finally {
      setLoading(false);
    }
  };

  const matchColor = score => score >= 0.5 ? 'var(--accent-green)' : score >= 0.25 ? 'var(--accent-amber)' : 'var(--text-muted)';

  return (
    <div style={{ maxWidth: 720 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 className="page-title">Elective Recommender</h1>
        <p className="page-subtitle">Tell us your interests and academic profile to get personalized course recommendations.</p>
        <div style={{ display:'flex', gap: 8 }}>
          {['form','history'].map(v => (
            <button key={v} onClick={() => setView(v)} style={{
              padding:'8px 18px', borderRadius: 100, fontSize: 13, fontWeight: 500,
              background: view === v ? 'var(--accent-amber)' : 'transparent',
              color: view === v ? '#0f172a' : 'var(--text-secondary)',
              border: `1px solid ${view === v ? 'var(--accent-amber)' : 'var(--border)'}`,
            }}>
              {v === 'form' ? 'Get Recommendations' : `History (${history.length})`}
            </button>
          ))}
          {view === 'result' && (
            <button className="btn-ghost" onClick={() => setView('form')} style={{ fontSize: 13 }}>← Back</button>
          )}
        </div>
      </div>

      {error && (
        <div style={{ background:'rgba(248,113,113,0.1)', border:'1px solid rgba(248,113,113,0.3)', borderRadius: 8, padding:'10px 14px', marginBottom: 20, fontSize: 14, color:'var(--accent-red)' }}>
          {error}
        </div>
      )}

      {/* FORM */}
      {view === 'form' && (
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="section-label" style={{ marginBottom: 12 }}>Your Interests <span style={{ color:'var(--accent-red)' }}>*</span></div>
            <div style={{ display:'flex', gap: 8, flexWrap:'wrap' }}>
              {INTEREST_OPTIONS.map(item => {
                const sel = interests.includes(item);
                return (
                  <button key={item} onClick={() => toggleInterest(item)} style={{
                    padding:'7px 14px', borderRadius: 100, fontSize: 13, fontWeight: 500,
                    border: `1.5px solid ${sel ? 'var(--accent-amber)' : 'var(--border)'}`,
                    background: sel ? 'rgba(251,191,36,0.12)' : 'transparent',
                    color: sel ? 'var(--accent-amber)' : 'var(--text-secondary)',
                  }}>
                    {sel ? '✓ ' : ''}{item}
                  </button>
                );
              })}
            </div>
            {interests.length > 0 && (
              <div style={{ marginTop: 12, fontSize: 12, color:'var(--text-muted)' }}>
                {interests.length} selected: {interests.join(', ')}
              </div>
            )}
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 2fr', gap: 20 }}>
              <div>
                <div className="section-label" style={{ marginBottom: 8 }}>CGPA</div>
                <input
                  type="number" min="0" max="10" step="0.1"
                  placeholder="e.g. 8.5"
                  value={cgpa}
                  onChange={e => setCgpa(e.target.value)}
                />
              </div>
              <div>
                <div className="section-label" style={{ marginBottom: 8 }}>Completed Courses (comma-separated)</div>
                <input
                  placeholder="e.g. Data Structures, DBMS"
                  value={completed}
                  onChange={e => setCompleted(e.target.value)}
                />
              </div>
            </div>
          </div>

          <button
            className="btn-primary"
            onClick={submit}
            disabled={interests.length === 0 || loading}
            style={{ padding:'12px 28px', fontSize: 15 }}
          >
            {loading ? <span style={{ display:'flex', alignItems:'center', gap: 10 }}><span className="spinner" /> Finding matches…</span> : 'Get Recommendations'}
          </button>
        </div>
      )}

      {/* HISTORY */}
      {view === 'history' && (
        <div style={{ display:'flex', flexDirection:'column', gap: 14 }}>
          {history.length === 0
            ? <div className="card" style={{ textAlign:'center', color:'var(--text-muted)' }}>No recommendations yet.</div>
            : history.map(h => (
              <div key={h._id} className="card">
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom: 10 }}>
                  <div style={{ fontSize: 13, color:'var(--text-muted)' }}>
                    {new Date(h.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
                  </div>
                  {h.cgpa > 0 && <span className="badge badge-purple">CGPA {h.cgpa}</span>}
                </div>
                <div style={{ display:'flex', gap: 6, flexWrap:'wrap', marginBottom: 10 }}>
                  {h.interests?.map(i => <span key={i} className="badge badge-amber">{i}</span>)}
                </div>
                <div style={{ fontSize: 13, color:'var(--text-secondary)' }}>
                  {h.recommendations?.length || 0} courses recommended
                </div>
              </div>
            ))
          }
        </div>
      )}

      {/* RESULT */}
      {view === 'result' && result && (
        <div>
          <div style={{ display:'flex', alignItems:'center', gap: 8, marginBottom: 20 }}>
            <div style={{ fontWeight: 600 }}>Recommendations for:</div>
            <div style={{ display:'flex', gap: 6, flexWrap:'wrap' }}>
              {interests.map(i => <span key={i} className="badge badge-amber">{i}</span>)}
            </div>
          </div>

          <div style={{ display:'flex', flexDirection:'column', gap: 14 }}>
            {(result.recommendations?.recommendations || []).length === 0 ? (
              <div className="card" style={{ color:'var(--text-muted)', textAlign:'center' }}>No matching electives found.</div>
            ) : (
              (result.recommendations?.recommendations || []).map((rec, i) => {
                const score = rec.matchScore || 0;
                const color = matchColor(score);
                return (
                  <div key={i} className="card" style={{ borderLeft:`3px solid ${color}` }}>
                    <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom: 10 }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 15 }}>{rec.title}</div>
                        <div style={{ fontSize: 12, color:'var(--text-muted)', marginTop: 2 }}>
                          {rec.department} · {rec.credits} credits
                        </div>
                      </div>
                      <div style={{ textAlign:'right', flexShrink: 0 }}>
                        <div style={{ fontSize: 20, fontWeight: 700, color }}>{Math.round(score * 100)}%</div>
                        {rec.avgRating > 0 && <RatingStars value={rec.avgRating} />}
                      </div>
                    </div>
                    <div className="risk-bar-track" style={{ marginBottom: 10 }}>
                      <div className="risk-bar-fill" style={{ width:`${Math.round(score*100)}%`, background: color }} />
                    </div>
                    <p style={{ fontSize: 13, color:'var(--text-secondary)', marginBottom: 10, lineHeight: 1.5 }}>
                      {rec.reason}
                    </p>
                    {rec.tags?.length > 0 && (
                      <div style={{ display:'flex', gap: 6, flexWrap:'wrap' }}>
                        {rec.tags.map(t => <span key={t} className="badge badge-purple">{t}</span>)}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <button className="btn-primary" onClick={() => setView('form')} style={{ marginTop: 24 }}>
            ← Refine Preferences
          </button>
        </div>
      )}
    </div>
  );
}
