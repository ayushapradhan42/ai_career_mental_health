import React, { useState, useEffect } from 'react';
import { mentalAPI } from '../api/services';

const SCALE_LABELS = {
  depression: ['Not at all', 'Several days', 'More than half', 'Nearly every day'],
  stress:     ['Never', 'Almost never', 'Sometimes', 'Fairly often', 'Very often'],
};

const riskMeta = {
  low:      { color: 'var(--accent-green)',  bg: 'rgba(74,222,128,0.08)',  label: 'Low Risk',      icon: '◉' },
  moderate: { color: 'var(--accent-amber)',  bg: 'rgba(251,191,36,0.08)', label: 'Moderate Risk', icon: '◈' },
  high:     { color: 'var(--accent-red)',    bg: 'rgba(248,113,113,0.08)', label: 'High Risk',     icon: '◆' },
};

export default function DepressionPage() {
  const [tab, setTab]         = useState('depression');
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [result, setResult]   = useState(null);
  const [history, setHistory] = useState([]);
  const [view, setView]       = useState('survey'); // 'survey' | 'result' | 'history'
  const [error, setError]     = useState('');

  useEffect(() => {
    loadQuestions(tab);
    loadHistory();
  }, []);

  useEffect(() => {
    setAnswers({});
    setResult(null);
    setView('survey');
    loadQuestions(tab);
  }, [tab]);

  const loadQuestions = async (type) => {
    setFetching(true);
    try {
      const res = await mentalAPI.getQuestions(type);
      setQuestions(res.data.data.questions);
    } catch {
      setError('Failed to load questions.');
    } finally {
      setFetching(false);
    }
  };

  const loadHistory = async () => {
    try {
      const res = await mentalAPI.history();
      setHistory(res.data.data);
    } catch {}
  };

  const allAnswered = questions.length > 0 && questions.every(q => answers[q.id] !== undefined);

  const submit = async () => {
    if (!allAnswered) return;
    setLoading(true);
    setError('');
    try {
      const responses = questions.map(q => ({ question: q.question, answer: answers[q.id] }));
      const res = await mentalAPI.assess({ type: tab, responses });
      setResult(res.data.data);
      setView('result');
      loadHistory();
    } catch (err) {
      setError(err.message || 'Assessment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const meta = result ? riskMeta[result.riskLevel] : null;

  return (
    <div style={{ maxWidth: 680 }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 className="page-title">Mental Health Assessment</h1>
        <p className="page-subtitle">Complete a validated questionnaire to understand your current mental state.</p>

        {/* Tab bar + history toggle */}
        <div style={{ display:'flex', gap: 8, alignItems:'center' }}>
          {['depression','stress'].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding:'8px 18px', borderRadius: 100, fontSize: 13, fontWeight: 500,
              background: tab === t ? 'var(--accent-purple)' : 'transparent',
              color: tab === t ? '#fff' : 'var(--text-secondary)',
              border: `1px solid ${tab === t ? 'var(--accent-purple)' : 'var(--border)'}`,
            }}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
          <button onClick={() => setView(v => v === 'history' ? 'survey' : 'history')} className="btn-ghost" style={{ marginLeft:'auto', fontSize: 13 }}>
            {view === 'history' ? '← Back' : `History (${history.length})`}
          </button>
        </div>
      </div>

      {error && (
        <div style={{ background:'rgba(248,113,113,0.1)', border:'1px solid rgba(248,113,113,0.3)', borderRadius: 8, padding:'10px 14px', marginBottom: 20, fontSize: 14, color:'var(--accent-red)' }}>
          {error}
        </div>
      )}

      {/* HISTORY VIEW */}
      {view === 'history' && (
        <div style={{ display:'flex', flexDirection:'column', gap: 12 }}>
          {history.length === 0
            ? <div className="card" style={{ textAlign:'center', color:'var(--text-muted)' }}>No assessments yet.</div>
            : history.map(a => {
              const m = riskMeta[a.riskLevel];
              return (
                <div key={a._id} className="card" style={{ borderLeft:`3px solid ${m.color}` }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom: 8 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, textTransform:'capitalize' }}>{a.type} Assessment</div>
                    <span className={`badge badge-${a.riskLevel}`}>{m.label}</span>
                  </div>
                  <div className="risk-bar-track" style={{ marginBottom: 8 }}>
                    <div className="risk-bar-fill" style={{ width:`${Math.round(a.score*100)}%`, background:m.color }} />
                  </div>
                  <div style={{ fontSize: 12, color:'var(--text-muted)' }}>
                    {new Date(a.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
                    {' · '}Score: {Math.round(a.score*100)}%
                  </div>
                </div>
              );
            })
          }
        </div>
      )}

      {/* RESULT VIEW */}
      {view === 'result' && result && meta && (
        <div>
          <div className="card" style={{ textAlign:'center', marginBottom: 20, background: meta.bg, borderColor: meta.color }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>{meta.icon}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: meta.color, marginBottom: 4 }}>{meta.label}</div>
            <div style={{ fontSize: 13, color:'var(--text-secondary)', marginBottom: 20 }}>
              Score: {result.totalScore}/{result.maxScore} · {Math.round(result.score * 100)}th percentile
            </div>
            <div className="risk-bar-track" style={{ maxWidth: 320, margin:'0 auto 16px' }}>
              <div className="risk-bar-fill" style={{ width:`${Math.round(result.score*100)}%`, background: meta.color }} />
            </div>
            <div style={{ display:'flex', justifyContent:'center', gap: 16, marginBottom: 20 }}>
              {['low','moderate','high'].map(r => (
                <div key={r} style={{ textAlign:'center' }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: riskMeta[r].color }}>
                    {Math.round((result.probabilities?.[r] || 0)*100)}%
                  </div>
                  <div style={{ fontSize: 11, color:'var(--text-muted)', textTransform:'capitalize' }}>{r}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <div className="section-label">Recommendation</div>
            <p style={{ fontSize: 14, color:'var(--text-secondary)', lineHeight: 1.7 }}>{result.recommendation}</p>
          </div>

          {result.riskLevel === 'high' && (
            <div className="card" style={{ borderColor:'var(--accent-red)', background:'rgba(248,113,113,0.05)', marginBottom: 20 }}>
              <div style={{ fontWeight: 600, color:'var(--accent-red)', marginBottom: 8 }}>📞 Crisis Support Resources</div>
              <div style={{ fontSize: 14, color:'var(--text-secondary)', lineHeight: 1.8 }}>
                <div>iCall (India): <strong>9152987821</strong></div>
                <div>Vandrevala Foundation: <strong>1860-2662-345</strong></div>
                <div>NIMHANS: <strong>080-46110007</strong></div>
              </div>
            </div>
          )}

          <button className="btn-primary" onClick={() => { setView('survey'); setAnswers({}); setResult(null); }}>
            Take Another Assessment
          </button>
        </div>
      )}

      {/* SURVEY VIEW */}
      {view === 'survey' && (
        <div>
          {fetching ? (
            <div style={{ textAlign:'center', padding: 40 }}><div className="spinner" /></div>
          ) : (
            <div>
              <div className="card" style={{ marginBottom: 20, background:'rgba(129,140,248,0.06)', borderColor:'rgba(129,140,248,0.2)' }}>
                <div style={{ fontSize: 13, color:'var(--text-secondary)', lineHeight: 1.6 }}>
                  {tab === 'depression'
                    ? 'Over the past 2 weeks, how often have you been bothered by the following? (0 = Not at all, 3 = Nearly every day)'
                    : 'In the last month, how often have you felt the following? (0 = Never, 4 = Very often)'
                  }
                </div>
              </div>

              <div style={{ display:'flex', flexDirection:'column', gap: 16 }}>
                {questions.map((q, i) => {
                  const scaleLabels = SCALE_LABELS[tab];
                  return (
                    <div key={q.id} className="card">
                      <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 16, lineHeight: 1.5 }}>
                        <span style={{ color:'var(--accent-purple)', marginRight: 8 }}>{i+1}.</span>
                        {q.question}
                      </div>
                      <div style={{ display:'flex', gap: 8, flexWrap:'wrap' }}>
                        {scaleLabels.map((label, idx) => {
                          const selected = answers[q.id] === idx;
                          return (
                            <button
                              key={idx}
                              onClick={() => setAnswers(a => ({ ...a, [q.id]: idx }))}
                              style={{
                                flex: 1, minWidth: 100,
                                padding: '10px 8px',
                                borderRadius: 8,
                                fontSize: 12,
                                fontWeight: selected ? 600 : 400,
                                border: `1.5px solid ${selected ? 'var(--accent-purple)' : 'var(--border)'}`,
                                background: selected ? 'rgba(129,140,248,0.15)' : 'transparent',
                                color: selected ? 'var(--accent-purple)' : 'var(--text-secondary)',
                                textAlign:'center',
                                lineHeight: 1.4,
                              }}
                            >
                              <div style={{ fontSize: 16, fontWeight: 700 }}>{idx}</div>
                              <div>{label}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ marginTop: 24, display:'flex', alignItems:'center', gap: 16 }}>
                <button
                  className="btn-primary"
                  onClick={submit}
                  disabled={!allAnswered || loading}
                  style={{ padding:'12px 28px', fontSize: 15 }}
                >
                  {loading ? <span className="spinner" /> : 'Submit Assessment'}
                </button>
                <span style={{ fontSize: 13, color:'var(--text-muted)' }}>
                  {Object.keys(answers).length}/{questions.length} answered
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
