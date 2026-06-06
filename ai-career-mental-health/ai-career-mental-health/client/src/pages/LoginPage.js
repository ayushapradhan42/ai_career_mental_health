import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form, setForm]   = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg-primary)', padding: 20 }}>
      <div style={{ width:'100%', maxWidth: 420 }}>
        {/* Logo mark */}
        <div style={{ textAlign:'center', marginBottom: 36 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 14, margin:'0 auto 16px',
            background:'linear-gradient(135deg,var(--accent-purple),var(--accent-teal))',
            display:'flex', alignItems:'center', justifyContent:'center', fontSize: 24,
          }}>✦</div>
          <h1 style={{ fontSize: 22, fontWeight: 700, fontFamily:'Sora,sans-serif' }}>Welcome back</h1>
          <p style={{ color:'var(--text-secondary)', fontSize: 14, marginTop: 6 }}>Sign in to your AI assistant</p>
        </div>

        <div className="card">
          {error && (
            <div style={{ background:'rgba(248,113,113,0.1)', border:'1px solid rgba(248,113,113,0.3)', borderRadius: 8, padding:'10px 14px', marginBottom: 18, fontSize: 14, color:'var(--accent-red)' }}>
              {error}
            </div>
          )}

          <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, color:'var(--text-secondary)', display:'block', marginBottom: 6 }}>Email</label>
              <input name="email" type="email" value={form.email} onChange={handle} placeholder="you@university.edu" required />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, color:'var(--text-secondary)', display:'block', marginBottom: 6 }}>Password</label>
              <input name="password" type="password" value={form.password} onChange={handle} placeholder="••••••••" required />
            </div>
            <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: 4, padding:'12px', fontSize: 15 }}>
              {loading ? <span className="spinner" /> : 'Sign In'}
            </button>
          </form>

          <p style={{ textAlign:'center', marginTop: 20, fontSize: 14, color:'var(--text-secondary)' }}>
            No account?{' '}
            <Link to="/register" style={{ color:'var(--accent-purple)', fontWeight: 500 }}>Create one →</Link>
          </p>
        </div>

        {/* Demo hint */}
        <p style={{ textAlign:'center', marginTop: 16, fontSize: 12, color:'var(--text-muted)' }}>
          Demo: register any email / password to get started
        </p>
      </div>
    </div>
  );
}
