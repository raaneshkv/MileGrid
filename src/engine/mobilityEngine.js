// MileGrid AI Mobility Engine v4 — Accurate Chennai Multi-Modal Routing
// Routes are generated based on REAL Chennai transit geography:
//   Metro Blue Line: Central ↔ Airport (via Koyambedu, Vadapalani, Guindy)
//   Suburban Rail: Central ↔ Tambaram (via Guindy, Chromepet)
//   MRTS: Central ↔ Velachery (via Adyar, Thiruvanmiyur)
//   SSN College (Kalavakkam): NO metro nearby — bus/auto from Tambaram/Sholinganallur only

import { TRANSPORT_MODES, CROWD_PATTERNS, SAFETY_GRID, LOCATIONS } from '../data/transitData';

// ─── 1. DNA Profile Builder ───────────────────────────────────────────────────
export const getDnaProfile = (type) => {
  const profiles = {
    balanced:     { time: 50, cost: 50, safety: 50, carbon: 50, reliability: 50 },
    student:      { time: 35, cost: 95, safety: 40, carbon: 55, reliability: 55 },
    professional: { time: 92, cost: 35, safety: 70, carbon: 30, reliability: 95 },
    night_safety: { time: 45, cost: 30, safety: 100, carbon: 25, reliability: 80 },
    elderly:      { time: 28, cost: 40, safety: 95, carbon: 35, reliability: 92 },
    green:        { time: 28, cost: 60, safety: 50, carbon: 100, reliability: 58 }
  };
  return profiles[type] || profiles.balanced;
};

// ─── 2. ETA Predictor ────────────────────────────────────────────────────────
export const predictEta = (segments, hour, weather = 'clear') => {
  const weatherMult = weather === 'rain' ? 1.38 : 1.0;
  let totalTime = 0;
  const enriched = segments.map((seg, i) => {
    const mode = TRANSPORT_MODES[seg.mode] || TRANSPORT_MODES.BUS;
    let peakFactor = 1.0;
    if (['BUS', 'CAB', 'AUTO', 'BIKE_TAXI', 'SHARED_AUTO'].includes(seg.mode)) {
      if (hour >= 8 && hour <= 10) peakFactor = 1.5;
      else if (hour >= 17 && hour <= 20) peakFactor = 1.65;
      else if (hour >= 12 && hour <= 14) peakFactor = 1.15;
    }
    const effectiveSpeed = mode.speed / (peakFactor * weatherMult);
    let dur = Math.round((seg.distance / effectiveSpeed) * 60);
    // waiting time
    const waits = { METRO: 5, TRAIN: 10, MRTS: 12, BUS: 18, CAB: 5, AUTO: 6, BIKE_TAXI: 5, WALK: 0, SHARED_AUTO: 8 };
    dur += i === 0 ? Math.min(waits[seg.mode] || 5, 3) : (waits[seg.mode] || 5);
    totalTime += dur;
    return { ...seg, duration: dur };
  });
  return {
    totalTime,
    segments: enriched,
    delayProbability: weather === 'rain' ? 78 : 18,
    delayReason: weather === 'rain' ? 'Monsoon waterlogging on key corridors' : 'Standard peak flow'
  };
};

// ─── 3. Carbon Estimator ─────────────────────────────────────────────────────
export const estimateCarbon = (segments) => {
  let total = 0, baseline = 0;
  segments.forEach(seg => {
    const mode = TRANSPORT_MODES[seg.mode] || TRANSPORT_MODES.BUS;
    total += mode.carbon * seg.distance;
    baseline += TRANSPORT_MODES.CAB.carbon * seg.distance;
  });
  const saved = Math.max(0, baseline - total);
  return {
    emittedKg: parseFloat((total / 1000).toFixed(2)),
    savedKg: parseFloat((saved / 1000).toFixed(2)),
    greenPoints: Math.round(saved * 12)
  };
};

// ─── 4. Safety Scorer ────────────────────────────────────────────────────────
export const predictSafety = (segments, hour, isSafeMode = false) => {
  const isNight = hour < 6 || hour >= 21;
  const warnings = [];
  let sum = 0;
  segments.forEach(seg => {
    const mode = TRANSPORT_MODES[seg.mode] || TRANSPORT_MODES.BUS;
    let s = mode.safety;
    if (isNight) {
      if (seg.mode === 'WALK') { s -= 30; warnings.push('Night walking stretch detected — unsafe after 9 PM.'); }
      else if (seg.mode === 'BUS') { s -= 12; warnings.push('Reduced bus frequency and lighting after 9 PM.'); }
      else if (seg.mode === 'AUTO') { s -= 5; }
    }
    if (isSafeMode && seg.mode === 'WALK') s += 18;
    if (isSafeMode && seg.mode === 'AUTO') s += 8;
    sum += Math.max(10, Math.min(100, s));
  });
  const score = Math.round(sum / segments.length);
  return {
    score,
    risk: score > 85 ? 'Low' : score > 65 ? 'Medium' : 'High',
    warnings,
    actionNeeded: score < 70 ? 'Switch to SafeRoute Mode for illuminated, verified corridors.' : 'Safe commute window.'
  };
};

// ─── 5. Reliability ──────────────────────────────────────────────────────────
export const predictReliability = (segments) => {
  const avg = segments.reduce((s, seg) => s + (TRANSPORT_MODES[seg.mode]?.reliability || 70), 0) / segments.length;
  return { score: Math.round(avg), status: avg > 85 ? 'High' : avg > 70 ? 'Medium' : 'Low' };
};

// ─── 6. Transfer Risk ────────────────────────────────────────────────────────
export const predictTransferRisk = (segments) => {
  if (segments.length < 2) return { risk: 'Low', reason: 'Single-mode trip — no transfer needed.' };
  for (let i = 0; i < segments.length - 1; i++) {
    if (segments[i].mode === 'BUS' && segments[i + 1].mode === 'TRAIN') {
      return { risk: 'Medium', reason: 'Bus arrival variance may cause missed suburban rail connection.' };
    }
    if (segments[i].mode === 'BUS' && segments[i + 1].mode === 'METRO') {
      return { risk: 'Low', reason: 'Bus frequency aligns well with metro schedule.' };
    }
    if (segments[i].mode === 'WALK' && segments[i].distance > 0.8) {
      return { risk: 'Medium', reason: 'Long transfer walk (>800m). Allows time variance.' };
    }
  }
  return { risk: 'Low', reason: 'Smooth transfer points on this corridor.' };
};

// ─── 7. Crowd Forecast ───────────────────────────────────────────────────────
export const forecastCrowd = (segments, hour) => {
  const p = CROWD_PATTERNS[hour] || [50, 50, 50, 50];
  let max = 0;
  segments.forEach(seg => {
    const idx = { METRO: 0, MRTS: 0, BUS: 1, TRAIN: 2, SHARED_AUTO: 3, AUTO: 3, CAB: 3, BIKE_TAXI: 3, WALK: 3 }[seg.mode] ?? 3;
    if (p[idx] > max) max = p[idx];
  });
  return {
    percentage: max,
    level: max > 90 ? 'Overcrowded' : max > 70 ? 'High' : max > 40 ? 'Medium' : 'Low',
    description: max > 90 ? 'Extremely packed — consider off-peak or alternate mode.' : 'Manageable crowd levels.'
  };
};

// ─── 8. Fare Fairness ────────────────────────────────────────────────────────
export const checkFareFairness = (mode, distance, requestedFare) => {
  const m = TRANSPORT_MODES[mode] || TRANSPORT_MODES.CAB;
  const min = m.baseCost + m.perKm * distance * 0.9;
  const max = m.baseCost + m.perKm * distance * 1.25;
  return {
    fairRange: [Math.round(min), Math.round(max)],
    isOverpriced: requestedFare > max,
    difference: Math.max(0, Math.round(requestedFare - max)),
    badge: requestedFare > max ? 'Surge Price Detected' : 'Fair Price ✓'
  };
};

// ─── 9. Route Ranker ─────────────────────────────────────────────────────────
export const rankRoutes = (routes, dnaWeights, hour, weather = 'clear', surge = 1.0, subsidy = 0) => {
  const ranked = routes.map(route => {
    const etaObj = predictEta(route.segments, hour, weather);
    const duration = etaObj.totalTime;
    let cost = route.segments.reduce((s, seg) => {
      const m = TRANSPORT_MODES[seg.mode] || TRANSPORT_MODES.BUS;
      return s + m.baseCost + m.perKm * seg.distance;
    }, 0);
    cost = Math.max(5, Math.round(cost * surge - subsidy));
    const safety = predictSafety(route.segments, hour).score;
    const reliability = predictReliability(route.segments).score;
    const carbon = estimateCarbon(route.segments);
    const carbonScore = Math.max(10, 100 - carbon.emittedKg * 22);
    const timeScore = Math.max(10, 100 - duration * 0.7);
    const costScore = Math.max(10, 100 - cost * 0.35);
    const composite = Math.round(
      timeScore * (dnaWeights.time / 100) +
      costScore * (dnaWeights.cost / 100) +
      safety * (dnaWeights.safety / 100) +
      reliability * (dnaWeights.reliability / 100) +
      carbonScore * (dnaWeights.carbon / 100)
    );
    return {
      ...route,
      segments: etaObj.segments,
      duration, cost, safetyScore: safety, reliabilityScore: reliability,
      carbonSaved: carbon.savedKg, greenPoints: carbon.greenPoints,
      compositeScore: composite,
      transferRisk: predictTransferRisk(route.segments),
      crowd: forecastCrowd(route.segments, hour),
      warnings: predictSafety(route.segments, hour).warnings
    };
  });
  return ranked.sort((a, b) => b.compositeScore - a.compositeScore);
};

// ─── 10. Geo Distance (lat/lon Haversine in km) ──────────────────────────────
const haversine = (loc1, loc2) => {
  const R = 6371;
  const dLat = (loc2.lat - loc1.lat) * Math.PI / 180;
  const dLon = (loc2.lon - loc1.lon) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(loc1.lat * Math.PI / 180) * Math.cos(loc2.lat * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2;
  return parseFloat((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
};

// ─── 11. Location key resolver ───────────────────────────────────────────────
const resolveKey = (name) => {
  if (!name) return 'CENTRAL';
  const u = name.toUpperCase().trim();
  if (u.includes('SSN') || u.includes('KALAVAKKAM')) return 'SSN';
  if (u.includes('CENTRAL') && !u.includes('EGMORE')) return 'CENTRAL';
  if (u.includes('GUINDY')) return 'GUINDY';
  if (u.includes('TAMBARAM')) return 'TAMBARAM';
  if (u.includes('VELACHERY')) return 'VELACHERY';
  if (u.includes('SHOLINGANALLUR')) return 'SHOLINGANALLUR';
  if (u.includes('SIRUSERI')) return 'SIRUSERI';
  if (u.includes('TNAGAR') || u.includes('T. NAGAR') || u.includes('T NAGAR') || u.includes('PONDY')) return 'TNAGAR';
  if (u.includes('ADYAR')) return 'ADYAR';
  if (u.includes('KOYAMBEDU') || u.includes('CMBT')) return 'KOYAMBEDU';
  if (u.includes('ANNA NAGAR') || u.includes('ANNA_NAGAR')) return 'ANNA_NAGAR';
  if (u.includes('VADAPALANI')) return 'VADAPALANI';
  if (u.includes('MYLAPORE') || u.includes('KAPALEESHWARAR')) return 'MYLAPORE';
  if (u.includes('AIRPORT') || u.includes('MEENAMBAKKAM')) return 'AIRPORT';
  if (u.includes('EGMORE')) return 'EGMORE';
  if (u.includes('CHROMEPET')) return 'CHROMEPET';
  if (u.includes('PERUNGUDI')) return 'PERUNGUDI';
  if (u.includes('THIRUVANMIYUR') || u.includes('TIRUVANMIYUR')) return 'THIRUVANMIYUR';
  if (u.includes('PORUR')) return 'PORUR';
  if (u.includes('MEDAVAKKAM')) return 'MEDAVAKKAM';
  if (u.includes('ROYAPURAM')) return 'ROYAPURAM';
  if (u.includes('OMR')) return 'OMR_TOLL';
  // fallback: find by substring match on location names
  for (const [key, loc] of Object.entries(LOCATIONS)) {
    if (u.includes(key)) return key;
  }
  return 'CENTRAL';
};

// ─── 12. Realistic Chennai Route Builder ─────────────────────────────────────
// Returns realistic multi-modal routes based on actual transit availability
const buildRoutes = (fromKey, toKey, fromLoc, toLoc, dist, activeShuttles) => {
  const from = fromLoc.name;
  const to = toLoc.name;
  const fromTransit = fromLoc.transit || {};
  const toTransit = toLoc.transit || {};

  // Helper: both locations metro-accessible?
  const bothMetro = fromTransit.metro && toTransit.metro;
  const bothRail = fromTransit.suburbanRail && toTransit.suburbanRail;
  const bothMrts = fromTransit.mrts && toTransit.mrts;

  const routes = [];

  // ── OPTION A: Direct Cab (always available) ─────────────────────────────
  routes.push({
    id: 'cab_direct', name: `Direct Cab / Taxi`, tag: 'Fastest',
    description: 'Book a metered cab or app-based taxi. Door-to-door, fastest option.',
    segments: [{ mode: 'CAB', from, to, distance: dist }]
  });

  // ── OPTION B: Metro (only if both ends are metro-accessible) ───────────
  if (bothMetro) {
    const walkIn = Math.min(fromLoc.nearestMetroWalk || 5, 5) / 60 * 4; // walk dist km
    const walkOut = Math.min(toLoc.nearestMetroWalk || 5, 5) / 60 * 4;
    const metroSegs = [];
    if (walkIn > 0.1) metroSegs.push({ mode: 'WALK', from, to: `${fromLoc.metroStation || from} Metro Station`, distance: parseFloat(walkIn.toFixed(1)) });
    metroSegs.push({ mode: 'METRO', from: `${fromLoc.metroStation || from} Station`, to: `${toLoc.metroStation || to} Station`, distance: Math.max(1.5, dist - walkIn - walkOut), line: 'Blue Line' });
    if (walkOut > 0.1) metroSegs.push({ mode: 'WALK', from: `${toLoc.metroStation || to} Metro Station`, to, distance: parseFloat(walkOut.toFixed(1)) });
    routes.push({ id: 'metro', name: 'Metro Blue Line', tag: 'Cheapest', description: 'Chennai Metro Blue Line — air-conditioned, punctual, low-carbon.', segments: metroSegs });
  }

  // ── OPTION C: Suburban Rail (only if both ends have suburban rail) ──────
  if (bothRail) {
    const railSegs = [];
    const walkToStation = 0.3;
    railSegs.push({ mode: 'WALK', from, to: `${fromLoc.railStation || from} Station`, distance: walkToStation });
    railSegs.push({ mode: 'TRAIN', from: `${fromLoc.railStation || from} Station`, to: `${toLoc.railStation || to} Station`, distance: Math.max(1, dist - 0.6) });
    railSegs.push({ mode: 'WALK', from: `${toLoc.railStation || to} Station`, to, distance: walkToStation });
    routes.push({ id: 'train', name: 'Suburban Rail (EMU)', tag: 'Cheapest', description: 'Chennai Suburban Rail — most affordable inter-city corridor option.', segments: railSegs });
  }

  // ── OPTION D: MRTS (if both on MRTS corridor) ───────────────────────────
  if (bothMrts) {
    routes.push({
      id: 'mrts', name: 'MRTS Elevated Rail', tag: 'Green',
      description: 'Mass Rapid Transit System — elevated rail connecting south Chennai to Central.',
      segments: [
        { mode: 'WALK', from, to: `${from} MRTS Stop`, distance: 0.2 },
        { mode: 'MRTS', from: `${from} MRTS`, to: `${to} MRTS`, distance: Math.max(1.2, dist - 0.4) },
        { mode: 'WALK', from: `${to} MRTS Stop`, to, distance: 0.2 }
      ]
    });
  }

  // ── OPTION E: SSN-specific routes ───────────────────────────────────────
  if (fromKey === 'SSN' || toKey === 'SSN') {
    const isSsnTo = toKey === 'SSN';
    const otherKey = isSsnTo ? fromKey : toKey;
    const otherLoc = LOCATIONS[otherKey];

    // Bus 21G via Tambaram (cheapest to SSN from north)
    if (['CENTRAL', 'GUINDY', 'TAMBARAM', 'CHROMEPET', 'EGMORE'].includes(otherKey)) {
      const viaTambaram = otherKey !== 'TAMBARAM';
      const tambaramDist = haversine(LOCATIONS['TAMBARAM'], LOCATIONS['SSN']);
      const leg1Dist = viaTambaram ? haversine(otherLoc, LOCATIONS['TAMBARAM']) : 0;
      const segs = [];
      if (viaTambaram) {
        segs.push({ mode: 'TRAIN', from: isSsnTo ? from : 'SSN — Kalavakkam Bus Stop', to: 'Tambaram Station', distance: leg1Dist });
      }
      segs.push({ mode: 'BUS', from: isSsnTo ? 'Tambaram Bus Terminus' : 'SSN Bus Stop (21G)', to: isSsnTo ? 'SSN Bus Stop' : 'Tambaram Bus Terminus', distance: tambaramDist, line: '21G / 21H' });
      if (!isSsnTo && viaTambaram) {
        segs.push({ mode: 'TRAIN', from: 'Tambaram Station', to, distance: leg1Dist });
      }
      if (!routes.find(r => r.id === 'ssn_train_bus')) {
        routes.push({ id: 'ssn_train_bus', name: 'Suburban Train + Bus 21G', tag: 'Cheapest', description: 'Take Suburban Rail to Tambaram, then MTC Bus 21G directly to SSN College. Most popular student route.', segments: isSsnTo ? segs : segs.reverse() });
      }
    }

    // Auto via Sholinganallur (if from OMR belt)
    if (['SHOLINGANALLUR', 'PERUNGUDI', 'VELACHERY', 'SIRUSERI', 'OMR_TOLL'].includes(otherKey)) {
      const sholDist = haversine(LOCATIONS['SHOLINGANALLUR'], LOCATIONS['SSN']);
      routes.push({
        id: 'ssn_auto_omr', name: 'Auto via Sholinganallur', tag: 'Safest',
        description: 'Auto rickshaw from Sholinganallur to SSN through Kalavakkam road. Standard OMR commute.',
        segments: isSsnTo
          ? [{ mode: 'BUS', from, to: 'Sholinganallur Junction', distance: haversine(otherLoc, LOCATIONS['SHOLINGANALLUR']) }, { mode: 'AUTO', from: 'Sholinganallur Auto Stand', to, distance: sholDist }]
          : [{ mode: 'AUTO', from, to: 'Sholinganallur Junction', distance: sholDist }, { mode: 'BUS', from: 'Sholinganallur Bus Stop', to, distance: haversine(LOCATIONS['SHOLINGANALLUR'], otherLoc) }]
      });
    }
  }

  // ── OPTION F: Bus route (always available, generic) ─────────────────────
  if (!bothMetro && !bothRail) {
    routes.push({
      id: 'bus_route', name: 'MTC Bus Route', tag: 'Cheapest',
      description: 'MTC city bus — most affordable option. Best during off-peak hours.',
      segments: [
        { mode: 'WALK', from, to: `${from} Bus Stop`, distance: 0.3 },
        { mode: 'BUS', from: `${from} Bus Stop`, to: `${to} Bus Stop`, distance: Math.max(1, dist - 0.6) },
        { mode: 'WALK', from: `${to} Bus Stop`, to, distance: 0.3 }
      ]
    });
  }

  // ── OPTION G: Metro + Auto feeder (from non-metro to metro hub, then auto) 
  if (!fromTransit.metro && toTransit.metro) {
    const nearestMetroHub = Object.entries(LOCATIONS)
      .filter(([, l]) => l.transit?.metro)
      .sort(([, a], [, b]) => haversine(fromLoc, a) - haversine(fromLoc, b))[0];
    if (nearestMetroHub) {
      const [hubKey, hubLoc] = nearestMetroHub;
      const distToHub = haversine(fromLoc, hubLoc);
      const hubToDestMetro = haversine(hubLoc, toLoc);
      routes.push({
        id: 'auto_metro', name: `Auto to ${hubLoc.metroStation || hubLoc.name} + Metro`, tag: 'Safest',
        description: `Auto to nearest Metro station (${hubLoc.name}), then Metro Blue Line to destination.`,
        segments: [
          { mode: 'AUTO', from, to: hubLoc.name, distance: distToHub },
          { mode: 'METRO', from: `${hubLoc.metroStation || hubLoc.name} Station`, to: `${toLoc.metroStation || to} Station`, distance: hubToDestMetro, line: 'Blue Line' }
        ]
      });
    }
  }

  // ── OPTION H: Bike Taxi (for short/medium distances < 15km) ─────────────
  if (dist <= 18) {
    routes.push({
      id: 'bike_taxi', name: 'Bike Taxi (Rapido / Ola Bike)', tag: 'Green',
      description: 'Affordable, traffic-beating two-wheeler ride. Great for quick solo commutes.',
      segments: [{ mode: 'BIKE_TAXI', from, to, distance: dist }]
    });
  }

  // ── OPTION I: Shuttle if active (admin-dispatched) ────────────────────────
  const shuttleRoutes = { C1: ['TAMBARAM', 'SSN'], C2: ['VELACHERY', 'SIRUSERI', 'SHOLINGANALLUR'] };
  for (const [shuttleId, stops] of Object.entries(shuttleRoutes)) {
    if (activeShuttles.includes(shuttleId) && stops.includes(fromKey) && stops.includes(toKey)) {
      routes.push({
        id: `shuttle_${shuttleId}`, name: `MileGrid AI Feeder Shuttle (${shuttleId})`,
        tag: 'Green',
        description: 'AI-dispatched shared feeder shuttle. Zero surge, pooled & carbon-offset.',
        segments: [{ mode: 'SHARED_AUTO', from, to, distance: dist, line: `MileFeeder ${shuttleId}` }]
      });
      break;
    }
  }

  // Ensure at least 3 options
  if (routes.length < 3) {
    routes.push({
      id: 'auto_direct', name: 'Auto Rickshaw (Metered)', tag: 'Safest',
      description: 'Metered auto rickshaw — negotiate or use app-booked verified stand.',
      segments: [{ mode: 'AUTO', from, to, distance: dist }]
    });
  }

  // Deduplicate by id
  const seen = new Set();
  return routes.filter(r => { if (seen.has(r.id)) return false; seen.add(r.id); return true; });
};

// ─── 13. Main Route Options Generator ────────────────────────────────────────
export const generateRouteOptions = (
  from, to, dnaWeights, isSafeMode = false,
  weather = 'clear', hour = 8, activeShuttles = [],
  surgeMultiplier = 1.0, subsidyLevel = 0
) => {
  const fromKey = resolveKey(from);
  const toKey = resolveKey(to);

  if (fromKey === toKey) return []; // same location

  const fromLoc = LOCATIONS[fromKey] || LOCATIONS['CENTRAL'];
  const toLoc   = LOCATIONS[toKey]   || LOCATIONS['CENTRAL'];
  const dist    = Math.max(1.5, haversine(fromLoc, toLoc));

  const baseRoutes = buildRoutes(fromKey, toKey, fromLoc, toLoc, dist, activeShuttles);
  return rankRoutes(baseRoutes, dnaWeights, hour, weather, surgeMultiplier, subsidyLevel);
};

// ─── 14. Shuttle Cluster Detector (for Admin) ─────────────────────────────────
export const detectShuttleClusters = () => [
  { id: 'C1', routeName: 'Tambaram ⇆ SSN College (21G corridor)', requestsCount: 34, timeRange: '07:30 – 08:15 AM', status: 'ready', carbonSavedPotential: '42.6 kg CO₂/day' },
  { id: 'C2', routeName: 'Velachery ⇆ Siruseri IT Parks (OMR)', requestsCount: 58, timeRange: '08:00 – 08:45 AM', status: 'ready', carbonSavedPotential: '91.8 kg CO₂/day' },
  { id: 'C3', routeName: 'Guindy ⇆ Sholinganallur (OMR junction)', requestsCount: 27, timeRange: '08:15 – 09:00 AM', status: 'ready', carbonSavedPotential: '35.4 kg CO₂/day' },
  { id: 'C4', routeName: 'Koyambedu ⇆ Porur ⇆ Vadapalani (west)', requestsCount: 19, timeRange: '09:00 – 09:30 AM', status: 'ready', carbonSavedPotential: '28.2 kg CO₂/day' }
];

// ─── 15. Disruption / Rerouting Engine ───────────────────────────────────────
export const checkReroute = (currentRoute, activeSegmentIndex, delayType) => {
  if (delayType === 'bus_breakdown') return {
    message: 'MTC bus breakdown reported ahead. Dynamic rerouting activated.',
    alertType: 'danger',
    newSegment: { mode: 'AUTO', from: 'Current Stop', to: 'Nearest Rail Station', distance: 1.2 },
    actionLabel: 'Auto to nearest station (+8 mins, saves ₹0, reliable)'
  };
  if (delayType === 'heavy_traffic') return {
    message: 'Severe congestion detected. Bike Taxi bypasses jammed roads.',
    alertType: 'warning',
    newSegment: { mode: 'BIKE_TAXI', from: 'Current Location', to: 'Destination', distance: 3.5 },
    actionLabel: 'Switch to Bike Taxi (saves ~22 mins)'
  };
  return null;
};
