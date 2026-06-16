import React, { useState } from 'react';
import {
  TrendingUp, Award, Clock, MapPin, CheckCircle, AlertCircle,
  UserCheck, Compass, Power, ShieldCheck, Navigation, Star, X
} from 'lucide-react';
import { LOCATIONS } from '../data/transitData';

const fmtTime = (secs) => {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${h}h ${m.toString().padStart(2,'0')}m`;
  if (m > 0) return `${m}m ${s.toString().padStart(2,'0')}s`;
  return `${s}s`;
};

export default function DriverApp({
  currentUser,
  activeDriver,
  activeMatchState = 'IDLE',
  setActiveMatchState,
  onDriverAccept,
  onDriverDecline,
  selectedRoute,
  activeNavigationTarget,
  setActiveNavigationTarget,
  navigationProgress,
  driverEarnings,
  driverTripCount,
  completedRidesHistory = [],
  acceptedOffers,
  declinedOffers,
  driverRating,
  totalRatings,
  isDriverOnline,
  setIsDriverOnline,
  driverOnlineSeconds,
  simulationWeather, setSimulationWeather,
  simulationTraffic, setSimulationTraffic,
}) {
  const [activeQueueStation, setActiveQueueStation] = useState('GUINDY');
  const [queuePos] = useState(3);

  const totalOffers = acceptedOffers + declinedOffers;
  const acceptanceRate = totalOffers > 0 ? ((acceptedOffers / totalOffers) * 100).toFixed(1) : '100.0';
  const simulatedSpeed = activeNavigationTarget
    ? Math.round(38 + Math.sin(navigationProgress * 0.18) * 14)
    : 0;
  const fuelLevel = activeNavigationTarget
    ? Math.max(8, 88 - navigationProgress * 0.08)
    : 88;

  const demandHotspots = [
    { key: 'GUINDY',        name: 'Guindy Metro Gate 2',        demand: 'Critical', requests: 34, payout: '₹120–180', transit: 'Metro + Rail' },
    { key: 'CENTRAL',       name: 'Chennai Central Terminal',   demand: 'Critical', requests: 52, payout: '₹180–260', transit: 'Metro + Rail' },
    { key: 'TAMBARAM',      name: 'Tambaram Bus Terminus',      demand: 'High',     requests: 28, payout: '₹140–200', transit: 'Rail + Bus' },
    { key: 'KOYAMBEDU',     name: 'Koyambedu CMBT',            demand: 'High',     requests: 41, payout: '₹100–160', transit: 'Metro + Bus' },
    { key: 'SHOLINGANALLUR',name: 'Sholinganallur OMR Junction',demand: 'Medium',   requests: 19, payout: '₹80–140',  transit: 'Bus' },
    { key: 'VELACHERY',     name: 'Velachery MRTS Station',     demand: 'Medium',   requests: 22, payout: '₹90–150',  transit: 'MRTS + Bus' },
  ];

  const handleNavigate = (key) => {
    if (activeNavigationTarget === key) { setActiveNavigationTarget(null); return; }
    if (activeNavigationTarget) return;
    setActiveNavigationTarget(key);
  };

  const demandColor = (d) => d === 'Critical' ? 'var(--accent-rose)' : d === 'High' ? 'var(--accent-amber)' : 'var(--accent-cyan)';
  const demandBg   = (d) => d === 'Critical' ? 'var(--accent-rose-dim)' : d === 'High' ? 'var(--accent-amber-dim)' : 'var(--accent-cyan-dim)';

  return (
    <div className="animate-fade-in" style={{
      flex: 1, display: 'flex', flexDirection: 'column', height: '100%',
      width: '100%', overflowY: 'auto', padding: '20px 24px', gap: '18px',
      position: 'relative'
    }}>

      {/* Offline Overlay */}
      {!isDriverOnline && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 50,
          background: 'rgba(2,5,12,0.92)', backdropFilter: 'blur(24px)',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', gap: '20px'
        }}>
          <div style={{
            width: '72px', height: '72px', borderRadius: '50%',
            background: 'var(--accent-rose-dim)', border: '2px solid var(--accent-rose)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--accent-rose)', boxShadow: '0 0 30px var(--accent-rose-glow)'
          }}>
            <Power size={36} />
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', color: '#fff', fontSize: '1.7rem' }}>Console Offline</h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', maxWidth: '300px', textAlign: 'center' }}>
            You are currently offline. Go online to join the digital queue and receive ride requests.
          </p>
          <button
            className="btn btn-emerald animate-pulse-glow"
            style={{ padding: '12px 30px', fontSize: '0.85rem', borderRadius: '10px', gap: '8px' }}
            onClick={() => setIsDriverOnline(true)}
          >
            <Power size={16} /> Go Online
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="glass-panel glow-indigo" style={{
        padding: '16px 20px', display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', borderLeft: '3px solid var(--accent-indigo)'
      }}>
        <div>
          <span style={{ fontSize: '0.65rem', color: 'var(--accent-indigo)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)', fontWeight: '700', letterSpacing: '0.1em' }}>
            Driver Operations HUD
          </span>
          <h3 style={{ fontSize: '1.3rem', marginTop: '2px' }}>
            {activeDriver?.name || currentUser?.name || 'Driver'} Console
          </h3>
          <p style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            {activeDriver?.vehicle} &nbsp;•&nbsp;
            <span style={{ color: activeMatchState === 'MATCHED' ? 'var(--accent-emerald)' : activeMatchState === 'REQUESTED' ? 'var(--accent-amber)' : 'var(--accent-blue)' }}>
              {activeMatchState === 'MATCHED' ? '🟢 Driving Passenger' : activeMatchState === 'REQUESTED' ? '🟡 Offer Pending' : '🔵 Queue Standby'}
            </span>
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', display: 'block' }}>Trust Score</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', justifyContent: 'flex-end', marginTop: '2px' }}>
              <ShieldCheck size={14} style={{ color: 'var(--accent-emerald)' }} />
              <strong style={{ fontSize: '1.4rem', color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)' }}>{activeDriver?.trustScore ?? 98}%</strong>
            </div>
          </div>
          <button
            className="btn btn-danger"
            style={{ padding: '7px 13px', borderRadius: '8px', fontSize: '0.74rem', gap: '5px' }}
            onClick={() => setIsDriverOnline(false)}
          >
            <Power size={13} /> Go Offline
          </button>
        </div>
      </div>

      {/* KPI Grid — all functional */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '14px' }}>

        <div className="kpi-card">
          <div className="kpi-label" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <TrendingUp size={13} style={{ color: 'var(--accent-emerald)' }} /> Today's Earnings
          </div>
          <div className="kpi-value" style={{ color: 'var(--accent-emerald)' }}>₹{driverEarnings.toFixed(0)}</div>
          <div className="kpi-sub" style={{ color: 'var(--accent-emerald)' }}>
            {driverTripCount} trips completed
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Clock size={13} style={{ color: 'var(--accent-blue)' }} /> Online Uptime
          </div>
          <div className="kpi-value" style={{ color: 'var(--accent-blue)', fontSize: '1.4rem' }}>
            {fmtTime(driverOnlineSeconds)}
          </div>
          <div className="kpi-sub" style={{ color: isDriverOnline ? 'var(--accent-emerald)' : 'var(--text-muted)' }}>
            <span className="live-dot" style={{ background: isDriverOnline ? 'var(--accent-emerald)' : '#4a6785', marginRight: '5px', animation: isDriverOnline ? undefined : 'none' }} />
            {isDriverOnline ? 'Live — counting' : 'Offline'}
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <CheckCircle size={13} style={{ color: 'var(--accent-cyan)' }} /> Acceptance Rate
          </div>
          <div className="kpi-value" style={{ color: 'var(--accent-cyan)' }}>{acceptanceRate}%</div>
          <div className="kpi-sub" style={{ color: 'var(--text-secondary)' }}>
            {acceptedOffers} accepted / {declinedOffers} declined
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Star size={13} style={{ color: 'var(--accent-amber)' }} /> Avg Rating
          </div>
          <div className="kpi-value" style={{ color: 'var(--accent-amber)' }}>{driverRating.toFixed(1)} ★</div>
          <div className="kpi-sub" style={{ color: 'var(--text-secondary)' }}>
            from {totalRatings} rider reviews
          </div>
        </div>
      </div>

      {/* Main 3-column workspace */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr 1fr', gap: '18px', alignItems: 'start' }}>

        {/* Column 1: Queue + Environment */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

          {/* Station Queue */}
          <div className="glass-panel" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', paddingBottom: '8px', borderBottom: '1px solid var(--glass-border)' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Clock size={14} style={{ color: 'var(--accent-blue)' }} /> Digital Queue
              </span>
              <span className="badge badge-blue">{isDriverOnline ? 'Online' : 'Offline'}</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div>
                <label style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '5px' }}>Check-in Hub</label>
                <div className="select-wrapper">
                  <select
                    className="select"
                    value={activeQueueStation}
                    onChange={e => setActiveQueueStation(e.target.value)}
                    style={{ paddingRight: '28px' }}
                  >
                    <option value="GUINDY">Guindy Metro Station</option>
                    <option value="CENTRAL">Chennai Central</option>
                    <option value="TAMBARAM">Tambaram Bus Terminus</option>
                    <option value="KOYAMBEDU">Koyambedu CMBT</option>
                    <option value="VELACHERY">Velachery MRTS Station</option>
                  </select>
                </div>
              </div>

              {isDriverOnline && (
                <div style={{ background: 'var(--accent-blue-dim)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: '10px', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {[
                    ['Queue Status', activeMatchState === 'REQUESTED' ? 'MATCH READY' : 'Active'],
                    ['Your Position', `${activeMatchState === 'REQUESTED' ? 1 : queuePos} of 14`],
                    ['Est. Wait', `~${activeMatchState === 'REQUESTED' ? 0 : queuePos * 2} mins`],
                  ].map(([label, val]) => (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>{label}:</span>
                      <strong style={{ color: label === 'Queue Status' && activeMatchState === 'REQUESTED' ? 'var(--accent-indigo)' : '#fff' }}>{val}</strong>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Simulation sandbox */}
          <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h4 style={{ fontSize: '0.8rem', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Compass size={14} style={{ color: 'var(--accent-cyan)' }} /> Simulation Sandbox
            </h4>
            {[
              { label: 'Weather', key: 'weather', options: [['clear', '☀️ Clear'], ['rain', '🌧️ Rain']], val: simulationWeather, set: setSimulationWeather },
              { label: 'Traffic', key: 'traffic', options: [['standard', '🟢 Normal'], ['heavy', '🔴 Heavy']], val: simulationTraffic, set: setSimulationTraffic }
            ].map(({ label, key, options, val, set }) => (
              <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>{label}:</span>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {options.map(([v, txt]) => (
                    <button key={v} onClick={() => set(v)} style={{
                      background: val === v ? 'var(--accent-blue-dim)' : 'rgba(255,255,255,0.02)',
                      border: `1px solid ${val === v ? 'var(--accent-blue)' : 'var(--glass-border)'}`,
                      color: val === v ? 'var(--accent-blue)' : 'var(--text-secondary)',
                      padding: '4px 9px', borderRadius: '6px', fontSize: '0.65rem', cursor: 'pointer',
                      fontWeight: val === v ? '600' : '400', transition: 'all 0.15s',
                    }}>
                      {txt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Earnings ledger */}
          <div className="glass-panel" style={{ padding: '16px' }}>
            <h4 style={{ fontSize: '0.8rem', color: 'var(--accent-emerald)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <TrendingUp size={14} /> Shift Ledger
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '200px', overflowY: 'auto' }}>
              {completedRidesHistory.length === 0 ? (
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center', padding: '10px 0' }}>No rides yet this shift.</p>
              ) : completedRidesHistory.map((ride, i) => (
                <div key={i} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '7px 10px', background: 'rgba(16,185,129,0.03)',
                  border: '1px solid rgba(16,185,129,0.1)',
                  borderLeft: '3px solid var(--accent-emerald)', borderRadius: '8px', fontSize: '0.7rem'
                }}>
                  <div>
                    <div style={{ fontWeight: '600', color: '#fff' }}>{ride.passenger}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.62rem' }}>{ride.route} • {ride.time}</div>
                    {ride.stars && (
                      <div style={{ color: 'var(--accent-amber)', fontSize: '0.6rem', marginTop: '2px' }}>
                        {'★'.repeat(ride.stars)}{'☆'.repeat(5 - ride.stars)}
                      </div>
                    )}
                  </div>
                  <strong style={{ color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)' }}>+₹{ride.payout}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Column 2: Demand Hotspots + GPS Telemetry */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

          <div className="glass-panel" style={{ padding: '16px' }}>
            <h4 style={{ fontSize: '0.82rem', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <MapPin size={14} style={{ color: 'var(--accent-indigo)' }} /> Demand Hotspots
            </h4>
            <p style={{ fontSize: '0.62rem', color: 'var(--text-muted)', marginBottom: '10px' }}>Tap a zone to lock GPS navigation target.</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
              {demandHotspots.map((spot) => {
                const navigating = activeNavigationTarget === spot.key;
                return (
                  <div key={spot.key} onClick={() => handleNavigate(spot.key)} style={{
                    padding: '10px 12px',
                    background: navigating ? 'rgba(59,130,246,0.06)' : 'rgba(255,255,255,0.01)',
                    border: `1px solid ${navigating ? 'var(--accent-blue)' : 'var(--glass-border)'}`,
                    borderLeft: `3px solid ${demandColor(spot.demand)}`,
                    borderRadius: '10px', cursor: 'pointer', transition: 'all 0.18s',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: '600', color: '#fff' }}>{spot.name}</span>
                        {navigating && <span className="live-dot blue" style={{ width: '6px', height: '6px' }} />}
                      </div>
                      <div style={{ display: 'flex', gap: '10px', marginTop: '3px' }}>
                        <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>{spot.requests} requests</span>
                        <span style={{ fontSize: '0.62rem', color: 'var(--accent-emerald)' }}>Est: {spot.payout}</span>
                        <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>{spot.transit}</span>
                      </div>
                    </div>
                    <span className="badge" style={{
                      background: demandBg(spot.demand), color: demandColor(spot.demand),
                      border: `1px solid ${demandColor(spot.demand)}44`
                    }}>{spot.demand}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live GPS Telemetry */}
          {activeNavigationTarget && (
            <div className="glass-panel glow-blue animate-fade-in" style={{
              padding: '16px', border: '1px solid rgba(59,130,246,0.3)', background: 'rgba(59,130,246,0.03)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--accent-blue)', fontWeight: '700', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>GPS NAV Active</span>
                <button onClick={() => setActiveNavigationTarget(null)} style={{
                  background: 'none', border: 'none', color: 'var(--accent-rose)', cursor: 'pointer', fontSize: '0.65rem', fontWeight: '600'
                }}>
                  <X size={14} /> Cancel
                </button>
              </div>

              <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                {/* SVG Speedometer */}
                <div style={{ position: 'relative', width: '72px', height: '72px', flexShrink: 0 }}>
                  <svg width="72" height="72" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(59,130,246,0.08)" strokeWidth="8"
                      strokeDasharray="188 251" strokeLinecap="round" transform="rotate(135 50 50)" />
                    <circle cx="50" cy="50" r="40" fill="none" stroke="var(--accent-blue)" strokeWidth="8"
                      strokeDasharray={`${(simulatedSpeed / 80) * 188} 251`} strokeLinecap="round"
                      transform="rotate(135 50 50)" style={{ transition: 'stroke-dasharray 0.3s' }} />
                  </svg>
                  <div style={{
                    position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center'
                  }}>
                    <span style={{ fontSize: '1.1rem', fontWeight: '700', color: '#fff', fontFamily: 'var(--font-mono)', lineHeight: 1 }}>{simulatedSpeed}</span>
                    <span style={{ fontSize: '0.5rem', color: 'var(--text-muted)' }}>km/h</span>
                  </div>
                </div>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ fontSize: '0.78rem', color: '#fff' }}>Target: <strong>{LOCATIONS[activeNavigationTarget]?.name || activeNavigationTarget}</strong></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--text-secondary)' }}>
                    <span>Dist: <strong>{(((100 - navigationProgress) / 100) * 4.2).toFixed(1)} km</strong></span>
                    <span>ETA: <strong>{Math.ceil(((100 - navigationProgress) / 100) * 7)} min</strong></span>
                  </div>
                  {/* Fuel bar */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.6rem', color: 'var(--text-muted)', marginBottom: '3px' }}>
                      <span>EV Battery</span>
                      <span style={{ color: fuelLevel < 20 ? 'var(--accent-rose)' : 'var(--accent-emerald)', fontWeight: '600' }}>{Math.round(fuelLevel)}%</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${fuelLevel}%`, background: fuelLevel < 20 ? 'var(--accent-rose)' : 'var(--accent-emerald)' }} />
                    </div>
                  </div>
                  {/* Nav progress */}
                  <div>
                    <div className="progress-track" style={{ height: '3px' }}>
                      <div className="progress-fill" style={{ width: `${navigationProgress}%`, background: 'var(--accent-blue)' }} />
                    </div>
                    <div style={{ fontSize: '0.58rem', color: 'var(--text-muted)', marginTop: '2px', textAlign: 'right' }}>GPS: {navigationProgress}%</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Column 3: Ride Offers + Active Journey */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

          {/* REQUESTED — Incoming offer */}
          {activeMatchState === 'REQUESTED' && selectedRoute && (
            <div className="glass-panel glow-indigo animate-pulse-glow animate-fade-in" style={{
              padding: '16px', background: 'rgba(99,102,241,0.06)', border: '1.5px solid var(--accent-indigo)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', color: 'var(--accent-indigo)', fontSize: '0.78rem', fontWeight: '700', marginBottom: '10px' }}>
                <AlertCircle size={15} /> INCOMING RIDE OFFER
              </div>
              <div style={{ fontSize: '0.72rem', display: 'flex', flexDirection: 'column', gap: '5px', marginBottom: '12px' }}>
                <div>Corridor: <strong style={{ color: '#fff' }}>{selectedRoute.segments[0].from.split(' (')[0]} ➜ {selectedRoute.segments[selectedRoute.segments.length - 1].to.split(' (')[0]}</strong></div>
                <div>Segments: <strong style={{ color: 'var(--accent-blue)' }}>{selectedRoute.segments.length} legs</strong></div>
                <div>Distance: <strong style={{ color: '#fff' }}>{selectedRoute.segments.reduce((s, seg) => s + seg.distance, 0).toFixed(1)} km</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent-emerald)', fontWeight: '700', fontSize: '0.85rem', borderTop: '1px solid var(--glass-border)', paddingTop: '8px', marginTop: '2px' }}>
                  <span>Guaranteed Payout:</span>
                  <span>₹{Math.round(selectedRoute.cost * 0.9)}</span>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <button className="btn btn-emerald" style={{ padding: '9px', fontSize: '0.75rem', borderRadius: '9px' }} onClick={onDriverAccept}>
                  <UserCheck size={14} /> Accept
                </button>
                <button className="btn btn-ghost" style={{ padding: '9px', fontSize: '0.75rem', borderRadius: '9px' }} onClick={onDriverDecline}>
                  <X size={14} /> Decline
                </button>
              </div>
            </div>
          )}

          {/* MATCHED — Active journey tracker */}
          {activeMatchState === 'MATCHED' && selectedRoute && (
            <div className="glass-panel glow-emerald animate-fade-in" style={{
              padding: '16px', background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.3)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', color: 'var(--accent-emerald)', fontSize: '0.8rem', fontWeight: '700', marginBottom: '10px' }}>
                <UserCheck size={15} /> Passenger In Transit
              </div>
              <div style={{ fontSize: '0.72rem', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <div>Route: <strong style={{ color: '#fff' }}>{selectedRoute.segments[0].from.split(' (')[0]} ➜ {selectedRoute.segments[selectedRoute.segments.length - 1].to.split(' (')[0]}</strong></div>
                <div>Net Payout: <strong style={{ color: 'var(--accent-emerald)' }}>₹{Math.round(selectedRoute.cost * 0.9)}</strong></div>
              </div>
              {/* Live checklist of segments */}
              <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                {selectedRoute.segments.map((seg, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.65rem', color: 'var(--text-secondary)',
                    padding: '5px 8px', background: 'rgba(255,255,255,0.02)', borderRadius: '7px'
                  }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-emerald)', flexShrink: 0 }} />
                    <span>Leg {i + 1}: <strong style={{ color: '#fff' }}>{seg.mode}</strong> — {seg.from.split(' (')[0]} ➜ {seg.to.split(' (')[0]}</span>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.06)', fontSize: '0.62rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                Awaiting passenger checkpoint verification...
              </div>
            </div>
          )}

          {/* Idle state */}
          {activeMatchState === 'IDLE' && (
            <div className="glass-panel" style={{ padding: '20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'var(--accent-blue-dim)', border: '1px solid rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-blue)' }}>
                <Navigation size={20} />
              </div>
              <div>
                <div style={{ fontWeight: '600', color: '#fff', fontSize: '0.82rem' }}>Waiting for Match</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '3px' }}>You are in the queue. A commuter booking will appear here.</div>
              </div>
            </div>
          )}

          {/* Recent rating display */}
          <div className="glass-panel" style={{ padding: '14px' }}>
            <h4 style={{ fontSize: '0.78rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Star size={13} style={{ color: 'var(--accent-amber)' }} /> Your Rating
            </h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--accent-amber)', fontFamily: 'var(--font-display)' }}>{driverRating.toFixed(1)}</div>
              <div>
                <div style={{ color: 'var(--accent-amber)', fontSize: '1rem', letterSpacing: '2px' }}>
                  {'★'.repeat(Math.round(driverRating))}{'☆'.repeat(5 - Math.round(driverRating))}
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{totalRatings} total reviews</div>
              </div>
            </div>
            <div style={{ marginTop: '10px' }}>
              {[5, 4, 3].map(star => {
                const fakeCount = star === 5 ? Math.round(totalRatings * 0.65) : star === 4 ? Math.round(totalRatings * 0.25) : Math.round(totalRatings * 0.1);
                const pct = Math.round((fakeCount / totalRatings) * 100);
                return (
                  <div key={star} style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.6rem', color: 'var(--accent-amber)', width: '14px' }}>{star}★</span>
                    <div className="progress-track" style={{ flex: 1 }}>
                      <div className="progress-fill" style={{ width: `${pct}%`, background: 'var(--accent-amber)' }} />
                    </div>
                    <span style={{ fontSize: '0.58rem', color: 'var(--text-muted)', width: '28px' }}>{fakeCount}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
