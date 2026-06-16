import React, { useState, useEffect, useRef } from 'react';
import SmartCityCanvas from './components/SmartCityCanvas';
import CommuterApp from './components/CommuterApp';
import DriverApp from './components/DriverApp';
import AdminConsole from './components/AdminConsole';
import LoginOverlay from './components/LoginOverlay';
import { LogOut, Shield, User, Cpu } from 'lucide-react';
import { DRIVERS } from './data/transitData';

export default function App() {
  // ── Auth ─────────────────────────────────────────────────────────────────
  const [currentUser, setCurrentUser] = useState(null); // null | { email, name, role }

  // ── Transit state ─────────────────────────────────────────────────────────
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [activeSegmentIndex, setActiveSegmentIndex] = useState(0);
  const [simulatedAlert, setSimulatedAlert] = useState(null);
  const [activeShuttles, setActiveShuttles] = useState([]);
  const [activeMatchState, setActiveMatchState] = useState('IDLE'); // IDLE | REQUESTED | MATCHED
  const [reports, setReports] = useState([
    { id: 1, type: 'light', location: 'SSN', locationName: 'SSN Back Gate Road', desc: 'Streetlights broken — isolated stretch after 9 PM', time: '1 hr ago' },
    { id: 2, type: 'driver', location: 'GUINDY', locationName: 'Guindy Metro Exit', desc: 'Driver demanding extra cash ₹50 above meter', time: '30m ago' }
  ]);

  // ── Simulation env ────────────────────────────────────────────────────────
  const [simulationWeather, setSimulationWeather] = useState('clear');
  const [simulationTraffic, setSimulationTraffic] = useState('standard');
  const [activeNavigationTarget, setActiveNavigationTarget] = useState(null);
  const [navigationProgress, setNavigationProgress] = useState(0);
  const [surgeMultiplier, setSurgeMultiplier] = useState(1.0);
  const [subsidyLevel, setSubsidyLevel] = useState(0);

  // ── Active driver state (shared) ──────────────────────────────────────────
  const [activeDriver, setActiveDriver] = useState({ ...DRIVERS[0] });

  // Sync driver name from login
  useEffect(() => {
    if (currentUser?.role === 'driver') {
      setActiveDriver(prev => ({ ...prev, name: currentUser.name }));
    }
  }, [currentUser]);

  // ── Driver functional stats ───────────────────────────────────────────────
  const [driverEarnings, setDriverEarnings] = useState(840.00);
  const [driverTripCount, setDriverTripCount] = useState(6);
  const [completedRidesHistory, setCompletedRidesHistory] = useState([
    { id: 1, passenger: 'Arun M.', route: 'Guindy ➜ Tambaram', payout: 155, time: '2h ago', stars: 5 },
    { id: 2, passenger: 'Priya K.', route: 'Guindy ➜ Velachery', payout: 95, time: '1h ago', stars: 4 }
  ]);

  const [acceptedOffers, setAcceptedOffers] = useState(6);
  const [declinedOffers, setDeclinedOffers] = useState(1);
  const [driverRating, setDriverRating] = useState(4.8);
  const [totalRatings, setTotalRatings] = useState(48);
  const [isDriverOnline, setIsDriverOnline] = useState(true);
  const [driverOnlineSeconds, setDriverOnlineSeconds] = useState(0);

  // Online timer — ticks up every second while driver is online
  const timerRef = useRef(null);
  useEffect(() => {
    if (isDriverOnline && currentUser?.role === 'driver') {
      timerRef.current = setInterval(() => setDriverOnlineSeconds(s => s + 1), 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isDriverOnline, currentUser?.role]);

  // ── Driver Accept / Decline ────────────────────────────────────────────────
  const handleDriverAccept = () => {
    setAcceptedOffers(a => a + 1);
    setActiveMatchState('MATCHED');
  };

  const handleDriverDecline = () => {
    setDeclinedOffers(d => d + 1);
    setActiveMatchState('IDLE');
  };

  // ── Rating submission (commuter rates driver after journey) ───────────────
  const handleRatingSubmit = (stars, comment) => {
    const newTotal = totalRatings + 1;
    const newRating = parseFloat(((driverRating * totalRatings + stars) / newTotal).toFixed(1));
    setDriverRating(newRating);
    setTotalRatings(newTotal);
    // Update trust score: base 60 + (rating - 1) * 10, capped 60–99
    const newTrust = Math.min(99, Math.max(60, Math.round(60 + (newRating - 1) * 10)));
    setActiveDriver(prev => ({ ...prev, rating: newRating, trustScore: newTrust }));
    setActiveMatchState('IDLE');
    setSelectedRoute(null);
    setActiveSegmentIndex(0);
  };

  // ── Journey complete callback ──────────────────────────────────────────────
  const handleJourneyComplete = (routeCost) => {
    const payout = Math.round(routeCost * 0.9);
    setDriverEarnings(prev => prev + payout);
    setDriverTripCount(prev => prev + 1);
    setCompletedRidesHistory(prev => [{
      id: Date.now(),
      passenger: currentUser?.name || 'Guest',
      route: selectedRoute
        ? `${selectedRoute.segments[0].from.split(' ')[0]} ➜ ${selectedRoute.segments[selectedRoute.segments.length - 1].to.split(' ')[0]}`
        : 'Transit Corridor',
      payout,
      time: 'Just now',
      stars: null // waiting for rating
    }, ...prev]);
    // Note: don't reset matchState here — CommuterApp will show rating overlay first
  };

  // ── GPS Navigation progress simulation ────────────────────────────────────
  useEffect(() => {
    if (!activeNavigationTarget) { setNavigationProgress(0); return; }
    const interval = setInterval(() => {
      setNavigationProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setActiveNavigationTarget(null);
          return 0;
        }
        return prev + 4;
      });
    }, 300);
    return () => clearInterval(interval);
  }, [activeNavigationTarget]);

  // ── Auth handlers ──────────────────────────────────────────────────────────
  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    // Reset driver stats fresh if driver logging in
    if (user.role === 'driver') {
      setDriverOnlineSeconds(0);
      setIsDriverOnline(true);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveMatchState('IDLE');
    setSelectedRoute(null);
    setActiveSegmentIndex(0);
    setActiveNavigationTarget(null);
    clearInterval(timerRef.current);
  };

  // ── Role icon helper ──────────────────────────────────────────────────────
  const RoleIcon = ({ role }) => {
    if (role === 'commuter') return <User size={13} />;
    if (role === 'driver')   return <Cpu size={13} />;
    return <Shield size={13} />;
  };

  const roleColors = { commuter: 'var(--accent-blue)', driver: 'var(--accent-indigo)', admin: 'var(--accent-emerald)' };

  return (
    <div style={{ width: '100vw', height: '100vh', background: 'var(--bg-primary)', overflow: 'hidden', position: 'relative' }}>

      {/* Particle Canvas — always running behind everything */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        <SmartCityCanvas />
      </div>

      {/* Overlay content */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 10, display: 'flex', flexDirection: 'column', pointerEvents: 'none' }}>

        {!currentUser ? (
          /* Login — fully interactive */
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'auto' }}>
            <LoginOverlay onLoginSuccess={handleLoginSuccess} />
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%' }}>

            {/* ── Header ── */}
            <header style={{
              height: '60px',
              background: 'rgba(5,10,20,0.88)',
              backdropFilter: 'blur(24px)',
              borderBottom: '1px solid var(--glass-border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '0 24px',
              flexShrink: 0,
              pointerEvents: 'auto',
              zIndex: 20,
              boxShadow: '0 1px 20px rgba(0,0,0,0.5)'
            }}>

              {/* Branding */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '34px', height: '34px', borderRadius: '9px',
                  background: 'linear-gradient(135deg, rgba(59,130,246,0.2) 0%, rgba(99,102,241,0.2) 100%)',
                  border: '1px solid rgba(59,130,246,0.35)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <span style={{ color: 'var(--accent-blue)', fontWeight: '800', fontSize: '1.1rem', fontFamily: 'var(--font-display)' }}>M</span>
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: '800', color: '#fff', letterSpacing: '0.04em' }}>
                    MILEGRID
                  </div>
                  <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em' }}>
                    SMART TRANSIT PLATFORM
                  </div>
                </div>
              </div>

              {/* Active workspace indicator (read-only — no switcher) */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                background: 'rgba(5,10,20,0.6)',
                border: '1px solid var(--glass-border)',
                borderRadius: '10px',
                padding: '6px 14px'
              }}>
                <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: roleColors[currentUser.role], boxShadow: `0 0 6px ${roleColors[currentUser.role]}` }} />
                <span style={{ fontSize: '0.76rem', fontWeight: '600', color: roleColors[currentUser.role], textTransform: 'capitalize', letterSpacing: '0.02em' }}>
                  {currentUser.role === 'commuter' ? 'Commuter' : currentUser.role === 'driver' ? 'Driver HUD' : 'Admin Desk'}
                </span>
              </div>

              {/* User + Logout */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                  <div style={{
                    width: '32px', height: '32px', borderRadius: '50%',
                    background: `linear-gradient(135deg, ${roleColors[currentUser.role]}22 0%, ${roleColors[currentUser.role]}44 100%)`,
                    border: `1.5px solid ${roleColors[currentUser.role]}55`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: roleColors[currentUser.role]
                  }}>
                    <RoleIcon role={currentUser.role} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', fontWeight: '600', color: '#fff' }}>{currentUser.name}</div>
                    <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{currentUser.email}</div>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="btn btn-danger"
                  style={{ padding: '6px 13px', borderRadius: '8px', fontSize: '0.74rem', gap: '5px' }}
                >
                  <LogOut size={13} />
                  Sign Out
                </button>
              </div>
            </header>

            {/* ── Workspace content ── */}
            <div style={{ flex: 1, overflow: 'hidden', display: 'flex', pointerEvents: 'auto' }}>

              {currentUser.role === 'commuter' && (
                <CommuterApp
                  currentUser={currentUser}
                  onRouteSelect={(route) => { setSelectedRoute(route); setActiveSegmentIndex(0); }}
                  selectedRoute={selectedRoute}
                  activeSegmentIndex={activeSegmentIndex}
                  setActiveSegmentIndex={setActiveSegmentIndex}
                  simulatedAlert={simulatedAlert}
                  setSimulatedAlert={setSimulatedAlert}
                  activeShuttles={activeShuttles}
                  reports={reports}
                  setReports={setReports}
                  activeMatchState={activeMatchState}
                  setActiveMatchState={setActiveMatchState}
                  onJourneyComplete={handleJourneyComplete}
                  onRatingSubmit={handleRatingSubmit}
                  simulationWeather={simulationWeather}
                  setSimulationWeather={setSimulationWeather}
                  simulationTraffic={simulationTraffic}
                  setSimulationTraffic={setSimulationTraffic}
                  surgeMultiplier={surgeMultiplier}
                  subsidyLevel={subsidyLevel}
                  activeDriver={activeDriver}
                />
              )}

              {currentUser.role === 'driver' && (
                <DriverApp
                  currentUser={currentUser}
                  activeDriver={activeDriver}
                  activeMatchState={activeMatchState}
                  setActiveMatchState={setActiveMatchState}
                  onDriverAccept={handleDriverAccept}
                  onDriverDecline={handleDriverDecline}
                  selectedRoute={selectedRoute}
                  activeNavigationTarget={activeNavigationTarget}
                  setActiveNavigationTarget={setActiveNavigationTarget}
                  navigationProgress={navigationProgress}
                  driverEarnings={driverEarnings}
                  driverTripCount={driverTripCount}
                  completedRidesHistory={completedRidesHistory}
                  acceptedOffers={acceptedOffers}
                  declinedOffers={declinedOffers}
                  driverRating={driverRating}
                  totalRatings={totalRatings}
                  isDriverOnline={isDriverOnline}
                  setIsDriverOnline={setIsDriverOnline}
                  driverOnlineSeconds={driverOnlineSeconds}
                  simulationWeather={simulationWeather}
                  setSimulationWeather={setSimulationWeather}
                  simulationTraffic={simulationTraffic}
                  setSimulationTraffic={setSimulationTraffic}
                />
              )}

              {currentUser.role === 'admin' && (
                <AdminConsole
                  activeShuttles={activeShuttles}
                  setActiveShuttles={setActiveShuttles}
                  reports={reports}
                  setReports={setReports}
                  simulationWeather={simulationWeather}
                  setSimulationWeather={setSimulationWeather}
                  simulationTraffic={simulationTraffic}
                  setSimulationTraffic={setSimulationTraffic}
                  selectedRoute={selectedRoute}
                  activeSegmentIndex={activeSegmentIndex}
                  activeMatchState={activeMatchState}
                  currentUser={currentUser}
                  surgeMultiplier={surgeMultiplier}
                  setSurgeMultiplier={setSurgeMultiplier}
                  subsidyLevel={subsidyLevel}
                  setSubsidyLevel={setSubsidyLevel}
                  activeDriver={activeDriver}
                  driverRating={driverRating}
                  acceptedOffers={acceptedOffers}
                  declinedOffers={declinedOffers}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
