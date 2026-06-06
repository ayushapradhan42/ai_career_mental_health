import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name:'', email:'', password:'', department:'', year:'' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg-primary)', padding: 20 }}>
      <div style={{ width:'100%', maxWidth: 440 }}>
        <div style={{ textAlign:'center', marginBottom: 32 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 14, margin:'0 auto 16px',
            background:'linear-gradient(135deg,var(--accent-purple),var(--accent-teal))',
            display:'flex', alignItems:'center', justifyContent:'center', fontSize: 24,
          }}>✦</div>
          <h1 style={{ fontSize: 22, fontWeight: 700, fontFamily:'Sora,sans-serif' }}>Create your account</h1>
          <p style={{ color:'var(--text-secondary)', fontSize: 14, marginTop: 6 }}>Join the AI Career & Mental Health platform</p>
        </div>

        <div className="card">
          {error && (
            <div style={{ background:'rgba(248,113,113,0.1)', border:'1px solid rgba(248,113,113,0.3)', borderRadius: 8, padding:'10px 14px', marginBottom: 18, fontSize: 14, color:'var(--accent-red)' }}>
              {error}
            </div>
          )}

          <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap: 14 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, color:'var(--text-secondary)', display:'block', marginBottom: 5 }}>Full Name</label>
              <input name="name" value={form.name} onChange={handle} placeholder="Arjun Kumar" required />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, color:'var(--text-secondary)', display:'block', marginBottom: 5 }}>Email</label>
              <input name="email" type="email" value={form.email} onChange={handle} placeholder="you@university.edu" required />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, color:'var(--text-secondary)', display:'block', marginBottom: 5 }}>Password</label>
              <input name="password" type="password" value={form.password} onChange={handle} placeholder="Min 6 characters" required minLength={6} />
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 500, color:'var(--text-secondary)', display:'block', marginBottom: 5 }}>Department</label>
                <select name="department" value={form.department} onChange={handle}>
                  <option value="">Select...</option>
                  {['CSE','IT','ECE','EEE','MECH','CIVIL','MBA','MCA'].map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 500, color:'var(--text-secondary)', display:'block', marginBottom: 5 }}>Year</label>
                <select name="year" value={form.year} onChange={handle}>
                  <option value="">Year...</option>
                  {[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}
                </select>
              </div>
            </div>
            <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: 6, padding:'12px', fontSize: 15 }}>
              {loading ? <span className="spinner" /> : 'Create Account'}
            </button>
          </form>

          <p style={{ textAlign:'center', marginTop: 20, fontSize: 14, color:'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color:'var(--accent-purple)', fontWeight: 500 }}>Sign in →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
