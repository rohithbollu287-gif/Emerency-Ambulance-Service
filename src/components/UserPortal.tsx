import React, { useState } from 'react';
import {
  ShieldAlert,
  Ambulance,
  Phone,
  Radio,
  Clock,
  MapPin,
  Zap,
  CheckCircle2,
  Navigation,
  LogOut,
  AlertTriangle,
  HeartPulse,
  Activity,
  FileText,
  UserCheck,
  ChevronRight,
  ExternalLink,
  Shield,
  Locate,
  Droplet,
  Calendar,
} from 'lucide-react';
import { AuthUser, ActiveDispatchState, EmergencyRequest, ScreenType, NavigationCoordinate } from '../types';
import { AccurateLocationCard } from './AccurateLocationCard';
import { GoogleMapNavigator } from './GoogleMapNavigator';

interface UserPortalProps {
  currentUser: AuthUser;
  activeDispatch: ActiveDispatchState;
  userRequests: EmergencyRequest[];
  onNavigate: (screen: ScreenType) => void;
  onLogout: () => void;
  onOpenFastBooking: () => void;
  onUpdateUserCoords: (coords: NavigationCoordinate) => void;
}

export const UserPortal: React.FC<UserPortalProps> = ({
  currentUser,
  activeDispatch,
  userRequests,
  onNavigate,
  onLogout,
  onOpenFastBooking,
  onUpdateUserCoords,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'location' | 'tracking'>('overview');
  const [callInitiated, setCallInitiated] = useState(false);

  const formatEta = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs.toString().padStart(2, '0')}s`;
  };

  const handleCallAmbulance = () => {
    setCallInitiated(true);
    setTimeout(() => setCallInitiated(false), 4000);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 pb-36 md:pb-24">
      {/* User Welcome & Emergency Status Hero Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-[#e5e2e1] mb-8 overflow-hidden relative">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5" />
                Citizen Patient Portal
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live GPS Active
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-[#1b1c1c] uppercase">
              Welcome, {currentUser.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#5f5e5e] font-medium max-w-2xl">
              Connected phone: <span className="font-bold text-[#1b1c1c]">{currentUser.emailOrPhone}</span>.
              Your high-accuracy location is continuously calibrated for immediate response.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenFastBooking}
              className="bg-[#af101a] hover:bg-[#d32f2f] text-white px-6 py-4 rounded-2xl font-black uppercase tracking-wider text-xs sm:text-sm shadow-xl shadow-red-900/25 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Zap className="w-4 h-4 fill-current animate-pulse text-white" />
              <span>1-Tap Fast Booking (SOS)</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('request')}
              className="bg-[#f6f3f2] hover:bg-[#e5e2e1] text-[#1b1c1c] px-5 py-4 rounded-2xl font-black uppercase tracking-wider text-xs active:scale-95 transition-all flex items-center gap-2 cursor-pointer border border-[#e5e2e1]"
            >
              <FileText className="w-4 h-4 text-[#af101a]" />
              <span>Detailed Request</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="p-3.5 rounded-2xl bg-white hover:bg-[#f6f3f2] text-[#5f5e5e] hover:text-[#af101a] border border-[#e5e2e1] transition-all cursor-pointer"
              title="Logout session"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Decorative Background Glow */}
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-red-500/5 blur-3xl pointer-events-none" />

        {/* Patient Clinical Profile Highlights (Blood Group, Age, Diseases) */}
        <div className="mt-6 pt-6 border-t border-[#e5e2e1] grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Age, Gender & Blood Group */}
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#f6f3f2] border border-[#e5e2e1]">
            <div className="w-10 h-10 rounded-xl bg-red-100 text-[#af101a] flex items-center justify-center font-black">
              <Droplet className="w-5 h-5 fill-current" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-[#5f5e5e] block">
                Blood Group • Age • Gender
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-base font-black text-[#af101a]">{currentUser.bloodGroup || 'O+'}</span>
                <span className="text-xs text-[#5f5e5e] font-bold">•</span>
                <span className="text-xs font-black text-[#1b1c1c]">{currentUser.age || 34} yrs</span>
                <span className="text-xs text-[#5f5e5e] font-bold">•</span>
                <span className="text-xs font-black text-[#1b1c1c]">{currentUser.gender || 'Male'}</span>
              </div>
            </div>
          </div>

          {/* Known Diseases / Clinical Conditions */}
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#fff8f7] border border-red-200">
            <div className="w-10 h-10 rounded-xl bg-[#ffdad6] text-[#af101a] flex items-center justify-center font-black">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-red-900 block">
                Diagnosed Diseases
              </span>
              <p className="text-xs font-bold text-red-950 truncate">
                {currentUser.diseases && currentUser.diseases.length > 0
                  ? currentUser.diseases.join(', ')
                  : 'Blood Sugar (Diabetes), Cancer History, Hypertension'}
              </p>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#f6f3f2] border border-[#e5e2e1]">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center font-black">
              <Phone className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#5f5e5e] block">
                Emergency Contact
              </span>
              <p className="text-xs font-bold text-[#1b1c1c] truncate">
                {currentUser.emergencyContact?.name || 'Priya Bollu'} ({currentUser.emergencyContact?.relation || 'Spouse'})
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 mb-6 border-b border-[#e5e2e1] pb-3 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'overview'
              ? 'bg-[#af101a] text-white shadow-md'
              : 'bg-white hover:bg-[#f6f3f2] text-[#5f5e5e]'
          }`}
        >
          Active Incident & Tracking
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('location')}
          className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'location'
              ? 'bg-[#af101a] text-white shadow-md'
              : 'bg-white hover:bg-[#f6f3f2] text-[#5f5e5e]'
          }`}
        >
          My Accurate Location (GPS)
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('tracking')}
          className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'tracking'
              ? 'bg-[#af101a] text-white shadow-md'
              : 'bg-white hover:bg-[#f6f3f2] text-[#5f5e5e]'
          }`}
        >
          Google Map Live View
        </button>
      </div>

      {/* Tab 1: Overview - Active Ambulance Response Card */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Active Unit Telemetry Banner */}
          <div className="bg-[#1b1c1c] text-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-white/10 relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#af101a] text-white flex items-center justify-center shadow-lg shadow-red-950/50 shrink-0">
                  <Ambulance className="w-9 h-9 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black uppercase tracking-wider">
                      {activeDispatch.emergencyLevel}
                    </span>
                    <span className="text-xs font-mono text-white/70">
                      CAD REF: {activeDispatch.dispatchId}
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white mt-1">
                    Responding Unit: {activeDispatch.unitCode}
                  </h2>
                  <p className="text-xs text-white/70 mt-0.5">
                    Lead Paramedic: <span className="text-white font-bold">{activeDispatch.officerName}</span> (
                    {activeDispatch.officerRole})
                  </p>
                </div>
              </div>

              {/* Big ETA Countdown */}
              <div className="bg-white/10 p-5 rounded-2xl backdrop-blur-md flex items-center gap-6 border border-white/10 self-stretch md:self-auto justify-between md:justify-end">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-white/60 block">
                    Estimated Arrival
                  </span>
                  <span className="text-3xl sm:text-4xl font-black font-mono text-emerald-400 leading-tight block">
                    {formatEta(activeDispatch.etaSeconds)}
                  </span>
                </div>
                <div className="w-px h-10 bg-white/20" />
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-white/60 block">
                    Distance
                  </span>
                  <span className="text-xl sm:text-2xl font-black font-mono text-white leading-tight block">
                    {activeDispatch.distanceMiles} MI
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Driver Contact & Preemption status */}
            <div className="mt-6 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
                <Radio className="w-4 h-4 animate-pulse" />
                <span>Emergency corridor preemption granted • Driver telemetry streaming live</span>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleCallAmbulance}
                  className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{callInitiated ? 'Connecting Direct Comms...' : 'Call Ambulance Driver'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('tracking')}
                  className="flex-1 sm:flex-none bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer border border-white/20"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Live Map</span>
                </button>
              </div>
            </div>
          </div>

          {/* User's Accurate GPS Location Card */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-black uppercase tracking-tight text-[#1b1c1c]">
                1. Your Accurate Pickup Coordinates
              </h3>
              <span className="text-xs text-[#5f5e5e] font-semibold">
                Auto-transmitted to responding driver
              </span>
            </div>

            <AccurateLocationCard
              label="Citizen Patient Pickup Coordinates"
              role="user"
              currentCoords={
                activeDispatch.patientCoords || {
                  lat: 37.787912,
                  lng: -122.407504,
                  accuracyMeters: 1.8,
                  address: activeDispatch.location,
                }
              }
              onCoordinatesChange={onUpdateUserCoords}
            />
          </div>

          {/* Interactive Google Map Preview */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-black uppercase tracking-tight text-[#1b1c1c]">
                2. Live Ambulance Driver Navigation & Radar
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('tracking')}
                className="text-xs font-black text-[#af101a] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Open Full-Screen Telemetry</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <GoogleMapNavigator
              ambulanceCoords={activeDispatch.ambulanceCoords}
              patientCoords={activeDispatch.patientCoords}
              routeSteps={activeDispatch.routeSteps}
              etaSeconds={activeDispatch.etaSeconds}
              unitCode={activeDispatch.unitCode}
              speedMph={activeDispatch.speedMph}
              distanceMiles={activeDispatch.distanceMiles}
              emergencyLevel={activeDispatch.emergencyLevel}
              patientName={currentUser.name}
              destinationAddress={activeDispatch.location}
            />
          </div>
        </div>
      )}

      {/* Tab 2: Accurate Location Focus */}
      {activeTab === 'location' && (
        <div className="space-y-6">
          <AccurateLocationCard
            label="High-Accuracy GPS Radar"
            role="user"
            currentCoords={
              activeDispatch.patientCoords || {
                lat: 37.787912,
                lng: -122.407504,
                accuracyMeters: 1.8,
                address: activeDispatch.location,
              }
            }
            onCoordinatesChange={onUpdateUserCoords}
          />

          <div className="bg-white rounded-3xl p-6 shadow-xl border border-[#e5e2e1] space-y-4">
            <h3 className="text-base font-black uppercase tracking-wider text-[#1b1c1c]">
              How Vanguard Ensures Sub-Meter Location Accuracy
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-[#f6f3f2] border border-[#e5e2e1]">
                <Locate className="w-6 h-6 text-[#af101a] mb-2" />
                <h4 className="font-extrabold text-sm text-[#1b1c1c]">Multi-Constellation GNSS</h4>
                <p className="text-xs text-[#5f5e5e] mt-1 font-medium">
                  Combines GPS, GLONASS, Galileo, and BeiDou signals to calculate high-confidence position fixes.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#f6f3f2] border border-[#e5e2e1]">
                <Shield className="w-6 h-6 text-emerald-600 mb-2" />
                <h4 className="font-extrabold text-sm text-[#1b1c1c]">Direct Driver Telematics</h4>
                <p className="text-xs text-[#5f5e5e] mt-1 font-medium">
                  The moment your location is locked, the coordinates and building entrance notes flash onto the driver&apos;s CAD dashboard.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#f6f3f2] border border-[#e5e2e1]">
                <Radio className="w-6 h-6 text-[#0058a2] mb-2" />
                <h4 className="font-extrabold text-sm text-[#1b1c1c]">Continuous RTK Recalibration</h4>
                <p className="text-xs text-[#5f5e5e] mt-1 font-medium">
                  If you move or are in a vehicle, the real-time position watcher updates the driver&apos;s turn-by-turn route automatically.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Google Map Live View */}
      {activeTab === 'tracking' && (
        <div className="space-y-6">
          <GoogleMapNavigator
            ambulanceCoords={activeDispatch.ambulanceCoords}
            patientCoords={activeDispatch.patientCoords}
            routeSteps={activeDispatch.routeSteps}
            etaSeconds={activeDispatch.etaSeconds}
            unitCode={activeDispatch.unitCode}
            speedMph={activeDispatch.speedMph}
            distanceMiles={activeDispatch.distanceMiles}
            emergencyLevel={activeDispatch.emergencyLevel}
            patientName={currentUser.name}
            destinationAddress={activeDispatch.location}
          />
        </div>
      )}
    </main>
  );
};
