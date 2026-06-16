import React, { useState } from 'react';
import { ShieldCheck, Mail, ArrowRight, User, Cpu, ShieldAlert, Lock, UserCheck } from 'lucide-react';

const ROLES = [
  { key: 'commuter', label: 'Commuter', icon: <User size={15} />, color: '#3b82f6', dimColor: 'rgba(59,130,246,0.12)', desc: 'Plan trips, book rides, safety tools' },
  { key: 'driver',   label: 'Driver HUD', icon: <Cpu size={15} />,      color: '#6366f1', dimColor: 'rgba(99,102,241,0.12)', desc: 'Earnings, queue, accept rides' },
  { key: 'admin',    label: 'Admin Desk',  icon: <ShieldAlert size={15} />, color: '#10b981', dimColor: 'rgba(16,185,129,0.12)', desc: 'City control, fares, shuttles' },
];

const QUICK_LOGINS = [
  { email: 'user@transit.in',  name: 'Transit User', role: 'commuter', color: '#3b82f6', hint: 'Enter your name above' },
  { email: 'driver@milegrid.in', name: '',           role: 'driver',   color: '#6366f1', hint: 'Enter your name above' },
  { email: 'admin@city.in',    name: 'City Admin',   role: 'admin',    color: '#10b981', hint: 'Enter your name above' },
];

export default function LoginOverlay({ onLoginSuccess }) {
  const [selectedRole, setSelectedRole] = useState('commuter');
  const [emailInput, setEmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const activeRole = ROLES.find(r => r.key === selectedRole);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!emailInput.trim()) { setErrorMsg('Please enter a valid email address.'); return; }
    const email = emailInput.trim();
    let name = nameInput.trim();
    if (!name) { name = email.split('@')[0]; name = name.charAt(0).toUpperCase() + name.slice(1); }
    setIsLoading(true);
    setTimeout(() => { setIsLoading(false); onLoginSuccess({ email, name, role: selectedRole }); }, 600);
  };

  const quickFill = (ql) => {
    setEmailInput(ql.email);
    if (ql.name) setNameInput(ql.name); // leave blank for driver so they enter their own name
    else setNameInput('');
    setSelectedRole(ql.role);
    setErrorMsg('');
  };

  return (
    <div style={{
      position: 'relative', zIndex: 50, width: '100%', maxWidth: '420px', margin: '0 auto', padding: '16px'
    }}>
      <div className="glass-panel animate-fade-in" style={{
        padding: '32px 28px',
        border: `1px solid ${activeRole?.color}30`,
        boxShadow: `0 20px 60px rgba(0,0,0,0.7), 0 0 40px ${activeRole?.color}15`,
        transition: 'box-shadow 0.4s, border-color 0.4s'
      }}>

        {/* Branding */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            width: '54px', height: '54px', borderRadius: '14px', margin: '0 auto 14px',
            background: `linear-gradient(135deg, ${activeRole?.color}22 0%, ${activeRole?.color}44 100%)`,
            border: `1.5px solid ${activeRole?.color}55`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: activeRole?.color, transition: 'all 0.3s'
          }}>
            <ShieldCheck size={26} />
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', fontWeight: '800', letterSpacing: '-0.02em', color: '#fff' }}>MILEGRID</h2>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px', letterSpacing: '0.04em' }}>SMART CITY TRANSIT PLATFORM</p>
        </div>

        {/* Role Selector */}
        <div style={{ marginBottom: '18px' }}>
          <label style={{ fontSize: '0.6rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: '8px' }}>Select Your Role</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
            {ROLES.map((role) => (
              <button
                key={role.key}
                type="button"
                onClick={() => { setSelectedRole(role.key); setErrorMsg(''); }}
                style={{
                  background: selectedRole === role.key ? role.dimColor : 'rgba(255,255,255,0.02)',
                  border: `1.5px solid ${selectedRole === role.key ? role.color + '55' : 'var(--glass-border)'}`,
                  color: selectedRole === role.key ? role.color : 'var(--text-muted)',
                  padding: '10px 6px', borderRadius: '10px', cursor: 'pointer',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px',
                  fontFamily: 'var(--font-sans)', fontSize: '0.7rem', fontWeight: selectedRole === role.key ? '700' : '500',
                  transition: 'all 0.2s', outline: 'none'
                }}
              >
                {role.icon}
                <span>{role.label}</span>
              </button>
            ))}
          </div>
          {activeRole && (
            <p style={{ fontSize: '0.62rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '6px', fontStyle: 'italic' }}>
              {activeRole.desc}
            </p>
          )}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
          {/* Name */}
          <div>
            <label style={{ fontSize: '0.62rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: '5px' }}>Full Name <span style={{ opacity: 0.5 }}>(Optional)</span></label>
            <div style={{ position: 'relative' }}>
              <UserCheck size={13} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
              <input
                type="text"
                className="input"
                placeholder="Your name..."
                value={nameInput}
                onChange={e => setNameInput(e.target.value)}
                style={{ paddingLeft: '34px' }}
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label style={{ fontSize: '0.62rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: '5px' }}>Email ID</label>
            <div style={{ position: 'relative' }}>
              <Mail size={13} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
              <input
                type="email"
                className="input"
                placeholder="your@email.com"
                value={emailInput}
                onChange={e => { setEmailInput(e.target.value); setErrorMsg(''); }}
                style={{ paddingLeft: '34px' }}
                required
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label style={{ fontSize: '0.62rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: '5px' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={13} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
              <input
                type="password"
                className="input"
                placeholder="••••••••"
                value={passwordInput}
                onChange={e => setPasswordInput(e.target.value)}
                style={{ paddingLeft: '34px' }}
              />
            </div>
          </div>

          {errorMsg && (
            <div style={{ color: 'var(--accent-rose)', fontSize: '0.68rem', display: 'flex', alignItems: 'center', gap: '5px' }}>⚠️ {errorMsg}</div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: '100%', padding: '12px',
              background: `linear-gradient(135deg, ${activeRole?.color} 0%, ${activeRole?.color}bb 100%)`,
              border: 'none', color: '#fff', fontWeight: '700', borderRadius: '10px',
              cursor: isLoading ? 'not-allowed' : 'pointer', opacity: isLoading ? 0.7 : 1,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px',
              fontSize: '0.82rem', fontFamily: 'var(--font-sans)', transition: 'all 0.25s',
              boxShadow: `0 4px 14px ${activeRole?.color}40`, marginTop: '4px'
            }}
          >
            {isLoading ? (
              <span className="animate-spin" style={{ display: 'inline-block', width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%' }} />
            ) : (
              <>Sign In to {activeRole?.label}<ArrowRight size={14} /></>
            )}
          </button>
        </form>

        {/* Quick Autofill */}
        <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '14px', marginTop: '16px' }}>
          <span style={{ fontSize: '0.58rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: '8px' }}>Quick Sign-In (Demo)</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {QUICK_LOGINS.map((ql) => (
              <button key={ql.role} onClick={() => quickFill(ql)} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                background: 'rgba(255,255,255,0.02)', border: `1px solid ${ql.color}22`,
                color: ql.color, padding: '7px 11px', borderRadius: '8px',
                fontSize: '0.66rem', cursor: 'pointer', transition: 'all 0.15s',
                fontFamily: 'var(--font-sans)'
              }}>
                <span style={{ fontWeight: '600' }}>
                  {ql.name || <span style={{ opacity: 0.55, fontStyle: 'italic', fontWeight: '400' }}>Enter your name ↑</span>}
                </span>
                <span style={{ opacity: 0.6, fontSize: '0.58rem', fontFamily: 'var(--font-mono)' }}>{ql.email}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
