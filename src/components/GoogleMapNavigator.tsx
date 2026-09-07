// Source: Google Maps Platform Code Assist
import React, { useState, useEffect, Component, ErrorInfo, ReactNode } from 'react';
import {
  MapPin,
  Ambulance,
  Navigation,
  Compass,
  Layers,
  ExternalLink,
  Volume2,
  VolumeX,
  Gauge,
  Radio,
  Clock,
  Maximize2,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { NavigationCoordinate, NavigationStep } from '../types';

/**
 * Validates whether a provided string matches the signature of a valid Google Maps Platform API key.
 * Genuine keys start with 'AIza' and are typically 39 characters in length.
 */
function isValidGoogleMapsKey(key: unknown): key is string {
  if (!key || typeof key !== 'string') return false;
  const trimmed = key.trim();
  return trimmed.startsWith('AIza') && trimmed.length >= 35 && trimmed.length <= 45;
}

interface MapErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
  onError?: () => void;
}

interface MapErrorBoundaryState {
  hasError: boolean;
}

class MapErrorBoundary extends Component<MapErrorBoundaryProps, MapErrorBoundaryState> {
  constructor(props: MapErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.warn('Map rendering intercepted by boundary:', error, errorInfo);
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface GoogleMapNavigatorProps {
  ambulanceCoords?: NavigationCoordinate;
  patientCoords?: NavigationCoordinate;
  routeSteps?: NavigationStep[];
  etaSeconds: number;
  unitCode: string;
  speedMph: number;
  distanceMiles: number;
  emergencyLevel: string;
  sirensActive?: boolean;
  patientName?: string;
  destinationAddress?: string;
}

export const GoogleMapNavigator: React.FC<GoogleMapNavigatorProps> = ({
  ambulanceCoords = { lat: 37.7785, lng: -122.4182, heading: 42, address: 'Sector 4 EMS Station' },
  patientCoords = { lat: 37.7879, lng: -122.4075, heading: 0, address: '842 Metropolitan Way' },
  routeSteps = [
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
  etaSeconds,
  unitCode,
  speedMph,
  distanceMiles,
  emergencyLevel,
  sirensActive = true,
  patientName = 'Alex Henderson',
  destinationAddress = '842 Metropolitan Way, North Sector',
}) => {
  const rawApiKey = (import.meta as unknown as { env: Record<string, string | undefined> }).env?.VITE_GOOGLE_MAPS_API_KEY || '';
  const isKeyValid = isValidGoogleMapsKey(rawApiKey);
  const [mapError, setMapError] = useState(false);

  const [mapType, setMapType] = useState<'streets' | 'satellite'>('streets');
  const [activeStepIndex, setActiveStepIndex] = useState(1);
  const [liveAmbulancePos, setLiveAmbulancePos] = useState(ambulanceCoords);
  const [currentSpeed, setCurrentSpeed] = useState(speedMph);
  const [progressPercent, setProgressPercent] = useState(35);
  const [sirenSound, setSirenSound] = useState(sirensActive);
  const [centerTarget, setCenterTarget] = useState<'ambulance' | 'patient'>('patient');
  const [justUpdatedLocation, setJustUpdatedLocation] = useState(false);

  // When patientCoords changes, show immediate sync feedback and center on patient
  useEffect(() => {
    setJustUpdatedLocation(true);
    setCenterTarget('patient');
    const timer = setTimeout(() => setJustUpdatedLocation(false), 3000);
    return () => clearTimeout(timer);
  }, [patientCoords.lat, patientCoords.lng, destinationAddress]);

  // Intercept any Google Maps authentication failures (e.g. InvalidKeyMapError) gracefully
  useEffect(() => {
    const origHandler = (window as unknown as { gm_authFailure?: () => void }).gm_authFailure;
    (window as unknown as { gm_authFailure?: () => void }).gm_authFailure = () => {
      console.warn('Google Maps authentication failure (InvalidKeyMapError or quota). Switching to tactical vector navigator.');
      setMapError(true);
      if (origHandler) origHandler();
    };
    return () => {
      (window as unknown as { gm_authFailure?: () => void }).gm_authFailure = origHandler;
    };
  }, []);

  // Interpolate ambulance moving closer to patient realistically
  useEffect(() => {
    const interval = setInterval(() => {
      setProgressPercent((prev) => {
        const next = prev >= 95 ? 30 : prev + 1.2;
        // Interpolate lat / lng
        const latDelta = patientCoords.lat - ambulanceCoords.lat;
        const lngDelta = patientCoords.lng - ambulanceCoords.lng;
        const currentLat = ambulanceCoords.lat + (latDelta * (next / 100));
        const currentLng = ambulanceCoords.lng + (lngDelta * (next / 100));
        
        setLiveAmbulancePos({
          lat: currentLat,
          lng: currentLng,
          heading: 42,
          address: 'Franklin Emergency Corridor in transit',
        });

        // Step index progression
        if (next < 40) setActiveStepIndex(0);
        else if (next < 80) setActiveStepIndex(1);
        else setActiveStepIndex(2);

        // Fluctuate speed realistically
        setCurrentSpeed(Math.floor(45 + Math.random() * 8));

        return next;
      });
    }, 1800);

    return () => clearInterval(interval);
  }, [ambulanceCoords, patientCoords]);

  // Google Maps external navigation URL
  const googleMapsNavUrl = `https://www.google.com/maps/dir/?api=1&origin=${liveAmbulancePos.lat},${liveAmbulancePos.lng}&destination=${patientCoords.lat},${patientCoords.lng}&travelmode=driving`;

  const formatMins = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s.toString().padStart(2, '0')}s`;
  };

  return (
    <div className="w-full bg-white rounded-3xl overflow-hidden shadow-xl border border-[#e5e2e1] relative">
      {/* Top Turn-by-Turn Navigation HUD (Google Maps Style) */}
      <div className="bg-[#1b1c1c] text-white p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#af101a] text-white flex items-center justify-center shadow-lg shadow-red-950/40 shrink-0">
            <Navigation className="w-6 h-6 rotate-45 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase tracking-wider border border-emerald-500/30">
                LIVE GPS CORRIDOR
              </span>
              <span className="text-[11px] font-bold text-white/70">
                {routeSteps[activeStepIndex]?.distanceText} away
              </span>
            </div>
            <p className="text-sm sm:text-base font-extrabold text-white mt-0.5 tracking-tight line-clamp-1">
              {routeSteps[activeStepIndex]?.instruction}
            </p>
          </div>
        </div>

        {/* Dynamic Telemetry readout */}
        <div className="flex items-center gap-4 bg-white/10 px-4 py-2 rounded-xl self-stretch sm:self-auto justify-between sm:justify-end">
          <div className="text-right">
            <span className="text-[10px] uppercase font-black text-white/60 tracking-wider block">
              Speed
            </span>
            <span className="text-base font-black font-mono text-emerald-400">
              {currentSpeed} MPH
            </span>
          </div>
          <div className="w-px h-6 bg-white/20" />
          <div className="text-right">
            <span className="text-[10px] uppercase font-black text-white/60 tracking-wider block">
              Remaining
            </span>
            <span className="text-base font-black font-mono text-white">
              {((1 - progressPercent / 100) * distanceMiles).toFixed(1)} MI
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Map Canvas Container */}
      <div className="relative w-full h-[360px] sm:h-[420px] bg-[#0e1726] overflow-hidden">
        {isKeyValid && !mapError ? (
          /* Google Maps Platform official rendering */
          <MapErrorBoundary
            onError={() => setMapError(true)}
            fallback={
              <div className="w-full h-full relative bg-[#131722] select-none overflow-hidden flex items-center justify-center text-white/70 text-xs">
                Switching to GPS Radar Navigation...
              </div>
            }
          >
            <APIProvider
              apiKey={rawApiKey}
              onError={() => setMapError(true)}
            >
              <Map
                mapId="DEMO_MAP_ID"
                internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
                style={{ width: '100%', height: '100%' }}
                defaultCenter={liveAmbulancePos}
                center={centerTarget === 'ambulance' ? liveAmbulancePos : patientCoords}
                defaultZoom={14}
                gestureHandling="greedy"
                disableDefaultUI={false}
                mapTypeId={mapType === 'satellite' ? 'hybrid' : 'roadmap'}
              >
                {/* Ambulance Advanced Marker */}
                <AdvancedMarker position={liveAmbulancePos} title={`Ambulance ${unitCode}`}>
                  <div className="flex flex-col items-center">
                    <div className="bg-[#af101a] text-white text-[10px] font-black px-2 py-0.5 rounded shadow-lg mb-1 whitespace-nowrap animate-pulse">
                      🚑 {unitCode} ({currentSpeed} MPH)
                    </div>
                    <div className="w-11 h-11 rounded-full bg-[#af101a] text-white flex items-center justify-center shadow-2xl border-2 border-white ring-4 ring-red-500/30">
                      <Ambulance className="w-6 h-6" />
                    </div>
                  </div>
                </AdvancedMarker>

                {/* Patient Location Marker */}
                <AdvancedMarker position={patientCoords} title={`Patient: ${patientName}`}>
                  <Pin background="#0058a2" glyphColor="#ffffff" borderColor="#ffffff" />
                </AdvancedMarker>
              </Map>
            </APIProvider>
          </MapErrorBoundary>
        ) : (
          /* High-Fidelity Tactical Vector Map with Real Geographic Coordinates */
          <div className="w-full h-full relative bg-[#131722] select-none overflow-hidden">
            {/* Dark & Street Grid Simulation */}
            <div
              className={`absolute inset-0 transition-opacity duration-500 ${
                mapType === 'satellite'
                  ? 'bg-[radial-gradient(#1f293d_1px,transparent_1px)] [background-size:24px_24px] opacity-40'
                  : 'bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:32px_32px] opacity-60'
              }`}
            />

            {/* Tactical Road Network SVG */}
            <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="corridorGlow" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#af101a" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#ff5252" stopOpacity="1" />
                </linearGradient>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Secondary Street Arteries */}
              <path
                d="M 40 380 Q 200 340 380 300 T 700 240"
                stroke="#2d3748"
                strokeWidth="10"
                fill="none"
              />
              <path
                d="M 120 40 L 180 390 M 340 50 L 370 380 M 550 40 L 590 390"
                stroke="#1f2937"
                strokeWidth="7"
                fill="none"
              />
              <path
                d="M 10 180 L 800 150 M 10 260 L 800 240"
                stroke="#1f2937"
                strokeWidth="7"
                fill="none"
              />

              {/* Emergency Priority Highway / Franklin Expressway */}
              <path
                d="M 80 320 Q 240 280 420 200 T 680 90"
                stroke="#374151"
                strokeWidth="16"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 80 320 Q 240 280 420 200 T 680 90"
                stroke="#4b5563"
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
              />

              {/* Active Emergency Corridor Trajectory */}
              <path
                d="M 80 320 Q 240 280 420 200 T 680 90"
                stroke="url(#corridorGlow)"
                strokeWidth="6"
                strokeDasharray="8 6"
                filter="url(#glow)"
                fill="none"
                className="animate-pulse"
              />
            </svg>

            {/* Animated Dynamic Ambulance Marker */}
            <div
              className="absolute transition-all duration-1000 ease-out z-20 flex flex-col items-center pointer-events-none"
              style={{
                left: `${15 + (progressPercent / 100) * 65}%`,
                top: `${75 - (progressPercent / 100) * 55}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <div className="bg-[#af101a] text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow-2xl mb-1.5 flex items-center gap-1.5 whitespace-nowrap border border-red-300/40">
                <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                <span>{unitCode}</span>
                <span className="opacity-75 font-mono">{currentSpeed} MPH</span>
              </div>

              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-[#af101a] text-white flex items-center justify-center shadow-2xl border-2 border-white ring-4 ring-red-500/40 animate-pulse">
                  <Ambulance className="w-6 h-6" />
                </div>
                {sirenSound && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-400 animate-ping" />
                )}
              </div>
            </div>

            {/* Destination / Patient Marker */}
            <div
              className="absolute z-10 flex flex-col items-center pointer-events-none transition-all duration-700"
              style={{
                left: '80%',
                top: '20%',
                transform: 'translate(-50%, -50%)',
              }}
            >
              <div className="bg-[#0058a2] text-white text-[10px] font-black px-3 py-1 rounded-full shadow-xl mb-1.5 whitespace-nowrap border border-white/30 flex items-center gap-1.5">
                <MapPin className="w-3 h-3 text-cyan-300" />
                <span>Patient: {patientName}</span>
                <span className="bg-white/20 px-1.5 py-0.2 rounded text-[9px] font-mono">
                  {patientCoords.lat.toFixed(4)}, {patientCoords.lng.toFixed(4)}
                </span>
              </div>
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-[#0058a2] text-white flex items-center justify-center shadow-xl border-2 border-white ring-4 ring-blue-500/30">
                  <MapPin className="w-5 h-5" />
                </div>
                {/* Pulsing radar target beacon for accurate GPS */}
                <div className="absolute -inset-2 rounded-full border-2 border-cyan-400 animate-ping opacity-60 pointer-events-none" />
              </div>
            </div>

            {/* GPS Telemetry Overlay Chip */}
            <div className="absolute bottom-4 left-4 z-30 bg-[#1b1c1c]/90 backdrop-blur-md text-white p-3 rounded-2xl border border-white/10 text-xs shadow-2xl flex flex-col gap-1 max-w-[310px]">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1 text-[10px] font-black text-emerald-400 uppercase tracking-wider">
                  <Radio className="w-3 h-3 animate-pulse" /> Live Telemetry
                </span>
                <span className="text-[10px] font-mono text-cyan-300 font-bold bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/30">
                  GPS ±{patientCoords.accuracyMeters || '1.8'}m Active
                </span>
              </div>
              <p className="text-[11px] font-mono text-white/90">
                Ambulance: {liveAmbulancePos.lat.toFixed(5)}, {liveAmbulancePos.lng.toFixed(5)}
              </p>
              <p className="text-[11px] font-mono text-cyan-300">
                Target GPS: {patientCoords.lat.toFixed(5)}, {patientCoords.lng.toFixed(5)}
              </p>
              <p className="text-[10px] text-white/70 line-clamp-1">
                Destination: {destinationAddress}
              </p>
            </div>
          </div>
        )}

        {/* Floating Controls Toolbar */}
        <div className="absolute top-4 right-4 z-30 flex flex-col gap-2">
          {/* External Google Maps App Link */}
          <a
            href={googleMapsNavUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white hover:bg-[#f6f3f2] text-[#1b1c1c] p-2.5 rounded-xl shadow-lg border border-[#e5e2e1] transition-all flex items-center gap-1.5 text-xs font-black uppercase tracking-wider cursor-pointer group"
            title="Open turn-by-turn navigation in Google Maps"
          >
            <ExternalLink className="w-4 h-4 text-[#af101a] group-hover:scale-110 transition-transform" />
            <span className="hidden sm:inline">Open in Google Maps</span>
          </a>

          {/* Toggle Map View Style */}
          <button
            type="button"
            onClick={() => setMapType(mapType === 'streets' ? 'satellite' : 'streets')}
            className="bg-[#1b1c1c]/80 hover:bg-[#1b1c1c] backdrop-blur-md text-white p-2.5 rounded-xl shadow-lg border border-white/10 transition-all flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer"
            title="Toggle Satellite / Streets"
          >
            <Layers className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline capitalize">{mapType}</span>
          </button>

          {/* Target Focus Pin Toggle */}
          <button
            type="button"
            onClick={() => setCenterTarget(centerTarget === 'patient' ? 'ambulance' : 'patient')}
            className={`p-2.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer ${
              centerTarget === 'patient'
                ? 'bg-[#0058a2] text-white border border-blue-400/40'
                : 'bg-[#1b1c1c]/80 backdrop-blur-md text-white/70 border border-white/10'
            }`}
            title="Toggle Map Center Focus"
          >
            <MapPin className="w-4 h-4 text-cyan-300" />
            <span className="hidden sm:inline">
              {centerTarget === 'patient' ? 'Patient Pinpoint' : 'Ambulance Unit'}
            </span>
          </button>

          {/* Siren Status Toggle */}
          <button
            type="button"
            onClick={() => setSirenSound(!sirenSound)}
            className={`p-2.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5 text-xs font-black cursor-pointer ${
              sirenSound
                ? 'bg-[#af101a] text-white animate-pulse'
                : 'bg-[#1b1c1c]/80 backdrop-blur-md text-white/70 border border-white/10'
            }`}
            title="Siren clearance status"
          >
            {sirenSound ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline">{sirenSound ? 'Siren ON' : 'Siren Silent'}</span>
          </button>
        </div>

        {/* Live Location Updated Fast Notification Banner */}
        {justUpdatedLocation && (
          <div className="absolute top-4 left-4 z-40 bg-emerald-600 text-white px-4 py-2 rounded-2xl shadow-2xl text-xs font-black flex items-center gap-2 border border-emerald-400/40 animate-in fade-in slide-in-from-top-2">
            <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
            <span>Map Focused to Accurate GPS: {patientCoords.lat.toFixed(5)}, {patientCoords.lng.toFixed(5)}</span>
          </div>
        )}
      </div>

      {/* Bottom Route Status & External Launch Bar */}
      <div className="p-4 sm:p-5 bg-[#f6f3f2] border-t border-[#e5e2e1] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-black text-[#1b1c1c] uppercase tracking-wider block">
              Emergency Preemption Signals Granted
            </span>
            <span className="text-[11px] text-[#5f5e5e] font-medium block">
              Municipal traffic lights held green on Franklin Expressway corridor
            </span>
          </div>
        </div>

        <a
          href={googleMapsNavUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-[#af101a] hover:bg-[#d32f2f] text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          <span>Live Google Navigation</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
