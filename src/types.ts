export type ScreenType = 'login' | 'user' | 'admin' | 'request' | 'tracking' | 'driver-nav' | 'home';

export type UserRole = 'user' | 'admin' | 'guest';

export interface AuthUser {
  id: string;
  name: string;
  emailOrPhone: string;
  role: UserRole;
  gender?: 'Male' | 'Female' | 'Non-Binary' | 'Prefer not to say' | string;
  age?: number | string;
  bloodGroup?: string;
  diseases?: string[];
  allergies?: string[];
  emergencyContact?: {
    name: string;
    relation: string;
    phone: string;
  };
  badgeId?: string; // For admin / dispatcher
  hospitalAffiliation?: string;
  avatar?: string;
  lastLogin?: string;
}

export type EmergencyClassification = 'cardiac' | 'trauma' | 'respiratory' | 'other';

export type AmbulanceStatus =
  | 'requested'
  | 'accepted'
  | 'assigned'
  | 'on_the_way'
  | 'pickup_done'
  | 'at_hospital'
  | 'completed';

export interface EmergencyRequest {
  id: string;
  patientName: string;
  callbackNumber: string;
  emergencyType: EmergencyClassification;
  title: string;
  location: string;
  coordinates?: NavigationCoordinate;
  waitTime: string;
  status: 'critical' | 'standard' | 'low_priority';
  priorityLevel: number;
  timestamp: string;
  assignedUnit?: string;
  ambulanceStatus?: AmbulanceStatus;
  age?: number | string;
  gender?: string;
  bloodGroup?: string;
  callerPhone?: string;
  callerName?: string;
  userId?: string;
}

export interface FleetUnit {
  id: string;
  name: string;
  type: 'Advanced Life Support' | 'Rapid Response' | 'Basic Life Support';
  status: 'available' | 'busy' | 'en_route';
  location: string;
  destination?: string;
  estimatedArrival?: string;
  progress?: number;
  crew: string[];
  coords?: NavigationCoordinate;
  speedMph?: number;
  heading?: number;
}

export interface NavigationCoordinate {
  lat: number;
  lng: number;
  heading?: number;
  address?: string;
  accuracyMeters?: number;
  altitude?: number;
  speed?: number;
  timestamp?: number;
}

export interface NavigationStep {
  instruction: string;
  distanceText: string;
  turnIcon: 'straight' | 'right' | 'left' | 'uturn' | 'destination';
}

export interface ActiveDispatchState {
  dispatchId: string;
  unitId: string;
  unitCode: string;
  officerName: string;
  officerRole: string;
  officerAvatar: string;
  etaSeconds: number;
  speedMph: number;
  distanceMiles: number;
  emergencyLevel: string;
  fuelPercent: number;
  gpsAccuracyMeters: number;
  isBroadcastingGps: boolean;
  sirensActive: boolean;
  step: AmbulanceStatus;
  statusMessage?: string;
  patientName: string;
  location: string;
  ambulanceCoords?: NavigationCoordinate;
  patientCoords?: NavigationCoordinate;
  routeSteps?: NavigationStep[];
}
