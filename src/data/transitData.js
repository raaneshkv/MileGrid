// MileGrid Accurate Chennai Transit Database
// Real locations, real transit modes, real connectivity
// Metro: Blue Line (Washermenpet–Airport via Central, Koyambedu, Vadapalani, Guindy)
// Suburban Rail: MSB–Tambaram line (Central → Guindy → Chromepet → Tambaram)
// MRTS: Beach–Velachery (via Adyar, Thiruvanmiyur)

export const LOCATIONS = {
  // --- Core Transit Hubs ---
  CENTRAL: {
    id: 'CENTRAL', name: 'Chennai Central', lat: 13.0827, lon: 80.2707, x: 500, y: 80,
    type: 'terminal',
    transit: { metro: true, suburbanRail: true, mrts: false, bus: true, auto: true },
    metroLine: 'Blue Line', metroStation: 'Chennai Central',
    railStation: 'Chennai Central', nearestMetroWalk: 0
  },
  KOYAMBEDU: {
    id: 'KOYAMBEDU', name: 'Koyambedu CMBT', lat: 13.0732, lon: 80.1912, x: 200, y: 120,
    type: 'terminal',
    transit: { metro: true, suburbanRail: false, mrts: false, bus: true, auto: true },
    metroLine: 'Blue Line', metroStation: 'Koyambedu', nearestMetroWalk: 0
  },
  ANNA_NAGAR: {
    id: 'ANNA_NAGAR', name: 'Anna Nagar', lat: 13.0850, lon: 80.2101, x: 280, y: 90,
    type: 'residential',
    transit: { metro: true, suburbanRail: false, mrts: false, bus: true, auto: true },
    metroLine: 'Blue Line', metroStation: 'Anna Nagar East', nearestMetroWalk: 0
  },
  VADAPALANI: {
    id: 'VADAPALANI', name: 'Vadapalani Junction', lat: 13.0527, lon: 80.2122, x: 250, y: 200,
    type: 'transit',
    transit: { metro: true, suburbanRail: false, mrts: false, bus: true, auto: true },
    metroLine: 'Blue Line', metroStation: 'Vadapalani', nearestMetroWalk: 0
  },
  GUINDY: {
    id: 'GUINDY', name: 'Guindy Metro Station', lat: 13.0067, lon: 80.2206, x: 350, y: 340,
    type: 'transit',
    transit: { metro: true, suburbanRail: true, mrts: false, bus: true, auto: true },
    metroLine: 'Blue Line', metroStation: 'Guindy',
    railStation: 'Guindy', nearestMetroWalk: 0
  },
  AIRPORT: {
    id: 'AIRPORT', name: 'Chennai Airport', lat: 12.9941, lon: 80.1709, x: 180, y: 380,
    type: 'airport',
    transit: { metro: true, suburbanRail: false, mrts: false, bus: true, auto: true },
    metroLine: 'Blue Line', metroStation: 'Chennai Airport', nearestMetroWalk: 0
  },
  EGMORE: {
    id: 'EGMORE', name: 'Egmore Station', lat: 13.0775, lon: 80.2626, x: 520, y: 110,
    type: 'transit',
    transit: { metro: false, suburbanRail: true, mrts: false, bus: true, auto: true },
    railStation: 'Egmore', nearestMetroWalk: 15 // 15min walk to Central metro
  },

  // --- Suburban Rail Corridor ---
  CHROMEPET: {
    id: 'CHROMEPET', name: 'Chromepet Station', lat: 12.9516, lon: 80.1439, x: 240, y: 480,
    type: 'transit',
    transit: { metro: false, suburbanRail: true, mrts: false, bus: true, auto: true },
    railStation: 'Chromepet', nearestMetroWalk: 35 // far from metro
  },
  TAMBARAM: {
    id: 'TAMBARAM', name: 'Tambaram Bus Terminus', lat: 12.9229, lon: 80.1275, x: 160, y: 540,
    type: 'terminal',
    transit: { metro: false, suburbanRail: true, mrts: false, bus: true, auto: true },
    railStation: 'Tambaram', nearestMetroWalk: 45 // no metro
  },

  // --- MRTS Corridor ---
  VELACHERY: {
    id: 'VELACHERY', name: 'Velachery MRTS Station', lat: 12.9785, lon: 80.2227, x: 460, y: 420,
    type: 'transit',
    transit: { metro: false, suburbanRail: true, mrts: true, bus: true, auto: true },
    mrtStation: 'Velachery', nearestMetroWalk: 50 // no metro nearby
  },
  ADYAR: {
    id: 'ADYAR', name: 'Adyar Bus Depot', lat: 13.0063, lon: 80.2575, x: 430, y: 310,
    type: 'transit',
    transit: { metro: false, suburbanRail: false, mrts: false, bus: true, auto: true },
    nearestMetroWalk: 40 // walk to Guindy metro (far)
  },
  THIRUVANMIYUR: {
    id: 'THIRUVANMIYUR', name: 'Thiruvanmiyur MRTS', lat: 12.9826, lon: 80.2589, x: 500, y: 410,
    type: 'transit',
    transit: { metro: false, suburbanRail: false, mrts: true, bus: true, auto: true },
    mrtStation: 'Thiruvanmiyur', nearestMetroWalk: 55
  },

  // --- OMR / South Chennai ---
  SHOLINGANALLUR: {
    id: 'SHOLINGANALLUR', name: 'Sholinganallur Junction', lat: 12.9010, lon: 80.2279, x: 490, y: 540,
    type: 'transit',
    transit: { metro: false, suburbanRail: false, mrts: false, bus: true, auto: true },
    nearestMetroWalk: 60 // no metro — future phase
  },
  PERUNGUDI: {
    id: 'PERUNGUDI', name: 'Perungudi IT Hub', lat: 12.9574, lon: 80.2417, x: 480, y: 470,
    type: 'office',
    transit: { metro: false, suburbanRail: false, mrts: false, bus: true, auto: true },
    nearestMetroWalk: 55
  },
  OMR_TOLL: {
    id: 'OMR_TOLL', name: 'OMR Toll (Perungalathur)', lat: 12.9210, lon: 80.2280, x: 490, y: 565,
    type: 'transit',
    transit: { metro: false, suburbanRail: false, mrts: false, bus: true, auto: true },
    nearestMetroWalk: 70
  },
  SIRUSERI: {
    id: 'SIRUSERI', name: 'Siruseri IT Park', lat: 12.8277, lon: 80.2202, x: 460, y: 650,
    type: 'office',
    transit: { metro: false, suburbanRail: false, mrts: false, bus: true, auto: true },
    nearestMetroWalk: 90 // very far from metro
  },
  SSN: {
    id: 'SSN', name: 'SSN College (Kalavakkam)', lat: 12.7523, lon: 80.1970, x: 400, y: 750,
    type: 'college',
    transit: { metro: false, suburbanRail: false, mrts: false, bus: true, auto: true },
    nearestMetroWalk: 120 // no metro — nearest is Tambaram-area (future)
  },

  // --- West Chennai ---
  TNAGAR: {
    id: 'TNAGAR', name: 'T. Nagar (Pondy Bazaar)', lat: 13.0418, lon: 80.2341, x: 420, y: 240,
    type: 'commercial',
    transit: { metro: false, suburbanRail: false, mrts: false, bus: true, auto: true },
    nearestMetroWalk: 20 // ~20min walk to Vadapalani metro
  },
  MYLAPORE: {
    id: 'MYLAPORE', name: 'Mylapore (Kapaleeshwarar)', lat: 13.0330, lon: 80.2685, x: 490, y: 260,
    type: 'heritage',
    transit: { metro: false, suburbanRail: false, mrts: false, bus: true, auto: true },
    nearestMetroWalk: 30 // no metro directly
  },
  PORUR: {
    id: 'PORUR', name: 'Porur Junction', lat: 13.0339, lon: 80.1562, x: 120, y: 270,
    type: 'transit',
    transit: { metro: false, suburbanRail: false, mrts: false, bus: true, auto: true },
    nearestMetroWalk: 50 // no metro
  },
  MEDAVAKKAM: {
    id: 'MEDAVAKKAM', name: 'Medavakkam Junction', lat: 12.9254, lon: 80.1944, x: 380, y: 600,
    type: 'residential',
    transit: { metro: false, suburbanRail: false, mrts: false, bus: true, auto: true },
    nearestMetroWalk: 80
  },

  // --- North Chennai ---
  ROYAPURAM: {
    id: 'ROYAPURAM', name: 'Royapuram Harbour', lat: 13.1109, lon: 80.2948, x: 580, y: 40,
    type: 'commercial',
    transit: { metro: false, suburbanRail: false, mrts: false, bus: true, auto: true },
    nearestMetroWalk: 25 // walk to Central
  }
};

// Chennai Metro Blue Line stations in order
export const METRO_BLUE_STATIONS = [
  'ROYAPURAM', 'CENTRAL', 'EGMORE', 'ANNA_NAGAR', 'KOYAMBEDU',
  'VADAPALANI', 'GUINDY', 'AIRPORT'
];

// Suburban Rail corridor (MSB-Tambaram)
export const SUBURBAN_RAIL_STATIONS = [
  'CENTRAL', 'EGMORE', 'GUINDY', 'CHROMEPET', 'TAMBARAM'
];

// MRTS corridor (Beach–Velachery)
export const MRTS_STATIONS = [
  'CENTRAL', 'ADYAR', 'THIRUVANMIYUR', 'VELACHERY'
];

// Networks for 3D canvas path renderer
export const NETWORKS = {
  METRO_BLUE: {
    id: 'METRO_BLUE', name: 'Metro Blue Line', color: '#3b82f6', type: 'metro',
    stations: METRO_BLUE_STATIONS,
    coordinates: [
      { x: 580, y: 40 }, { x: 500, y: 80 }, { x: 520, y: 110 }, { x: 280, y: 90 },
      { x: 200, y: 120 }, { x: 250, y: 200 }, { x: 350, y: 340 }, { x: 180, y: 380 }
    ],
    averageSpeed: 55, baseFare: 15, farePerKm: 2.5, carbonGramsPerKm: 8, reliability: 96, avgWaitTimeMinutes: 5
  },
  SUBURBAN_RAIL: {
    id: 'SUBURBAN_RAIL', name: 'Suburban Rail (MSB–Tambaram)', color: '#f43f5e', type: 'train',
    stations: SUBURBAN_RAIL_STATIONS,
    coordinates: [
      { x: 500, y: 80 }, { x: 520, y: 110 }, { x: 350, y: 340 }, { x: 240, y: 480 }, { x: 160, y: 540 }
    ],
    averageSpeed: 48, baseFare: 5, farePerKm: 0.5, carbonGramsPerKm: 12, reliability: 87, avgWaitTimeMinutes: 10
  },
  MRTS: {
    id: 'MRTS', name: 'MRTS (Beach–Velachery)', color: '#10b981', type: 'train',
    stations: MRTS_STATIONS,
    coordinates: [
      { x: 500, y: 80 }, { x: 430, y: 310 }, { x: 500, y: 410 }, { x: 460, y: 420 }
    ],
    averageSpeed: 40, baseFare: 5, farePerKm: 0.6, carbonGramsPerKm: 10, reliability: 82, avgWaitTimeMinutes: 12
  },
  MTC_21G: {
    id: 'MTC_21G', name: 'MTC Bus 21G (Tambaram–SSN)', color: '#10b981', type: 'bus',
    stations: ['TAMBARAM', 'CHROMEPET', 'SSN'],
    coordinates: [{ x: 160, y: 540 }, { x: 240, y: 480 }, { x: 400, y: 750 }],
    averageSpeed: 22, baseFare: 5, farePerKm: 1.2, carbonGramsPerKm: 22, reliability: 72, avgWaitTimeMinutes: 18
  },
  MTC_570: {
    id: 'MTC_570', name: 'MTC Bus 570 (Guindy–Siruseri)', color: '#10b981', type: 'bus',
    stations: ['GUINDY', 'VELACHERY', 'SHOLINGANALLUR', 'SIRUSERI'],
    coordinates: [{ x: 350, y: 340 }, { x: 460, y: 420 }, { x: 490, y: 540 }, { x: 460, y: 650 }],
    averageSpeed: 22, baseFare: 5, farePerKm: 1.3, carbonGramsPerKm: 24, reliability: 65, avgWaitTimeMinutes: 20
  }
};

// Transport mode base metrics
export const TRANSPORT_MODES = {
  METRO:       { name: 'Metro Blue Line', speed: 55, baseCost: 15, perKm: 2.5, carbon: 8,   safety: 97, reliability: 96 },
  TRAIN:       { name: 'Suburban Rail',   speed: 48, baseCost: 5,  perKm: 0.5, carbon: 12,  safety: 82, reliability: 87 },
  MRTS:        { name: 'MRTS Rail',       speed: 40, baseCost: 5,  perKm: 0.6, carbon: 10,  safety: 80, reliability: 82 },
  BUS:         { name: 'MTC Bus',         speed: 22, baseCost: 5,  perKm: 1.2, carbon: 22,  safety: 78, reliability: 68 },
  WALK:        { name: 'Walking',         speed: 4,  baseCost: 0,  perKm: 0,   carbon: 0,   safety: 72, reliability: 99 },
  BIKE_TAXI:   { name: 'Bike Taxi',       speed: 36, baseCost: 28, perKm: 7.0, carbon: 78,  safety: 80, reliability: 90 },
  AUTO:        { name: 'Auto Rickshaw',   speed: 28, baseCost: 35, perKm: 12,  carbon: 95,  safety: 84, reliability: 88 },
  CAB:         { name: 'Cab/Taxi',        speed: 38, baseCost: 55, perKm: 16,  carbon: 155, safety: 90, reliability: 92 },
  SHARED_AUTO: { name: 'Shared Auto',     speed: 25, baseCost: 12, perKm: 2.5, carbon: 38,  safety: 73, reliability: 76 }
};

// Hourly crowd patterns [Metro, Bus, Train, Auto/Cab]
export const CROWD_PATTERNS = {
  6: [18, 28, 22, 14], 7: [42, 52, 48, 32], 8: [88, 92, 90, 78],
  9: [96, 96, 94, 92], 10: [72, 78, 75, 62], 11: [48, 55, 50, 42],
  12: [44, 47, 45, 38], 13: [58, 62, 60, 52], 14: [48, 50, 48, 44],
  15: [62, 66, 64, 52], 16: [72, 76, 74, 62], 17: [90, 94, 92, 82],
  18: [98, 98, 97, 96], 19: [94, 91, 90, 92], 20: [72, 76, 72, 76],
  21: [46, 50, 48, 56], 22: [24, 28, 26, 32]
};

// Safety grid
export const SAFETY_GRID = {
  isolatedWalks: [
    { name: 'SSN Back Gate – Kalavakkam stretch', lat: 12.755, lon: 80.198, lightRating: 30, safetyReportCount: 14 },
    { name: 'Tambaram outer ring bypass', lat: 12.924, lon: 80.125, lightRating: 25, safetyReportCount: 22 },
    { name: 'Guindy industrial dark corridor', lat: 13.008, lon: 80.218, lightRating: 40, safetyReportCount: 8 },
    { name: 'Sholinganallur OMR night stretch', lat: 12.901, lon: 80.228, lightRating: 35, safetyReportCount: 11 }
  ],
  verifiedStands: [
    { name: 'Guindy Metro Gate 2 – Verified Auto Stand', rating: 4.8 },
    { name: 'Chennai Central – Prepaid Auto/Cab Booth', rating: 4.9 },
    { name: 'Tambaram Station – Prepaid Auto Stand', rating: 4.7 },
    { name: 'Koyambedu CMBT – Regulated Cab Point', rating: 4.6 },
    { name: 'Velachery MRTS – Auto Stand', rating: 4.5 }
  ]
};

// Driver database
export const DRIVERS = [
  { id: 'DRV001', name: 'Ravi Kumar',    vehicle: 'Auto (TN-07-CB-4122)', vehicleType: 'AUTO', rating: 4.8, cashDisputes: 0, trustScore: 98, lat: 13.007, lon: 80.220, active: true },
  { id: 'DRV002', name: 'Selvam S.',     vehicle: 'Auto (TN-09-AX-9918)', vehicleType: 'AUTO', rating: 3.9, cashDisputes: 5, trustScore: 65, lat: 12.978, lon: 80.222, active: true },
  { id: 'DRV003', name: 'Anish A.',      vehicle: 'Bike Taxi (TN-01-EE-2019)', vehicleType: 'BIKE_TAXI', rating: 4.9, cashDisputes: 0, trustScore: 99, lat: 12.753, lon: 80.197, active: true },
  { id: 'DRV004', name: 'Munusamy K.',   vehicle: 'Auto (TN-11-DF-0056)', vehicleType: 'AUTO', rating: 4.2, cashDisputes: 2, trustScore: 78, lat: 12.901, lon: 80.228, active: true },
  { id: 'DRV005', name: 'Suresh P.',     vehicle: 'Cab (TN-22-AC-1234)', vehicleType: 'CAB', rating: 4.6, cashDisputes: 0, trustScore: 92, lat: 13.073, lon: 80.191, active: true }
];
