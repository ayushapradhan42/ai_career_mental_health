import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { mentalAPI, resumeAPI, electivesAPI, chatAPI } from '../api/services';

const StatCard = ({ icon, label, value, sub, color, onClick }) => (
  <div
    onClick={onClick}
    style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
      padding: 20, cursor: onClick ? 'pointer' : 'default',
      transition: 'border-color 0.2s, transform 0.2s',
    }}
    onMouseEnter={e => { if (onClick) { e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = 'translateY(-2px)'; } }}
    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; }}
  >
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: 12 }}>
      <div style={{ width: 38, height: 38, borderRadius: 10, background: `${color}18`, display:'flex', alignItems:'center', justifyContent:'center', fontSize: 18 }}>{icon}</div>
      <span style={{ fontSize: 11, color:'var(--text-muted)', fontWeight: 500, letterSpacing: 0.5 }}>CLICK TO OPEN →</span>
    </div>
    <div style={{ fontSize: 26, fontWeight: 700, color, marginBottom: 2 }}>{value}</div>
    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{label}</div>
    <div style={{ fontSize: 12, color:'var(--text-muted)' }}>{sub}</div>
  </div>
);

const FeatureCard = ({ icon, title, desc, path, color, nav }) => (
  <div
    onClick={() => nav(path)}
    style={{
      background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:'var(--radius-lg)',
      padding: 22, cursor:'pointer', transition:'all 0.2s', display:'flex', gap: 16, alignItems:'flex-start',
    }}
    onMouseEnter={e => { e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = 'translateY(-2px)'; }}
    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; }}
  >
    <div style={{ width: 44, height: 44, borderRadius: 12, background:`${color}18`, display:'flex', alignItems:'center', justifyContent:'center', fontSize: 22, flexShrink: 0 }}>{icon}</div>
    <div>
      <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 5 }}>{title}</div>
      <div style={{ fontSize: 13, color:'var(--text-secondary)', lineHeight: 1.5 }}>{desc}</div>
    </div>
    <div style={{ marginLeft:'auto', color:'var(--text-muted)', fontSize: 18 }}>›</div>
  </div>
);

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ assessments: 0, resumes: 0, sessions: 0, recs: 0 });
  const [recentAssessment, setRecentAssessment] = useState(null);

  useEffect(() => {
    Promise.allSettled([
      mentalAPI.history(),
      resumeAPI.list(),
      chatAPI.getSessions(),
      electivesAPI.history(),
    ]).then(([mental, resume, chat, electives]) => {
      const assessments = mental.status === 'fulfilled' ? mental.value.data.data : [];
      const resumes     = resume.status === 'fulfilled'  ? resume.value.data.data  : [];
      const sessions    = chat.status === 'fulfilled'    ? chat.value.data.data    : [];
      const recs        = electives.status === 'fulfilled' ? electives.value.data.data : [];

      setStats({ assessments: assessments.length, resumes: resumes.length, sessions: sessions.length, recs: recs.length });
      if (assessments.length > 0) setRecentAssessment(assessments[0]);
    });
  }, []);

  const riskColors = { low: 'var(--accent-green)', moderate: 'var(--accent-amber)', high: 'var(--accent-red)' };
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ display:'flex', alignItems:'center', gap: 12, marginBottom: 8 }}>
          <div style={{
            width: 44, height: 44, borderRadius: '50%',
            background:'linear-gradient(135deg,var(--accent-purple),var(--accent-teal))',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize: 16, fontWeight: 700,
          }}>
            {user?.name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2)}
          </div>
          <div>
            <div style={{ fontSize: 14, color:'var(--text-muted)' }}>{greeting}</div>
            <h1 style={{ fontSize: 22, fontWeight: 700 }}>{user?.name} 👋</h1>
          </div>
        </div>
        <p style={{ color:'var(--text-secondary)', fontSize: 14 }}>
          {user?.department && `${user.department} · `}
          {user?.year && `Year ${user.year} · `}
          Here's your wellness & career overview.
        </p>
      </div>

      {/* Stats row */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap: 16, marginBottom: 32 }}>
        <StatCard icon="◉" label="Assessments" value={stats.assessments} sub="Mental health checks" color="var(--accent-purple)" onClick={() => navigate('/depression')} />
        <StatCard icon="◈" label="Resumes" value={stats.resumes} sub="Analyzed & matched" color="var(--accent-teal)" onClick={() => navigate('/resume')} />
        <StatCard icon="◆" label="Elective Recs" value={stats.recs} sub="Course suggestions" color="var(--accent-amber)" onClick={() => navigate('/electives')} />
        <StatCard icon="◎" label="Chat Sessions" value={stats.sessions} sub="Counseling sessions" color="var(--accent-green)" onClick={() => navigate('/chat')} />
      </div>

      {/* Recent assessment card */}
      {recentAssessment && (
        <div className="card" style={{ marginBottom: 32, borderLeft:`3px solid ${riskColors[recentAssessment.riskLevel]}` }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: 12 }}>
            <span className="section-label">Latest Assessment</span>
            <span className={`badge badge-${recentAssessment.riskLevel}`}>
              {recentAssessment.riskLevel?.toUpperCase()} RISK
            </span>
          </div>
          <p style={{ fontSize: 14, color:'var(--text-secondary)', lineHeight: 1.6, marginBottom: 12 }}>
            {recentAssessment.recommendation}
          </p>
          <div style={{ display:'flex', alignItems:'center', gap: 12 }}>
            <div className="risk-bar-track" style={{ flex: 1 }}>
              <div className="risk-bar-fill" style={{
                width: `${Math.round(recentAssessment.score * 100)}%`,
                background: riskColors[recentAssessment.riskLevel],
              }} />
            </div>
            <span style={{ fontSize: 13, color:'var(--text-muted)', flexShrink: 0 }}>
              {Math.round(recentAssessment.score * 100)}%
            </span>
          </div>
        </div>
      )}

      {/* Feature cards */}
      <div className="section-label">All Features</div>
      <div style={{ display:'flex', flexDirection:'column', gap: 12 }}>
        <FeatureCard nav={navigate} icon="◉" color="var(--accent-purple)" path="/depression"
          title="Mental Health Assessment"
          desc="PHQ-9 & PSS-based depression and stress prediction using a trained ML model. Track your wellbeing over time."
        />
        <FeatureCard nav={navigate} icon="◈" color="var(--accent-teal)" path="/resume"
          title="Resume Analyzer & Career Paths"
          desc="Upload your resume — our NLP pipeline extracts skills and recommends the best-fit career tracks for you."
        />
        <FeatureCard nav={navigate} icon="◆" color="var(--accent-amber)" path="/electives"
          title="Elective Recommender"
          desc="Enter your interests and CGPA. Our TF-IDF model ranks available electives by how well they match your profile."
        />
        <FeatureCard nav={navigate} icon="◎" color="var(--accent-green)" path="/chat"
          title="AI Counseling Chatbot"
          desc="Talk to your AI counselor anytime — career confusion, exam stress, anxiety, or just need someone to listen."
        />
      </div>
    </div>
  );
}
