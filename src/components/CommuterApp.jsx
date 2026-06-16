import React, { useState } from 'react';
import {
  MapPin, Clock, Shield, Award, CreditCard, ChevronRight, AlertOctagon,
  PhoneCall, User, CheckCircle, Zap, UserCheck, ShieldAlert,
  Navigation, Star, X, Send, Phone, AlertCircle, Leaf, Info
} from 'lucide-react';
import { getDnaProfile, generateRouteOptions } from '../engine/mobilityEngine';
import { LOCATIONS, SAFETY_GRID } from '../data/transitData';

const LOCATION_NAMES = Object.values(LOCATIONS).map(l => l.name);
const LOCATION_BY_NAME = Object.fromEntries(LOCATION_NAMES.map(n => [n, n]));

const modeColor = (mode) => {
  const m = {
    METRO: 'var(--accent-blue)',
    TRAIN: 'var(--color-train)',
    MRTS: 'var(--accent-emerald)',
    BUS: 'var(--accent-emerald)',
    AUTO: 'var(--accent-amber)',
    CAB: 'var(--accent-indigo)',
    BIKE_TAXI: 'var(--accent-cyan)',
    WALK: 'var(--text-muted)',
    SHARED_AUTO: 'var(--accent-amber)',
  };
  return m[mode] || 'var(--text-secondary)';
};

const tagConfig = {
  Fastest:  { bg: 'var(--accent-amber-dim)', color: 'var(--accent-amber)', border: 'rgba(245,158,11,0.25)', icon: <Zap size={10} /> },
  Cheapest: { bg: 'var(--accent-emerald-dim)', color: 'var(--accent-emerald)', border: 'rgba(16,185,129,0.25)', icon: <Award size={10} /> },
  Safest:   { bg: 'var(--accent-blue-dim)', color: 'var(--accent-blue)', border: 'rgba(59,130,246,0.25)', icon: <Shield size={10} /> },
  Green:    { bg: 'var(--accent-cyan-dim)', color: 'var(--accent-cyan)', border: 'rgba(6,182,212,0.25)', icon: <Leaf size={10} /> },
};

const DNA_TYPES = [
  { key: 'student',      label: '🎓 Student',        desc: 'Cheapest, time-flexible' },
  { key: 'professional', label: '💼 Professional',    desc: 'Fast, reliable' },
  { key: 'night_safety', label: '🌙 Night Mode',      desc: 'Max safety at night' },
  { key: 'green',        label: '🌿 Green Commuter',  desc: 'Minimize carbon' },
  { key: 'balanced',     label: '⚖️ Balanced',        desc: 'All-round optimized' },
];

export default function CommuterApp({
  currentUser, onRouteSelect, selectedRoute,
  activeSegmentIndex, setActiveSegmentIndex,
  simulatedAlert, setSimulatedAlert,
  activeShuttles = [], reports = [], setReports,
  activeMatchState = 'IDLE', setActiveMatchState,
  onJourneyComplete, onRatingSubmit,
  simulationWeather, setSimulationWeather,
  simulationTraffic, setSimulationTraffic,
  surgeMultiplier = 1.0, subsidyLevel = 0,
  activeDriver
}) {
  const [activeTab, setActiveTab] = useState('plan');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [hour, setHour] = useState(8);
  const [isSafeMode, setIsSafeMode] = useState(false);
  const [dnaType, setDnaType] = useState('student');
  const [weights, setWeights] = useState(getDnaProfile('student'));
  const [routeOptions, setRouteOptions] = useState([]);
  const [activeRouteIndex, setActiveRouteIndex] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  // Safety tab
  const [trustedCircle, setTrustedCircle] = useState([
    { name: 'Family Contact', phone: '+91 98401 23456', status: 'Linked' },
    { name: 'SSN Security Office', phone: '+91 44 2746 9700', status: 'Emergency' },
  ]);
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [sosActivated, setSosActivated] = useState(false);
  const [incomingFakeCall, setIncomingFakeCall] = useState(false);
  const [reportLocation, setReportLocation] = useState('SSN College (Kalavakkam)');
  const [newReportDesc, setNewReportDesc] = useState('');

  // Rating overlay
  const [showRatingOverlay, setShowRatingOverlay] = useState(false);
  const [ratingStars, setRatingStars] = useState(0);
  const [ratingHover, setRatingHover] = useState(0);
  const [ratingComment, setRatingComment] = useState('');

  const handleDnaChange = (key) => {
    setDnaType(key);
    setWeights(getDnaProfile(key));
  };

  const handleSearch = () => {
    if (!from || !to || from === to) return;
    setIsSearching(true);
    setTimeout(() => {
      const opts = generateRouteOptions(from, to, weights, isSafeMode, simulationWeather, hour, activeShuttles, surgeMultiplier, subsidyLevel);
      setRouteOptions(opts);
      setActiveRouteIndex(0);
      setHasSearched(true);
      if (opts.length > 0) onRouteSelect(opts[0]);
      setIsSearching(false);
    }, 700);
  };

  const selectRoute = (i) => {
    setActiveRouteIndex(i);
    onRouteSelect(routeOptions[i]);
  };

  const handleBook = () => {
    if (!selectedRoute) return;
    setActiveMatchState('REQUESTED');
  };

  const handleCancelMatch = () => { setActiveMatchState('IDLE'); };

  const handleStartJourney = () => {
    setActiveTab('tracking');
    setActiveSegmentIndex(0);
  };

  const handleVerifyArrival = () => {
    if (!selectedRoute) return;
    if (activeSegmentIndex < selectedRoute.segments.length - 1) {
      setActiveSegmentIndex(activeSegmentIndex + 1);
    } else {
      // Journey complete
      onJourneyComplete(selectedRoute.cost);
      setShowRatingOverlay(true);
    }
  };

  const handleSubmitRating = () => {
    if (ratingStars === 0) return;
    onRatingSubmit(ratingStars, ratingComment);
    setShowRatingOverlay(false);
    setRatingStars(0);
    setRatingHover(0);
    setRatingComment('');
    setActiveMatchState('IDLE');
    setActiveTab('plan');
  };

  const handleAddContact = () => {
    if (!newContactName || !newContactPhone) return;
    setTrustedCircle(p => [...p, { name: newContactName, phone: newContactPhone, status: 'Linked' }]);
    setNewContactName(''); setNewContactPhone('');
  };

  const handleSOS = () => { setSosActivated(true); alert('🚨 SOS ACTIVATED! Alerts sent to your trusted circle + Emergency services notified + Authorities dispatched.'); };
  const handleFakeCall = () => {
    setIncomingFakeCall(true);
    setTimeout(() => setIncomingFakeCall(false), 6000);
  };
  const handleReport = () => {
    if (!newReportDesc) return;
    const newRep = { id: Date.now(), type: 'user', location: 'SELECTED', locationName: reportLocation, desc: newReportDesc, time: 'Just now' };
    setReports(p => [...p, newRep]);
    setNewReportDesc('');
    alert('✅ Safety report submitted. Admin notified. Patrol on the way.');
  };

  // ── Rendered Sections ──────────────────────────────────────────────────────
  const planContent = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: '100%' }}>
      {/* Trip Configurator */}
      <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <h4 style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
          <MapPin size={14} style={{ color: 'var(--accent-blue)' }} /> Trip Planner
        </h4>

        {/* From */}
        <div className="select-wrapper">
          <select className="select" value={from} onChange={e => setFrom(e.target.value)} style={{ paddingRight: '28px' }}>
            <option value="">🛫 Origin...</option>
            {LOCATION_NAMES.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>

        {/* To */}
        <div className="select-wrapper">
          <select className="select" value={to} onChange={e => setTo(e.target.value)} style={{ paddingRight: '28px' }}>
            <option value="">🛬 Destination...</option>
            {LOCATION_NAMES.filter(n => n !== from).map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>

        {/* Hour slider */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--text-secondary)', marginBottom: '5px' }}>
            <span><Clock size={11} style={{ display: 'inline-block', marginRight: '4px', verticalAlign: 'middle' }} />Departure</span>
            <strong style={{ color: 'var(--accent-blue)', fontFamily: 'var(--font-mono)' }}>{hour}:00</strong>
          </div>
          <input type="range" min="6" max="22" value={hour} onChange={e => setHour(parseInt(e.target.value))} />
        </div>

        {/* Safe mode */}
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
            <div
              onClick={() => setIsSafeMode(!isSafeMode)}
              style={{
                width: '32px', height: '18px', borderRadius: '9px', cursor: 'pointer', flexShrink: 0,
                background: isSafeMode ? 'var(--accent-blue)' : 'rgba(255,255,255,0.06)',
                border: `1px solid ${isSafeMode ? 'var(--accent-blue)' : 'var(--glass-border)'}`,
                position: 'relative', transition: 'all 0.2s'
              }}
            >
              <div style={{
                width: '12px', height: '12px', borderRadius: '50%', background: '#fff',
                position: 'absolute', top: '2px', transition: 'left 0.2s',
                left: isSafeMode ? '16px' : '2px'
              }} />
            </div>
            <Shield size={12} style={{ color: isSafeMode ? 'var(--accent-blue)' : 'var(--text-muted)' }} />
            <span style={{ color: isSafeMode ? 'var(--accent-blue)' : 'var(--text-secondary)', fontWeight: isSafeMode ? '600' : '400', transition: 'all 0.2s' }}>
              SafeRoute Mode
            </span>
          </label>
          {/* Explanation */}
          <div style={{
            marginTop: '6px', padding: '8px 10px',
            background: isSafeMode ? 'rgba(59,130,246,0.06)' : 'rgba(255,255,255,0.02)',
            border: `1px solid ${isSafeMode ? 'rgba(59,130,246,0.18)' : 'var(--glass-border)'}`,
            borderRadius: '8px', transition: 'all 0.25s'
          }}>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'flex-start' }}>
              <Info size={11} style={{ color: isSafeMode ? 'var(--accent-blue)' : 'var(--text-muted)', marginTop: '1px', flexShrink: 0 }} />
              <p style={{ fontSize: '0.62rem', color: isSafeMode ? 'var(--text-secondary)' : 'var(--text-muted)', lineHeight: '1.55', margin: 0 }}>
                {isSafeMode
                  ? <><strong style={{ color: 'var(--accent-blue)' }}>Active:</strong> Routes now prioritise well-lit roads, verified auto stands, and shorter walking stretches. Night walking segments are filtered out. Best for solo travel after 8 PM.</>
                  : <>Filters routes to use only verified, well-lit corridors. Avoids isolated walking stretches. Recommended for women commuters and night travel.</>}
              </p>
            </div>
          </div>
        </div>

        {/* Search button */}
        <button
          className="btn btn-primary"
          style={{ width: '100%', padding: '11px', fontSize: '0.8rem', borderRadius: '10px', marginTop: '4px' }}
          onClick={handleSearch}
          disabled={!from || !to || from === to}
        >
          {isSearching ? <><span className="animate-spin" style={{ display: 'inline-block', width: '12px', height: '12px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%' }} /></> : <><Navigation size={14} /> Find Best Routes</>}
        </button>
      </div>

      {/* DNA Profile */}
      <div className="glass-panel" style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <h4 style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Zap size={12} style={{ color: 'var(--accent-indigo)' }} /> Commuter DNA
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {DNA_TYPES.map(({ key, label, desc }) => (
            <button key={key} onClick={() => handleDnaChange(key)} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '7px 10px', borderRadius: '8px', border: 'none', cursor: 'pointer', transition: 'all 0.15s',
              background: dnaType === key ? 'var(--accent-indigo-dim)' : 'transparent',
              color: dnaType === key ? 'var(--accent-indigo)' : 'var(--text-muted)',
              outline: dnaType === key ? '1px solid rgba(99,102,241,0.3)' : 'none',
              fontFamily: 'var(--font-sans)', fontSize: '0.72rem', fontWeight: dnaType === key ? '600' : '400'
            }}>
              <span>{label}</span>
              {dnaType === key && <span style={{ fontSize: '0.6rem', opacity: 0.7 }}>{desc}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Env toggles (below DNA) */}
      <div className="glass-panel" style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {[
          { label: 'Weather', options: [['clear','☀️'],['rain','🌧️']], val: simulationWeather, set: setSimulationWeather },
          { label: 'Traffic',  options: [['standard','🟢'],['heavy','🔴']], val: simulationTraffic, set: setSimulationTraffic },
        ].map(({ label, options, val, set }) => (
          <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.68rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>{label}:</span>
            <div style={{ display: 'flex', gap: '4px' }}>
              {options.map(([v, txt]) => (
                <button key={v} onClick={() => set(v)} style={{
                  background: val === v ? 'var(--accent-blue-dim)' : 'rgba(255,255,255,0.02)',
                  border: `1px solid ${val === v ? 'var(--accent-blue)' : 'var(--glass-border)'}`,
                  color: val === v ? 'var(--accent-blue)' : 'var(--text-secondary)',
                  padding: '4px 8px', borderRadius: '6px', fontSize: '0.65rem', cursor: 'pointer', transition: 'all 0.15s'
                }}>{txt}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const routeResultsContent = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%' }}>

      {/* Match / Booking status */}
      {activeMatchState === 'REQUESTED' && (
        <div className="glass-panel glow-indigo animate-pulse-glow" style={{ padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid var(--accent-indigo)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="live-dot" style={{ background: 'var(--accent-indigo)', width: '10px', height: '10px' }} />
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--accent-indigo)' }}>Searching for nearby drivers...</div>
              <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', marginTop: '2px' }}>MileGrid AI scanning {Math.round(1.2 + Math.random())}km radius</div>
            </div>
          </div>
          <button className="btn btn-ghost" style={{ padding: '5px 11px', fontSize: '0.68rem', borderRadius: '7px' }} onClick={handleCancelMatch}>
            <X size={11} /> Cancel
          </button>
        </div>
      )}

      {activeMatchState === 'MATCHED' && activeDriver && (
        <div className="glass-panel glow-emerald animate-fade-in" style={{ padding: '14px', border: '1px solid rgba(16,185,129,0.3)', background: 'rgba(16,185,129,0.03)' }}>
          <div style={{ fontSize: '0.65rem', color: 'var(--accent-emerald)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <UserCheck size={12} /> Driver Matched
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.82rem', fontWeight: '600', color: '#fff' }}>{activeDriver.name}</div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{activeDriver.vehicle}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                <span style={{ fontSize: '0.65rem', color: 'var(--accent-amber)' }}>★ {activeDriver.rating}</span>
                <span style={{ fontSize: '0.65rem', color: 'var(--accent-emerald)' }}>Trust: {activeDriver.trustScore}%</span>
              </div>
            </div>
            <button className="btn btn-emerald" style={{ padding: '9px 18px', fontSize: '0.75rem', borderRadius: '9px' }} onClick={handleStartJourney}>
              <Navigation size={13} /> Start Journey
            </button>
          </div>
        </div>
      )}

      {/* Route cards */}
      {hasSearched && routeOptions.length === 0 && (
        <div style={{ textAlign: 'center', padding: '30px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          No routes found. Try selecting different locations.
        </div>
      )}

      {routeOptions.map((route, i) => {
        const tc = tagConfig[route.tag] || tagConfig['Cheapest'];
        return (
          <div
            key={route.id || i}
            className={`route-card ${activeRouteIndex === i ? 'selected' : ''}`}
            onClick={() => selectRoute(i)}
          >
            {/* Tag + name row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: '3px',
                  fontSize: '0.62rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em',
                  padding: '2px 8px', borderRadius: '20px',
                  background: tc.bg, color: tc.color, border: `1px solid ${tc.border}`
                }}>{tc.icon} {route.tag}</span>
                <span style={{ fontSize: '0.76rem', fontWeight: '600', color: '#fff' }}>{route.name}</span>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--accent-blue)', fontFamily: 'var(--font-mono)', fontWeight: '700' }}>{route.duration}m</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)', fontWeight: '700' }}>₹{route.cost}</span>
              </div>
            </div>

            {/* Segments */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap', marginBottom: '8px' }}>
              {route.segments.map((seg, si) => (
                <React.Fragment key={si}>
                  <span style={{
                    fontSize: '0.65rem', fontWeight: '600', padding: '2px 7px', borderRadius: '6px',
                    background: `${modeColor(seg.mode)}18`, color: modeColor(seg.mode),
                    border: `1px solid ${modeColor(seg.mode)}30`
                  }}>{seg.mode}</span>
                  {si < route.segments.length - 1 && <ChevronRight size={11} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />}
                </React.Fragment>
              ))}
            </div>

            {/* Route legs detail */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', marginBottom: '8px', paddingLeft: '6px', borderLeft: '2px solid rgba(255,255,255,0.04)' }}>
              {route.segments.map((seg, si) => (
                <div key={si} style={{ fontSize: '0.62rem', color: 'var(--text-secondary)', display: 'flex', gap: '6px' }}>
                  <span style={{ color: modeColor(seg.mode), fontWeight: '600', minWidth: '60px' }}>{seg.mode}</span>
                  <span>{seg.from.split('(')[0].trim()} → {seg.to.split('(')[0].trim()}</span>
                  {seg.line && <span style={{ color: 'var(--text-muted)' }}>({seg.line})</span>}
                  <span style={{ color: 'var(--text-muted)', marginLeft: 'auto' }}>{seg.distance}km</span>
                </div>
              ))}
            </div>

            {/* Metrics row */}
            <div style={{ display: 'flex', gap: '12px', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '8px' }}>
              {[
                { label: 'Safety', val: `${route.safetyScore}%`, color: route.safetyScore > 80 ? 'var(--accent-emerald)' : route.safetyScore > 60 ? 'var(--accent-amber)' : 'var(--accent-rose)' },
                { label: 'Reliability', val: `${route.reliabilityScore}%`, color: 'var(--accent-blue)' },
                { label: 'CO₂ Saved', val: `${route.carbonSaved}kg`, color: 'var(--accent-cyan)' },
              ].map(({ label, val, color }) => (
                <div key={label}>
                  <div style={{ fontSize: '0.58rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
                  <div style={{ fontSize: '0.72rem', color, fontWeight: '700' }}>{val}</div>
                </div>
              ))}
              {route.crowd && (
                <div style={{ marginLeft: 'auto' }}>
                  <div style={{ fontSize: '0.58rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Crowd</div>
                  <div style={{ fontSize: '0.72rem', color: route.crowd.percentage > 80 ? 'var(--accent-rose)' : route.crowd.percentage > 50 ? 'var(--accent-amber)' : 'var(--accent-emerald)', fontWeight: '700' }}>{route.crowd.level}</div>
                </div>
              )}
            </div>

            {/* Book button when this card is selected */}
            {activeRouteIndex === i && activeMatchState === 'IDLE' && (
              <button
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '10px', padding: '10px', fontSize: '0.78rem', borderRadius: '9px' }}
                onClick={(e) => { e.stopPropagation(); handleBook(); }}
              >
                <CreditCard size={13} /> Confirm &amp; Book Ride
              </button>
            )}
          </div>
        );
      })}

      {!hasSearched && (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          padding: '40px 20px', gap: '12px', textAlign: 'center',
          background: 'rgba(59,130,246,0.02)', border: '1px dashed rgba(59,130,246,0.12)',
          borderRadius: '16px'
        }}>
          <Navigation size={32} style={{ color: 'var(--text-muted)' }} />
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Plan Your Journey</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Select origin & destination, choose your Commuter DNA, then search for AI-ranked routes.</div>
          </div>
        </div>
      )}
    </div>
  );

  const trackingContent = selectedRoute ? (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div className="glass-panel" style={{ padding: '16px' }}>
        <div style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--accent-blue)', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Navigation size={14} /> Journey Progress — Leg {activeSegmentIndex + 1} of {selectedRoute.segments.length}
        </div>

        {/* Vertical stepper */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
          {selectedRoute.segments.map((seg, i) => {
            const isActive = i === activeSegmentIndex;
            const isDone = i < activeSegmentIndex;
            return (
              <div key={i} style={{ display: 'flex', gap: '12px' }}>
                {/* Node + line */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                  <div style={{
                    width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0,
                    background: isDone ? 'var(--accent-emerald)' : isActive ? 'var(--accent-blue)' : 'rgba(255,255,255,0.06)',
                    border: `2px solid ${isDone ? 'var(--accent-emerald)' : isActive ? 'var(--accent-blue)' : 'var(--glass-border)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: isActive ? '0 0 12px var(--accent-blue-glow)' : isDone ? '0 0 8px var(--accent-emerald-glow)' : 'none',
                    transition: 'all 0.3s',
                    zIndex: 1
                  }}>
                    {isDone ? <CheckCircle size={14} color="#fff" /> : <span style={{ fontSize: '0.62rem', fontWeight: '700', color: isActive ? '#fff' : 'var(--text-muted)' }}>{i + 1}</span>}
                  </div>
                  {i < selectedRoute.segments.length - 1 && (
                    <div style={{ width: '2px', flex: 1, minHeight: '28px', background: isDone ? 'var(--accent-emerald)' : 'rgba(255,255,255,0.05)', margin: '4px 0', borderRadius: '2px' }} />
                  )}
                </div>

                {/* Content */}
                <div style={{ flex: 1, paddingBottom: i < selectedRoute.segments.length - 1 ? '14px' : '0' }}>
                  <div style={{
                    padding: '10px 12px', borderRadius: '10px', transition: 'all 0.25s',
                    background: isActive ? 'rgba(59,130,246,0.05)' : isDone ? 'rgba(16,185,129,0.03)' : 'rgba(255,255,255,0.01)',
                    border: `1px solid ${isActive ? 'rgba(59,130,246,0.25)' : isDone ? 'rgba(16,185,129,0.15)' : 'var(--glass-border)'}`
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <span style={{
                        fontSize: '0.72rem', fontWeight: '700', padding: '2px 7px', borderRadius: '5px',
                        background: `${modeColor(seg.mode)}18`, color: modeColor(seg.mode)
                      }}>{seg.mode}</span>
                      <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{seg.duration}m · {seg.distance}km</span>
                    </div>
                    <div style={{ fontSize: '0.68rem', color: isDone ? 'var(--accent-emerald)' : isActive ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      {seg.from.split('(')[0]} → {seg.to.split('(')[0]}
                      {seg.line && <span style={{ color: modeColor(seg.mode), marginLeft: '5px', fontSize: '0.6rem' }}>({seg.line})</span>}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Action button */}
        {activeMatchState === 'MATCHED' && (
          <div style={{ marginTop: '14px' }}>
            <button className="btn btn-emerald" style={{ width: '100%', padding: '11px', fontSize: '0.8rem', borderRadius: '10px' }} onClick={handleVerifyArrival}>
              <CheckCircle size={14} />
              {activeSegmentIndex < selectedRoute.segments.length - 1 ? `Mark Leg ${activeSegmentIndex + 1} Complete` : '🏁 Journey Complete!'}
            </button>
          </div>
        )}
      </div>

      {/* Journey summary */}
      <div className="glass-panel" style={{ padding: '14px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
        {[
          ['Total Duration', `${selectedRoute.duration} min`, 'var(--accent-blue)'],
          ['Total Fare', `₹${selectedRoute.cost}`, 'var(--accent-emerald)'],
          ['CO₂ Saved', `${selectedRoute.carbonSaved} kg`, 'var(--accent-cyan)'],
        ].map(([label, val, color]) => (
          <div key={label} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.58rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>{label}</div>
            <div style={{ fontSize: '1rem', fontWeight: '700', color, fontFamily: 'var(--font-display)' }}>{val}</div>
          </div>
        ))}
      </div>

      {activeMatchState !== 'MATCHED' && (
        <div className="glass-panel" style={{ padding: '14px', textAlign: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {activeMatchState === 'IDLE' ? 'Book a ride first to begin tracking.' : 'Waiting for driver to accept...'}
          </div>
        </div>
      )}
    </div>
  ) : (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '14px', color: 'var(--text-muted)', textAlign: 'center' }}>
      <Navigation size={32} />
      <p style={{ fontSize: '0.8rem' }}>Search for a route and book to track your journey.</p>
    </div>
  );

  const safetyContent = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* SOS */}
      <div className="glass-panel" style={{ padding: '16px', textAlign: 'center', border: '1px solid rgba(244,63,94,0.2)' }}>
        <h4 style={{ fontSize: '0.82rem', color: 'var(--accent-rose)', marginBottom: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
          <ShieldAlert size={15} /> Emergency SOS
        </h4>
        <button
          onClick={handleSOS}
          style={{
            width: '90px', height: '90px', borderRadius: '50%', border: 'none', cursor: 'pointer',
            background: sosActivated ? 'rgba(244,63,94,0.3)' : 'var(--accent-rose)',
            color: '#fff', fontWeight: '800', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em',
            boxShadow: `0 0 ${sosActivated ? '30px' : '14px'} rgba(244,63,94,0.5)`,
            transition: 'all 0.2s', animation: sosActivated ? 'pulse-glow 0.8s infinite' : 'none',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', margin: '0 auto',
            gap: '3px'
          }}
        >
          <AlertOctagon size={22} />
          <span>{sosActivated ? 'SENT' : 'SOS'}</span>
        </button>
        <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '10px', maxWidth: '220px', margin: '10px auto 0' }}>
          Hold-less tap to alert your trusted circle + emergency services.
        </p>
      </div>

      {/* Fake Call */}
      <div className="glass-panel" style={{ padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: '0.78rem', fontWeight: '600', color: '#fff' }}>Fake Incoming Call</div>
          <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', marginTop: '2px' }}>Simulates an incoming call to help you exit uncomfortable situations.</div>
        </div>
        <button className="btn btn-ghost" style={{ padding: '8px 14px', gap: '5px', flexShrink: 0 }} onClick={handleFakeCall}>
          <Phone size={13} /> Simulate
        </button>
      </div>

      {/* Incoming fake call banner */}
      {incomingFakeCall && (
        <div className="glass-panel glow-blue animate-fade-in" style={{ padding: '14px', display: 'flex', alignItems: 'center', gap: '12px', border: '1px solid rgba(59,130,246,0.4)' }}>
          <div className="animate-pulse-glow" style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--accent-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 0 16px rgba(59,130,246,0.6)' }}>
            <PhoneCall size={18} color="#fff" />
          </div>
          <div>
            <div style={{ fontWeight: '700', color: '#fff', fontSize: '0.85rem' }}>Incoming Call</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Home · +91 98401 23456</div>
          </div>
          <button onClick={() => setIncomingFakeCall(false)} style={{ marginLeft: 'auto', background: 'var(--accent-rose)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* Trusted Circle */}
      <div className="glass-panel" style={{ padding: '14px' }}>
        <h4 style={{ fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
          <User size={13} style={{ color: 'var(--accent-blue)' }} /> Trusted Safety Circle
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '10px' }}>
          {trustedCircle.map((c, i) => (
            <div key={i} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '8px 10px', background: 'rgba(59,130,246,0.04)',
              border: '1px solid rgba(59,130,246,0.1)', borderRadius: '8px', fontSize: '0.7rem'
            }}>
              <div>
                <div style={{ color: '#fff', fontWeight: '600' }}>{c.name}</div>
                <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.6rem' }}>{c.phone}</div>
              </div>
              <span className={`badge ${c.status === 'Emergency' ? 'badge-rose' : 'badge-blue'}`}>{c.status}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          <input className="input" placeholder="Contact name" value={newContactName} onChange={e => setNewContactName(e.target.value)} style={{ flex: 1 }} />
          <input className="input" placeholder="+91..." value={newContactPhone} onChange={e => setNewContactPhone(e.target.value)} style={{ width: '110px' }} />
          <button className="btn btn-primary" style={{ padding: '8px 12px', borderRadius: '8px', flexShrink: 0 }} onClick={handleAddContact}>
            <Send size={12} />
          </button>
        </div>
      </div>

      {/* Incident Report */}
      <div className="glass-panel" style={{ padding: '14px' }}>
        <h4 style={{ fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
          <AlertCircle size={13} style={{ color: 'var(--accent-amber)' }} /> Submit Safety Report
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
          <div className="select-wrapper">
            <select className="select" value={reportLocation} onChange={e => setReportLocation(e.target.value)} style={{ paddingRight: '28px' }}>
              {LOCATION_NAMES.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <textarea
            className="input" placeholder="Describe the safety concern…" rows={3}
            value={newReportDesc} onChange={e => setNewReportDesc(e.target.value)}
            style={{ resize: 'vertical', fontFamily: 'var(--font-sans)', lineHeight: '1.5' }}
          />
          <button className="btn btn-danger" style={{ width: '100%', padding: '9px', fontSize: '0.75rem', borderRadius: '8px' }} onClick={handleReport}>
            <ShieldAlert size={13} /> Submit Report to Admin
          </button>
        </div>
      </div>

      {/* Verified stands */}
      <div className="glass-panel" style={{ padding: '14px' }}>
        <h4 style={{ fontSize: '0.76rem', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
          <Award size={13} style={{ color: 'var(--accent-emerald)' }} /> Verified Transit Stands
        </h4>
        {SAFETY_GRID.verifiedStands.map((s, i) => (
          <div key={i} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '6px 0', borderBottom: i < SAFETY_GRID.verifiedStands.length - 1 ? '1px solid var(--glass-border)' : 'none',
            fontSize: '0.68rem'
          }}>
            <span style={{ color: 'var(--text-secondary)' }}>{s.name}</span>
            <span style={{ color: 'var(--accent-amber)', fontWeight: '700' }}>★ {s.rating}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="animate-fade-in" style={{
      flex: 1, display: 'flex', height: '100%', width: '100%', overflow: 'hidden',
      position: 'relative'
    }}>
      {/* Rating Overlay */}
      {showRatingOverlay && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 100,
          background: 'rgba(2,5,12,0.92)', backdropFilter: 'blur(28px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div className="glass-panel glow-indigo" style={{
            padding: '32px', maxWidth: '380px', width: '90%', textAlign: 'center',
            display: 'flex', flexDirection: 'column', gap: '18px',
            border: '1px solid rgba(99,102,241,0.3)'
          }}>
            <div>
              <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🎉</div>
              <h3 style={{ fontSize: '1.4rem', fontFamily: 'var(--font-display)' }}>Journey Complete!</h3>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
                You arrived safely. How was your experience with <strong style={{ color: 'var(--accent-indigo)' }}>{activeDriver?.name || 'your driver'}</strong>?
              </p>
            </div>

            {/* Stars */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
              {[1, 2, 3, 4, 5].map(n => (
                <button key={n}
                  onMouseEnter={() => setRatingHover(n)}
                  onMouseLeave={() => setRatingHover(0)}
                  onClick={() => setRatingStars(n)}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer', fontSize: '2rem',
                    color: n <= (ratingHover || ratingStars) ? 'var(--accent-amber)' : 'rgba(255,255,255,0.15)',
                    transition: 'all 0.15s', transform: n <= (ratingHover || ratingStars) ? 'scale(1.15)' : 'scale(1)'
                  }}
                >★</button>
              ))}
            </div>

            {ratingStars > 0 && (
              <p style={{ fontSize: '0.72rem', color: 'var(--accent-amber)' }}>
                {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent! 🌟'][ratingStars]}
              </p>
            )}

            {/* Comment */}
            <textarea
              className="input"
              placeholder="Add a note (optional)..."
              rows={3}
              value={ratingComment}
              onChange={e => setRatingComment(e.target.value)}
              style={{ fontFamily: 'var(--font-sans)', lineHeight: '1.5', resize: 'none' }}
            />

            <button
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px', fontSize: '0.82rem', borderRadius: '10px', opacity: ratingStars === 0 ? 0.5 : 1 }}
              onClick={handleSubmitRating}
              disabled={ratingStars === 0}
            >
              <Send size={14} /> Submit Rating
            </button>

            <button onClick={() => { setShowRatingOverlay(false); setActiveMatchState('IDLE'); setActiveTab('plan'); }}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.68rem', cursor: 'pointer' }}>
              Skip for now
            </button>
          </div>
        </div>
      )}

      {/* ── Main Layout ────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', width: '100%', height: '100%', overflow: 'hidden' }}>

        {/* Left Sidebar */}
        <div style={{
          width: '300px', flexShrink: 0, height: '100%', overflowY: 'auto',
          padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px',
          borderRight: '1px solid var(--glass-border)',
          background: 'rgba(5,10,20,0.55)', backdropFilter: 'blur(12px)'
        }}>
          {/* User greeting */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingBottom: '10px', borderBottom: '1px solid var(--glass-border)' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--accent-blue-dim)', border: '1px solid rgba(59,130,246,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-blue)', flexShrink: 0 }}>
              <User size={16} />
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: '600', color: '#fff' }}>{currentUser?.name || 'Commuter'}</div>
              <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Smart Transit Member</div>
            </div>
          </div>

          {/* Tab buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {[
              { key: 'plan', icon: <Navigation size={14} />, label: 'Route Planner' },
              { key: 'tracking', icon: <CheckCircle size={14} />, label: 'Journey Tracker' },
              { key: 'safety', icon: <Shield size={14} />, label: 'Safety Companion' },
            ].map(({ key, icon, label }) => (
              <button key={key} onClick={() => setActiveTab(key)} style={{
                display: 'flex', alignItems: 'center', gap: '9px', padding: '9px 12px',
                borderRadius: '9px', border: 'none', cursor: 'pointer', transition: 'all 0.15s',
                background: activeTab === key ? 'var(--accent-blue-dim)' : 'transparent',
                color: activeTab === key ? 'var(--accent-blue)' : 'var(--text-muted)',
                outline: activeTab === key ? '1px solid rgba(59,130,246,0.25)' : 'none',
                fontFamily: 'var(--font-sans)', fontSize: '0.78rem', fontWeight: activeTab === key ? '600' : '400',
                textAlign: 'left', width: '100%'
              }}>
                {icon} {label}
                {key === 'tracking' && activeMatchState === 'MATCHED' && (
                  <span className="live-dot green" style={{ marginLeft: 'auto', width: '6px', height: '6px' }} />
                )}
              </button>
            ))}
          </div>

          {/* Tab-specific sidebar content (plan inputs) */}
          {activeTab === 'plan' && planContent}
        </div>

        {/* Main Content */}
        <div style={{ flex: 1, height: '100%', overflowY: 'auto', padding: '20px 22px' }}>
          <div className="animate-fade-in" key={activeTab} style={{ minHeight: '100%' }}>
            {activeTab === 'plan'     && routeResultsContent}
            {activeTab === 'tracking' && trackingContent}
            {activeTab === 'safety'   && safetyContent}
          </div>
        </div>
      </div>
    </div>
  );
}
