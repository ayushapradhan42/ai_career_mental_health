import React, { useState, useEffect, useRef } from 'react';
import { chatAPI } from '../api/services';
import { useAuth } from '../context/AuthContext';

const SUGGESTED = [
  'I\'ve been feeling really stressed about exams lately.',
  'I don\'t know what career path to choose after graduation.',
  'Help me find good electives for a career in data science.',
  'I\'ve been having trouble sleeping and feel anxious.',
];

const Message = ({ msg }) => {
  const isUser = msg.role === 'user';
  return (
    <div style={{
      display: 'flex',
      justifyContent: isUser ? 'flex-end' : 'flex-start',
      marginBottom: 12,
    }}>
      {!isUser && (
        <div style={{
          width: 30, height: 30, borderRadius: '50%', flexShrink: 0, marginRight: 10, marginTop: 2,
          background: 'linear-gradient(135deg,var(--accent-purple),var(--accent-teal))',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14,
        }}>✦</div>
      )}
      <div style={{
        maxWidth: '72%',
        padding: '12px 16px',
        borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
        background: isUser ? 'linear-gradient(135deg,var(--accent-purple),#6366f1)' : 'var(--bg-secondary)',
        border: isUser ? 'none' : '1px solid var(--border)',
        fontSize: 14,
        lineHeight: 1.65,
        color: isUser ? '#fff' : 'var(--text-primary)',
      }}>
        {msg.content}
        <div style={{ fontSize: 10, marginTop: 6, opacity: 0.6, textAlign: isUser ? 'right' : 'left' }}>
          {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
        </div>
      </div>
    </div>
  );
};

export default function ChatbotPage() {
  const { user } = useAuth();
  const [sessions, setSessions]       = useState([]);
  const [activeId, setActiveId]       = useState(null);
  const [messages, setMessages]       = useState([]);
  const [input, setInput]             = useState('');
  const [loading, setLoading]         = useState(false);
  const [creating, setCreating]       = useState(false);
  const [sideOpen, setSideOpen]       = useState(true);
  const [deleting, setDeleting]       = useState(null);
  const bottomRef = useRef();
  const inputRef  = useRef();

  useEffect(() => { loadSessions(); }, []);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const loadSessions = async () => {
    try {
      const res = await chatAPI.getSessions();
      setSessions(res.data.data);
    } catch {}
  };

  const openSession = async (id) => {
    setActiveId(id);
    try {
      const res = await chatAPI.getSession(id);
      setMessages(res.data.data.messages || []);
      setTimeout(() => inputRef.current?.focus(), 100);
    } catch {}
  };

  const newSession = async () => {
    setCreating(true);
    try {
      const res = await chatAPI.createSession('New Session');
      const sess = res.data.data;
      setSessions(prev => [sess, ...prev]);
      setActiveId(sess._id);
      setMessages([]);
      setTimeout(() => inputRef.current?.focus(), 100);
    } catch {} finally {
      setCreating(false);
    }
  };

  const deleteSession = async (e, id) => {
    e.stopPropagation();
    setDeleting(id);
    try {
      await chatAPI.deleteSession(id);
      setSessions(prev => prev.filter(s => s._id !== id));
      if (activeId === id) { setActiveId(null); setMessages([]); }
    } catch {} finally {
      setDeleting(null);
    }
  };

  const send = async (text) => {
    const msg = (text || input).trim();
    if (!msg || !activeId || loading) return;
    setInput('');

    const userMsg = { role:'user', content: msg, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await chatAPI.sendMessage({ sessionId: activeId, message: msg });
      const aiMsg = { role:'assistant', content: res.data.data.response, timestamp: new Date() };
      setMessages(prev => [...prev, aiMsg]);
      // Refresh session list to update preview
      loadSessions();
    } catch (err) {
      const errMsg = { role:'assistant', content: 'Sorry, I\'m having trouble connecting. Please try again in a moment.', timestamp: new Date() };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const onKeyDown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };

  return (
    <div style={{ display:'flex', height:'calc(100vh - 72px)', gap: 0, borderRadius: 'var(--radius-xl)', overflow:'hidden', border:'1px solid var(--border)' }}>

      {/* Sessions sidebar */}
      {sideOpen && (
        <div style={{ width: 240, background:'var(--bg-secondary)', borderRight:'1px solid var(--border)', display:'flex', flexDirection:'column', flexShrink: 0 }}>
          <div style={{ padding:'16px 12px', borderBottom:'1px solid var(--border)', display:'flex', gap: 8 }}>
            <button className="btn-primary" onClick={newSession} disabled={creating} style={{ flex:1, padding:'9px', fontSize: 13 }}>
              {creating ? <span className="spinner" /> : '+ New Chat'}
            </button>
            <button onClick={() => setSideOpen(false)} className="btn-ghost" style={{ padding:'9px 12px', fontSize: 13 }}>◀</button>
          </div>

          <div style={{ flex:1, overflowY:'auto', padding: 8 }}>
            {sessions.length === 0 ? (
              <div style={{ padding:'20px 8px', textAlign:'center', fontSize: 13, color:'var(--text-muted)' }}>
                No sessions yet.<br />Start a new chat above.
              </div>
            ) : sessions.map(s => (
              <div
                key={s._id}
                onClick={() => openSession(s._id)}
                style={{
                  padding:'10px 12px', borderRadius: 8, cursor:'pointer', marginBottom: 4,
                  background: activeId === s._id ? 'rgba(129,140,248,0.12)' : 'transparent',
                  border: `1px solid ${activeId === s._id ? 'rgba(129,140,248,0.3)' : 'transparent'}`,
                  transition:'all 0.15s', position:'relative',
                }}
                onMouseEnter={e => { if (activeId !== s._id) e.currentTarget.style.background = 'var(--bg-hover)'; }}
                onMouseLeave={e => { if (activeId !== s._id) e.currentTarget.style.background = 'transparent'; }}
              >
                <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 3, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', paddingRight: 20, color: activeId === s._id ? 'var(--accent-purple)' : 'var(--text-primary)' }}>
                  {s.title || 'New Session'}
                </div>
                {s.preview && (
                  <div style={{ fontSize: 11, color:'var(--text-muted)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                    {s.preview}
                  </div>
                )}
                <button
                  onClick={(e) => deleteSession(e, s._id)}
                  style={{ position:'absolute', right: 8, top: '50%', transform:'translateY(-50%)', background:'transparent', color:'var(--text-muted)', fontSize: 14, padding: 4, opacity: deleting === s._id ? 1 : 0, transition:'opacity 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.opacity = '1'}
                  onMouseLeave={e => { if (deleting !== s._id) e.currentTarget.style.opacity = '0'; }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main chat area */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', background:'var(--bg-primary)', minWidth: 0 }}>

        {/* Chat header */}
        <div style={{ padding:'14px 20px', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', gap: 12, background:'var(--bg-secondary)' }}>
          {!sideOpen && (
            <button onClick={() => setSideOpen(true)} className="btn-ghost" style={{ padding:'7px 12px', fontSize: 13 }}>▶</button>
          )}
          <div style={{ width: 32, height: 32, borderRadius: '50%', background:'linear-gradient(135deg,var(--accent-purple),var(--accent-teal))', display:'flex', alignItems:'center', justifyContent:'center', fontSize: 16 }}>✦</div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>AI Counselor</div>
            <div style={{ fontSize: 11, color:'var(--accent-green)' }}>● Online · Here to support you</div>
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex:1, overflowY:'auto', padding:'24px 20px' }}>
          {!activeId ? (
            <div style={{ textAlign:'center', padding:'40px 20px' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>✦</div>
              <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Your AI Counselor</h2>
              <p style={{ color:'var(--text-secondary)', fontSize: 14, marginBottom: 28, maxWidth: 380, margin:'0 auto 28px' }}>
                I'm here to help with stress, career guidance, and academic support. Everything is confidential.
              </p>
              <button className="btn-primary" onClick={newSession} style={{ marginBottom: 28, padding:'11px 24px' }}>
                Start a Conversation
              </button>
              <div style={{ display:'flex', flexDirection:'column', gap: 8, maxWidth: 420, margin:'0 auto' }}>
                <div className="section-label" style={{ marginBottom: 4 }}>Suggested topics</div>
                {SUGGESTED.map((s, i) => (
                  <button
                    key={i}
                    onClick={async () => { await newSession(); send(s); }}
                    style={{
                      background:'var(--bg-secondary)', border:'1px solid var(--border)',
                      borderRadius: 'var(--radius-md)', padding:'11px 16px',
                      fontSize: 13, color:'var(--text-secondary)', textAlign:'left', cursor:'pointer',
                      transition:'all 0.15s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent-purple)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.length === 0 && (
                <div style={{ textAlign:'center', color:'var(--text-muted)', fontSize: 14, marginTop: 40 }}>
                  Send a message to start the conversation.
                </div>
              )}
              {messages.map((m, i) => <Message key={i} msg={m} />)}
              {loading && (
                <div style={{ display:'flex', alignItems:'center', gap: 10, marginBottom: 12 }}>
                  <div style={{ width: 30, height: 30, borderRadius: '50%', background:'linear-gradient(135deg,var(--accent-purple),var(--accent-teal))', display:'flex', alignItems:'center', justifyContent:'center', fontSize: 14 }}>✦</div>
                  <div style={{ background:'var(--bg-secondary)', border:'1px solid var(--border)', borderRadius:'18px 18px 18px 4px', padding:'12px 16px' }}>
                    <div style={{ display:'flex', gap: 4, alignItems:'center' }}>
                      {[0,0.2,0.4].map(d => (
                        <div key={d} style={{ width: 6, height: 6, borderRadius: '50%', background:'var(--text-muted)', animation:'pulse 1.2s ease-in-out infinite', animationDelay:`${d}s` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </>
          )}
        </div>

        {/* Input bar */}
        {activeId && (
          <div style={{ padding:'16px 20px', borderTop:'1px solid var(--border)', background:'var(--bg-secondary)' }}>
            <div style={{ display:'flex', gap: 10, alignItems:'flex-end' }}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Type your message… (Enter to send)"
                rows={1}
                style={{
                  flex: 1, resize:'none', borderRadius: 'var(--radius-md)',
                  padding:'12px 16px', fontSize: 14, lineHeight: 1.5, maxHeight: 120,
                  overflowY: input.split('\n').length > 3 ? 'auto' : 'hidden',
                }}
              />
              <button
                className="btn-primary"
                onClick={() => send()}
                disabled={!input.trim() || loading}
                style={{ padding:'12px 18px', fontSize: 18, borderRadius: 'var(--radius-md)', flexShrink: 0 }}
              >
                ↑
              </button>
            </div>
            <div style={{ fontSize: 11, color:'var(--text-muted)', marginTop: 8, textAlign:'center' }}>
              This AI counselor provides general support and is not a substitute for professional mental health care.
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:0.3;transform:scale(0.85)} 50%{opacity:1;transform:scale(1)} }
      `}</style>
    </div>
  );
}
