import React, { useState } from 'react';
import {
  BarChart2, ShieldAlert, Bus, Play, Check, XCircle,
  Activity, Landmark, ShieldCheck, Compass, Star, TrendingUp, Users, Zap
} from 'lucide-react';
import { detectShuttleClusters } from '../engine/mobilityEngine';

export default function AdminConsole({
  activeShuttles, setActiveShuttles,
  reports = [], setReports,
  simulationWeather, setSimulationWeather,
  simulationTraffic, setSimulationTraffic,
  selectedRoute, activeSegmentIndex,
  activeMatchState, currentUser,
  surgeMultiplier, setSurgeMultiplier,
  subsidyLevel, setSubsidyLevel,
  activeDriver,
  driverRating, acceptedOffers, declinedOffers
}) {
  const [clusters, setClusters] = useState(detectShuttleClusters());

  const totalOffers = acceptedOffers + declinedOffers;
  const acceptanceRate = totalOffers > 0 ? ((acceptedOffers / totalOffers) * 100).toFixed(1) : '—';

  const baseSampleFare = 180;
  const adjustedFare = Math.max(10, Math.round(baseSampleFare * surgeMultiplier - subsidyLevel));

  const progressPct = selectedRoute?.segments
    ? Math.round((activeSegmentIndex / selectedRoute.segments.length) * 100)
    : 0;

  const deployShuttle = (id) => {
    if (activeShuttles.includes(id)) return;
    setActiveShuttles(p => [...p, id]);
    setClusters(p => p.map(c => c.id === id ? { ...c, status: 'active' } : c));
    const c = clusters.find(c => c.id === id);
    if (c) alert(`✅ Feeder Shuttle dispatched for ${c.routeName}. Running in zero-surge pooling mode.`);
  };

  const resolveReport = (reportId, loc) => {
    setReports(p => p.filter(r => r.id !== reportId));
    alert(`🚔 MTC Patrol dispatched to ${loc}. Incident resolved.`);
  };

  const kpis = [
    { label: 'Active Commuters',    val: '4,822',  sub: '↑ 12% vs yesterday',  color: 'var(--accent-blue)',    icon: <Users size={14} /> },
    { label: 'Active Drivers',      val: '1,248',  sub: '↑ 8% online now',      color: 'var(--accent-indigo)', icon: <TrendingUp size={14} /> },
    { label: 'CO₂ Avoided Today',   val: '1.4 T',  sub: '↑ 2.3% savings',       color: 'var(--accent-emerald)', icon: <Zap size={14} /> },
    { label: 'Safety Alerts Open',  val: String(reports.length), sub: reports.length === 0 ? 'Grid Secure ✓' : 'Action required', color: reports.length > 0 ? 'var(--accent-rose)' : 'var(--accent-emerald)', icon: <ShieldAlert size={14} /> },
  ];

  return (
    <div className="animate-fade-in" style={{
      flex: 1, display: 'flex', flexDirection: 'column',
      height: '100%', width: '100%', overflowY: 'auto',
      padding: '20px 24px', gap: '18px'
    }}>

      {/* Header */}
      <div className="glass-panel glow-emerald" style={{
        padding: '16px 20px', display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', borderLeft: '3px solid var(--accent-emerald)'
      }}>
        <div>
          <span style={{ fontSize: '0.65rem', color: 'var(--accent-emerald)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)', fontWeight: '700', letterSpacing: '0.1em' }}>
            SaaS Control Tower
          </span>
          <h3 style={{ fontSize: '1.3rem', marginTop: '2px' }}>City Transit Orchestrator</h3>
          <p style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Real-time fare control · shuttle dispatch · safety monitoring · commuter analytics
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', display: 'block' }}>System Status</span>
          <strong style={{ fontSize: '1.1rem', color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)' }}>OPTIMAL</strong>
        </div>
      </div>

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '14px' }}>
        {kpis.map((k, i) => (
          <div key={i} className="kpi-card">
            <div className="kpi-label" style={{ display: 'flex', alignItems: 'center', gap: '5px', color: k.color }}>
              {k.icon} {k.label}
            </div>
            <div className="kpi-value" style={{ color: k.color }}>{k.val}</div>
            <div className="kpi-sub" style={{ color: 'var(--text-muted)' }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* 3-Column Workspace */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr 1fr', gap: '18px', alignItems: 'start' }}>

        {/* Col 1: Fare Controller + Driver Stats + Env Sandbox */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

          {/* Dynamic Fare Controller */}
          <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h4 style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Landmark size={14} style={{ color: 'var(--accent-emerald)' }} /> Dynamic Fare Controller
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Surge Multiplier:</span>
                <strong style={{ color: 'var(--accent-indigo)', fontFamily: 'var(--font-mono)' }}>{surgeMultiplier.toFixed(1)}×</strong>
              </div>
              <input type="range" min="1.0" max="2.5" step="0.1" value={surgeMultiplier}
                onChange={e => setSurgeMultiplier(parseFloat(e.target.value))}
                style={{ accentColor: 'var(--accent-indigo)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.6rem', color: 'var(--text-muted)' }}>
                <span>1.0× (base)</span><span>2.5× (max surge)</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Student Subsidy:</span>
                <strong style={{ color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)' }}>₹{subsidyLevel}</strong>
              </div>
              <input type="range" min="0" max="100" step="5" value={subsidyLevel}
                onChange={e => setSubsidyLevel(parseInt(e.target.value))}
                style={{ accentColor: 'var(--accent-emerald)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.6rem', color: 'var(--text-muted)' }}>
                <span>₹0 (none)</span><span>₹100 (max subsidy)</span>
              </div>
            </div>

            {/* Live fare preview */}
            <div style={{
              background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.12)',
              borderRadius: '10px', padding: '10px 12px'
            }}>
              <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '6px' }}>
                Live Fare Estimator — 15km auto ride
              </span>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Base: </span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', textDecoration: 'line-through' }}>₹{baseSampleFare}</span>
                </div>
                <div>
                  <span style={{ fontSize: '0.65rem', color: 'var(--accent-emerald)' }}>Adjusted: </span>
                  <strong style={{ fontSize: '1.1rem', color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)' }}>₹{adjustedFare}</strong>
                </div>
              </div>
              <p style={{ fontSize: '0.55rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                * Changes pushed to all live commuter booking planners instantly.
              </p>
            </div>
          </div>

          {/* Live Driver Stats */}
          <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h4 style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Star size={14} style={{ color: 'var(--accent-amber)' }} /> Active Driver Metrics
            </h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--accent-amber)', fontFamily: 'var(--font-display)' }}>
                {driverRating?.toFixed(1) ?? '—'}
              </div>
              <div>
                <div style={{ color: 'var(--accent-amber)', fontSize: '0.9rem', letterSpacing: '2px' }}>{'★'.repeat(Math.round(driverRating ?? 0))}{'☆'.repeat(5 - Math.round(driverRating ?? 0))}</div>
                <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>Driver: {activeDriver?.name}</div>
              </div>
            </div>
            {[
              ['Trust Score', `${activeDriver?.trustScore ?? '—'}%`, 'var(--accent-emerald)'],
              ['Acceptance Rate', `${acceptanceRate}%`, 'var(--accent-cyan)'],
              ['Completed Trips', `${acceptedOffers}`, 'var(--accent-blue)'],
            ].map(([lbl, val, col]) => (
              <div key={lbl} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', padding: '5px 0', borderBottom: '1px solid var(--glass-border)' }}>
                <span style={{ color: 'var(--text-secondary)' }}>{lbl}</span>
                <strong style={{ color: col }}>{val}</strong>
              </div>
            ))}
          </div>

          {/* Env sandbox */}
          <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h4 style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Compass size={14} style={{ color: 'var(--accent-blue)' }} /> Simulation Sandbox
            </h4>
            {[
              { label: 'Weather', options: [['clear','☀️ Clear'],['rain','🌧️ Rain']], val: simulationWeather, set: setSimulationWeather },
              { label: 'Traffic',  options: [['standard','🟢 Normal'],['heavy','🔴 Heavy']], val: simulationTraffic, set: setSimulationTraffic },
            ].map(({ label, options, val, set }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>{label}:</span>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {options.map(([v, txt]) => (
                    <button key={v} onClick={() => set(v)} style={{
                      background: val === v ? 'var(--accent-blue-dim)' : 'rgba(255,255,255,0.02)',
                      border: `1px solid ${val === v ? 'var(--accent-blue)' : 'var(--glass-border)'}`,
                      color: val === v ? 'var(--accent-blue)' : 'var(--text-secondary)',
                      padding: '4px 9px', borderRadius: '6px', fontSize: '0.64rem', cursor: 'pointer', transition: 'all 0.15s'
                    }}>{txt}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Col 2: Live Commuter Radar + Safety Alerts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

          {/* Live Commuter Tracking Radar */}
          <div className="glass-panel" style={{ padding: '16px' }}>
            <h4 style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
              <Activity size={14} style={{ color: 'var(--accent-blue)' }} /> Live Commuter Radar
            </h4>

            {activeMatchState === 'IDLE' && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 10px', gap: '10px' }}>
                <div style={{ position: 'relative' }}>
                  <div className="live-dot blue" style={{ width: '12px', height: '12px' }} />
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: '600', color: '#fff' }}>Grid Scanning</div>
                  <div style={{ fontSize: '0.64rem', color: 'var(--text-muted)', marginTop: '2px' }}>Awaiting active passenger sessions...</div>
                </div>
              </div>
            )}

            {activeMatchState === 'REQUESTED' && selectedRoute && (
              <div style={{ padding: '12px', background: 'var(--accent-amber-dim)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--accent-amber)' }}>⏳ Match Pending</span>
                  <span className="badge badge-amber">Awaiting driver</span>
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  <div>Route: <strong style={{ color: '#fff' }}>{selectedRoute.segments[0].from.split('(')[0]} ➜ {selectedRoute.segments[selectedRoute.segments.length - 1].to.split('(')[0]}</strong></div>
                  <div>Legs: <strong>{selectedRoute.segments.length}</strong></div>
                  <div>Fare: <strong style={{ color: 'var(--accent-emerald)' }}>₹{selectedRoute.cost}</strong></div>
                </div>
              </div>
            )}

            {activeMatchState === 'MATCHED' && selectedRoute && (
              <div style={{ padding: '12px', background: 'var(--accent-emerald-dim)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--accent-emerald)' }}>🟢 Passenger In-Transit</span>
                  <span style={{ fontSize: '0.65rem', color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)' }}>{progressPct}%</span>
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  <div>Route: <strong style={{ color: '#fff' }}>{selectedRoute.segments[0].from.split('(')[0]} ➜ {selectedRoute.segments[selectedRoute.segments.length - 1].to.split('(')[0]}</strong></div>
                  <div>Driver: <strong style={{ color: 'var(--accent-indigo)' }}>{activeDriver?.name}</strong> ({activeDriver?.vehicle})</div>
                  <div>Active leg: <strong style={{ color: 'var(--accent-blue)' }}>Leg {activeSegmentIndex + 1} — {selectedRoute.segments[activeSegmentIndex]?.mode}</strong></div>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${progressPct}%`, background: 'var(--accent-emerald)' }} />
                </div>
                <div style={{ fontSize: '0.58rem', color: 'var(--text-muted)', textAlign: 'right' }}>Leg {activeSegmentIndex + 1} of {selectedRoute.segments.length}</div>
              </div>
            )}
          </div>

          {/* Safety Alerts */}
          <div className="glass-panel glow-rose" style={{ padding: '16px', border: '1px solid rgba(244,63,94,0.18)' }}>
            <h4 style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-rose)', marginBottom: '10px' }}>
              <ShieldAlert size={15} /> Safety Companion Alerts
            </h4>
            {reports.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '14px 0', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                <ShieldCheck size={22} style={{ color: 'var(--accent-emerald)', margin: '0 auto 6px' }} />
                No active incidents. Grid secure.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
                {reports.map((rep) => (
                  <div key={rep.id} style={{
                    padding: '10px 12px', background: 'var(--accent-rose-dim)',
                    border: '1px solid rgba(244,63,94,0.15)', borderLeft: '3px solid var(--accent-rose)',
                    borderRadius: '10px', fontSize: '0.7rem'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '600', marginBottom: '3px' }}>
                      <span style={{ color: '#fff' }}>{rep.locationName}</span>
                      <span style={{ color: 'var(--accent-rose)', fontSize: '0.6rem' }}>{rep.time}</span>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.65rem' }}>{rep.desc}</p>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '7px' }}>
                      <button
                        onClick={() => resolveReport(rep.id, rep.locationName)}
                        style={{
                          background: 'var(--accent-rose)', border: 'none', color: '#fff',
                          padding: '4px 9px', borderRadius: '6px', fontSize: '0.6rem',
                          fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px',
                          transition: 'all 0.15s'
                        }}
                      >
                        <XCircle size={10} /> Dispatch Patrol
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Col 3: AI Feeder Shuttle Orchestrator */}
        <div className="glass-panel" style={{ padding: '16px' }}>
          <h4 style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-cyan)', marginBottom: '6px' }}>
            <Bus size={15} /> AI Feeder Shuttle Orchestrator
          </h4>
          <p style={{ fontSize: '0.66rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
            ML demand clustering detects peak request zones. Deploy dynamic feeder shuttles to bridge last-mile gaps and reduce surge fares.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {clusters.map(cluster => {
              const deployed = activeShuttles.includes(cluster.id);
              return (
                <div key={cluster.id} style={{
                  padding: '12px', borderRadius: '12px',
                  background: deployed ? 'rgba(16,185,129,0.04)' : 'rgba(255,255,255,0.01)',
                  border: `1px solid ${deployed ? 'rgba(16,185,129,0.25)' : 'var(--glass-border)'}`
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                    <span style={{ fontSize: '0.76rem', fontWeight: '600', color: '#fff' }}>{cluster.routeName}</span>
                    <span style={{ fontSize: '0.6rem', color: 'var(--accent-blue)', fontFamily: 'var(--font-mono)' }}>{cluster.timeRange}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.64rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                    <span>{cluster.requestsCount} commuters pooled</span>
                    <span style={{ color: 'var(--accent-emerald)' }}>Saves {cluster.carbonSavedPotential}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    {deployed ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.66rem', color: 'var(--accent-emerald)', fontWeight: '700' }}>
                        <Check size={12} /> SHUTTLE ACTIVE
                      </span>
                    ) : (
                      <button
                        onClick={() => deployShuttle(cluster.id)}
                        style={{
                          background: 'var(--accent-blue)', border: 'none', color: '#fff',
                          padding: '5px 12px', borderRadius: '7px', fontSize: '0.65rem',
                          fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center',
                          gap: '4px', transition: 'all 0.15s', boxShadow: '0 2px 8px rgba(59,130,246,0.3)'
                        }}
                      >
                        <Play size={10} /> Deploy Feeder
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
