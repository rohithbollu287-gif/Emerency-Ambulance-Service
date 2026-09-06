import { EmergencyRequest, FleetUnit, ActiveDispatchState } from './types';

export const HOTLINK_IMAGES = {
  ambulanceHero:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBY6uXDcxpmzuW3gIaL3CQubzCJWOkRClv0tC_Mhd8s4Pnz7abhkGE2svEwGtm5kTdmD-9ZEm9SFoWTiQLeTKT9SAPHkGlSJ6UxT165CkjsrLYi1HiWcbXNt8sGkgoWQd1p0QGzwAng6RPQzbIqwAT4KR4y5AOiiFuQsG0uEDNp9SfZ6AraMPGWFrtXz_YB3BhF5Lucsq75kN8PajE9eX_Qkq_vaQirg49qFtBvRnqrpBfKbdugyUModIbNxQejDcwxUyAjmqOrF8Jq',
  darkCityMap:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBEnvKhWY9To0BM44-jd45S4XRV46LBuWJS60ygkDRhVV-o_o_j1DS6Q1ykmgu4SU1qHUVdI5baFQNXhsWziNUwQ0FhAL0bxgDYdKuQMbmE1yfXZ-KN2W73-vOLej3AEGi9kGAmIyQQwEtyybpNl4jDdZuhqzo8sKWc-Y48q3KG3I2TruUy-13gTn1-SKcFOGHKiL2VvY0UJ4DmR7dnfgEv8km9lvK-yjCr8tNn-B_JN_Sa1WoWQuW3W2YKSd09qG3l7zXuciEixZIE',
  satelliteFleetMap:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAxJnqFD5hbQWNYA8Br46MGYpA4-wDj9_HODO7ONf2gQGQFAK-Y3Vz7ohoRmtgIbRs9SZlxf-foBIPxS1r21nNorQpSmeXKMZ_kRcB9sscncR9t_s_dY8Wocd0j14VcBIKBQW8zQHPjCd7TE3qkhyLDStKCQ5FKn6czofwbBi5VJu8y4EwheKKjmr0hppe5SWfpKOYHBLt_gCpFJmD_SCuYe9mlDqJ6bQLM3b4ESgjQwOfELo2hPnwTwJZGQqlC0JZGj2Wvf0Hb17r1',
  gridCityMap:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBy5klnsEppmIMmGQRh6__BP4R8t9TMPt-JfCyRNH273i6k080VIF_XAZXVUPLiIV1rOG0j7mizZ-xAtkAJl5-Ig6HpQQ5lrHzP8noTscPobaDWYp9kIEEuXbg4REG24xZXqFAEtc1zCsvNegIrZege1rT33xhXwbI3pPskVQI3AYfeAMVKwXJmBT4GJaKCpyS2zOwwO3OMdCQwQ49DQHuqRkDjPrt0RgGsVgbWE883cbnbre9pK4LpZE9k9XHeG47JXRJFaBytS4kG',
  abstractStreetMap:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBSTgQ4LiTHYFTfQbnjAz9jBNJLQ1bi4I3DydMLWRT5iwt9-EeiSZnB0bL6HpSCvon6USsbswkYSXg-MEvRW0t_ldLC_QfocLlsj0f3Payr-DnvqkH7pME_P0HVfifgQbsEFuvTw1_mFD_vSPJRSo1cMG21s8kCv69TCONbJPL2f9OoYjaAk1BliGJfegELp1N5HFUfw7ib9bwBvH61nAyAUoCHI_MEZ7YbZ_pUi-D5uTN4AsnpHu0yq4wZf4annQLsjgCqjQeueP2D',
  officerAvatar:
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
};

export const INITIAL_REQUESTS: EmergencyRequest[] = [
  {
    id: '#DX-9021',
    patientName: 'Eleanor Vance',
    callbackNumber: '+1 (555) 234-8901',
    emergencyType: 'cardiac',
    title: 'Cardiovascular Distress',
    location: '842 Metropolitan Way, North Sector',
    waitTime: '02:45',
    status: 'critical',
    ambulanceStatus: 'on_the_way',
    priorityLevel: 1,
    timestamp: '10:42 AM',
    assignedUnit: 'Unit 402',
  },
  {
    id: '#DX-9025',
    patientName: 'Marcus Bennett',
    callbackNumber: '+1 (555) 890-1234',
    emergencyType: 'respiratory',
    title: 'Respiratory Maintenance',
    location: '12 Oakhaven Dr, South Medical Center',
    waitTime: '08:12',
    status: 'standard',
    ambulanceStatus: 'accepted',
    priorityLevel: 2,
    timestamp: '10:36 AM',
  },
  {
    id: '#DX-9028',
    patientName: 'Clara Oswald',
    callbackNumber: '+1 (555) 443-7712',
    emergencyType: 'other',
    title: 'Non-Emergent Transport',
    location: 'Silver Creek Care Home',
    waitTime: '14:30',
    status: 'low_priority',
    ambulanceStatus: 'requested',
    priorityLevel: 3,
    timestamp: '10:20 AM',
  },
];

export const INITIAL_FLEET: FleetUnit[] = [
  {
    id: '402',
    name: 'UNIT 402',
    type: 'Advanced Life Support',
    status: 'available',
    location: 'Sector 4 HQ',
    crew: ['JD', 'ML'],
  },
  {
    id: '118',
    name: 'UNIT 118',
    type: 'Rapid Response',
    status: 'busy',
    location: 'Downtown Corridor',
    destination: "St. Jude's",
    estimatedArrival: '4m',
    progress: 68,
    crew: ['RK', 'TP'],
  },
  {
    id: '209',
    name: 'UNIT 209',
    type: 'Basic Life Support',
    status: 'available',
    location: 'West Station',
    crew: ['CS', 'AL'],
  },
];

export const INITIAL_ACTIVE_DISPATCH: ActiveDispatchState = {
  dispatchId: '992-ALPHA',
  unitId: '402',
  unitCode: 'MED-402-DELTA',
  officerName: 'Officer James Miller',
  officerRole: 'Senior Dispatcher & Advanced EMT',
  officerAvatar:
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  etaSeconds: 252, // 4m 12s
  speedMph: 48,
  distanceMiles: 1.4,
  emergencyLevel: 'CRITICAL (L1)',
  fuelPercent: 78,
  gpsAccuracyMeters: 2.4,
  isBroadcastingGps: true,
  sirensActive: true,
  step: 'on_the_way',
  patientName: 'Alex Henderson',
  location: '842 Metropolitan Way, North Sector',
  ambulanceCoords: {
    lat: 37.7785,
    lng: -122.4182,
    heading: 42,
    address: 'Sector 4 Rapid Emergency Station (Market & 8th)',
  },
  patientCoords: {
    lat: 37.7879,
    lng: -122.4075,
    heading: 0,
    address: '842 Metropolitan Way, North Sector',
  },
  routeSteps: [
    {
      instruction: 'Head northeast on Market St toward Franklin Emergency Corridor',
      distanceText: '0.4 mi',
      turnIcon: 'straight',
    },
    {
      instruction: 'Turn right onto Franklin Expwy (Priority Siren Signal Active)',
      distanceText: '0.5 mi',
      turnIcon: 'right',
    },
    {
      instruction: 'Turn left onto Metropolitan Way; Arriving at patient on right',
      distanceText: '0.5 mi',
      turnIcon: 'destination',
    },
  ],
};
