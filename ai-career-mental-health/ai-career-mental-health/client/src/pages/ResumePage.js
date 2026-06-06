import React, { useState, useEffect, useRef } from 'react';
import { resumeAPI } from '../api/services';

const CareerCard = ({ career }) => {
  const pct = Math.round(career.matchScore * 100);
  const color = pct >= 60 ? 'var(--accent-green)' : pct >= 30 ? 'var(--accent-amber)' : 'var(--text-muted)';
  return (
    <div className="card" style={{ borderLeft:`3px solid ${color}` }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: 10 }}>
        <div style={{ fontWeight: 600, fontSize: 15 }}>{career.title}</div>
        <div style={{ fontSize: 20, fontWeight: 700, color }}>{pct}%</div>
      </div>
      <div className="risk-bar-track" style={{ marginBottom: 10 }}>
        <div className="risk-bar-fill" style={{ width:`${pct}%`, background: color }} />
      </div>
      <p style={{ fontSize: 13, color:'var(--text-secondary)', marginBottom: 12, lineHeight: 1.5 }}>{career.description}</p>
      {career.matchedSkills?.length > 0 && (
        <div style={{ display:'flex', gap: 6, flexWrap:'wrap' }}>
          {career.matchedSkills.map(s => (
            <span key={s} className="badge badge-teal">{s}</span>
          ))}
        </div>
      )}
    </div>
  );
};

export default function ResumePage() {
  const [file, setFile]       = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState(null);
  const [history, setHistory] = useState([]);
  const [view, setView]       = useState('upload'); // 'upload' | 'result' | 'history'
  const [error, setError]     = useState('');
  const [drag, setDrag]       = useState(false);
  const fileRef = useRef();

  useEffect(() => { loadHistory(); }, []);

  const loadHistory = async () => {
    try {
      const res = await resumeAPI.list();
      setHistory(res.data.data);
    } catch {}
  };

  const onDrop = e => {
    e.preventDefault();
    setDrag(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  };

  const upload = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('resume', file);
      const res = await resumeAPI.upload(fd);
      setResult(res.data.data);
      setView('result');
      loadHistory();
    } catch (err) {
      setError(err.message || 'Upload failed. Ensure the file is a PDF or Word document.');
    } finally {
      setLoading(false);
    }
  };

  const loadPast = async (id) => {
    try {
      const res = await resumeAPI.getById(id);
      setResult(res.data.data);
      setView('result');
    } catch {}
  };

  return (
    <div style={{ maxWidth: 720 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 className="page-title">Resume Analyzer & Career Paths</h1>
        <p className="page-subtitle">Upload your resume to extract skills and discover matched career tracks.</p>
        <div style={{ display:'flex', gap: 8 }}>
          {['upload','history'].map(v => (
            <button key={v} onClick={() => setView(v)} style={{
              padding:'8px 18px', borderRadius: 100, fontSize: 13, fontWeight: 500,
              background: view === v ? 'var(--accent-teal)' : 'transparent',
              color: view === v ? '#0f172a' : 'var(--text-secondary)',
              border: `1px solid ${view === v ? 'var(--accent-teal)' : 'var(--border)'}`,
            }}>
              {v.charAt(0).toUpperCase() + v.slice(1)}{v === 'history' ? ` (${history.length})` : ''}
            </button>
          ))}
          {view === 'result' && (
            <button className="btn-ghost" onClick={() => setView('upload')} style={{ fontSize: 13 }}>← New Upload</button>
          )}
        </div>
      </div>

      {error && (
        <div style={{ background:'rgba(248,113,113,0.1)', border:'1px solid rgba(248,113,113,0.3)', borderRadius: 8, padding:'10px 14px', marginBottom: 20, fontSize: 14, color:'var(--accent-red)' }}>
          {error}
        </div>
      )}

      {/* UPLOAD */}
      {view === 'upload' && (
        <div>
          <div
            onDragOver={e => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={onDrop}
            onClick={() => fileRef.current.click()}
            style={{
              border: `2px dashed ${drag ? 'var(--accent-teal)' : file ? 'var(--accent-purple)' : 'var(--border)'}`,
              borderRadius: 'var(--radius-xl)',
              padding: '52px 32px',
              textAlign: 'center',
              cursor: 'pointer',
              background: drag ? 'rgba(45,212,191,0.04)' : file ? 'rgba(129,140,248,0.04)' : 'transparent',
              transition: 'all 0.2s',
              marginBottom: 24,
            }}
          >
            <div style={{ fontSize: 40, marginBottom: 12 }}>📄</div>
            {file ? (
              <>
                <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>{file.name}</div>
                <div style={{ fontSize: 13, color:'var(--text-muted)' }}>
                  {(file.size / 1024).toFixed(1)} KB · Click to change
                </div>
              </>
            ) : (
              <>
                <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 6 }}>Drop your resume here</div>
                <div style={{ fontSize: 13, color:'var(--text-muted)' }}>PDF, DOC, DOCX · Max 5MB</div>
              </>
            )}
            <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" style={{ display:'none' }}
              onChange={e => setFile(e.target.files[0])} />
          </div>

          <button
            className="btn-primary"
            onClick={upload}
            disabled={!file || loading}
            style={{ padding:'12px 28px', fontSize: 15, width:'100%' }}
          >
            {loading
              ? <span style={{ display:'flex', alignItems:'center', justifyContent:'center', gap: 10 }}><span className="spinner" /> Analyzing resume…</span>
              : 'Analyze Resume'
            }
          </button>
        </div>
      )}

      {/* HISTORY */}
      {view === 'history' && (
        <div style={{ display:'flex', flexDirection:'column', gap: 12 }}>
          {history.length === 0
            ? <div className="card" style={{ textAlign:'center', color:'var(--text-muted)' }}>No resumes uploaded yet.</div>
            : history.map(r => (
              <div key={r._id} className="card" style={{ cursor:'pointer', transition:'border-color 0.2s' }}
                onClick={() => loadPast(r._id)}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent-teal)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom: 8 }}>
                  <div style={{ fontWeight: 600 }}>{r.originalName}</div>
                  <span className="badge badge-teal">{r.suggestedCareers?.length || 0} matches</span>
                </div>
                <div style={{ display:'flex', gap: 6, flexWrap:'wrap', marginBottom: 8 }}>
                  {r.skills?.slice(0,6).map(s => <span key={s} className="badge badge-purple">{s}</span>)}
                </div>
                <div style={{ fontSize: 12, color:'var(--text-muted)' }}>
                  {new Date(r.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
                </div>
              </div>
            ))
          }
        </div>
      )}

      {/* RESULT */}
      {view === 'result' && result && (
        <div>
          {/* Skills */}
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="section-label" style={{ marginBottom: 12 }}>Extracted Skills ({result.skills?.length || 0})</div>
            <div style={{ display:'flex', gap: 8, flexWrap:'wrap' }}>
              {result.skills?.length > 0
                ? result.skills.map(s => <span key={s} className="badge badge-purple">{s}</span>)
                : <span style={{ color:'var(--text-muted)', fontSize: 13 }}>No skills detected. Ensure your resume has clear skill keywords.</span>
              }
            </div>
          </div>

          {/* Education */}
          {result.education?.length > 0 && (
            <div className="card" style={{ marginBottom: 20 }}>
              <div className="section-label" style={{ marginBottom: 12 }}>Education</div>
              {result.education.map((e, i) => (
                <div key={i} style={{ fontSize: 14, color:'var(--text-secondary)', padding:'6px 0', borderBottom: i < result.education.length-1 ? '1px solid var(--border-light)' : 'none' }}>
                  {e.degree}{e.year ? ` · ${e.year}` : ''}
                </div>
              ))}
            </div>
          )}

          {/* Career suggestions */}
          <div className="section-label" style={{ marginBottom: 12 }}>Suggested Career Paths</div>
          <div style={{ display:'flex', flexDirection:'column', gap: 14 }}>
            {result.suggestedCareers?.length > 0
              ? result.suggestedCareers.map((c, i) => <CareerCard key={i} career={c} />)
              : <div className="card" style={{ color:'var(--text-muted)', fontSize: 14 }}>Upload a skill-rich resume for career suggestions.</div>
            }
          </div>
        </div>
      )}
    </div>
  );
}
