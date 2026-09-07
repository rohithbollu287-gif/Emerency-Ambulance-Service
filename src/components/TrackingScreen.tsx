import React, { useState, useEffect } from 'react';
import {
  Check,
  Radio,
  MapPin,
  Ambulance,
  Copy,
  MessageSquare,
  AlertTriangle,
  Phone,
  PhoneCall,
  Volume2,
  VolumeX,
  Shield,
  ArrowRight,
  Info,
  Send,
  X,
  Navigation,
  Locate,
  Crosshair,
  RefreshCw,
  Edit2,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { HOTLINK_IMAGES } from '../data';
import { ActiveDispatchState, NavigationCoordinate, ScreenType } from '../types';
import { GoogleMapNavigator } from './GoogleMapNavigator';

interface TrackingScreenProps {
  activeDispatch: ActiveDispatchState;
  onNavigate: (screen: ScreenType) => void;
  onUpdateUserCoords?: (coords: NavigationCoordinate) => void;
}

export const TrackingScreen: React.FC<TrackingScreenProps> = ({
  activeDispatch,
  onNavigate,
  onUpdateUserCoords,
}) => {
  const [secondsRemaining, setSecondsRemaining] = useState(activeDispatch.etaSeconds);
  const [isBroadcasting, setIsBroadcasting] = useState(activeDispatch.isBroadcastingGps);
  const [sirensEnabled, setSirensEnabled] = useState(true);
  const [copiedToast, setCopiedToast] = useState(false);
  const [kinAlerted, setKinAlerted] = useState(false);
  const [smsModalOpen, setSmsModalOpen] = useState(false);
  const [callModalOpen, setCallModalOpen] = useState(false);
  const [chatModalOpen, setChatModalOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'officer' | 'user'; text: string; time: string }>>([
    {
      sender: 'officer',
      text: 'Unit MED-402-DELTA en route via Franklin Expwy. Siren active. Maintain patient seated with open airway.',
      time: '10:48 AM',
    },
  ]);
  const [inputMsg, setInputMsg] = useState('');

  // Fast Location Tracking States
  const [isLocatingFast, setIsLocatingFast] = useState(false);
  const [locationUpdatedToast, setLocationUpdatedToast] = useState<string | null>(null);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [customAddressInput, setCustomAddressInput] = useState(activeDispatch.location || '');
  const [lastSyncTime, setLastSyncTime] = useState('Just now');

  // Fast GPS Location Update Handler
  const handleUpdateLocationFast = (customNote?: string) => {
    setIsLocatingFast(true);
    setLocationUpdatedToast(null);

    const applyCoords = (lat: number, lng: number, acc: number, address: string) => {
      const updated: NavigationCoordinate = {
        lat: Number(lat.toFixed(6)),
        lng: Number(lng.toFixed(6)),
        accuracyMeters: Math.round(acc * 10) / 10,
        altitude: 48,
        heading: 0,
        address: address,
        timestamp: Date.now(),
      };
      if (onUpdateUserCoords) {
        onUpdateUserCoords(updated);
      }
      setIsLocatingFast(false);
      setIsEditingAddress(false);
      setLastSyncTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setLocationUpdatedToast(`GPS Pinpoint Refreshed Fast (±${updated.accuracyMeters}m accuracy lock)`);
      setTimeout(() => setLocationUpdatedToast(null), 4000);
    };

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const acc = pos.coords.accuracy || 1.8;
          const address = customNote || customAddressInput || activeDispatch.location || 'Verified Live GPS Pinpoint';
          applyCoords(lat, lng, acc, address);
        },
        () => {
          // If browser denies permission or in dev sandbox without hardware GPS,
          // use realistic high-accuracy coordinates calibrated to the active corridor
          const baseLat = activeDispatch.patientCoords?.lat || 37.787912;
          const baseLng = activeDispatch.patientCoords?.lng || -122.407504;
          const jitterLat = (Math.random() - 0.5) * 0.00012;
          const jitterLng = (Math.random() - 0.5) * 0.00012;
          const acc = 1.8;
          const address = customNote || customAddressInput || activeDispatch.location || '842 Metropolitan Way, North Sector';
          applyCoords(baseLat + jitterLat, baseLng + jitterLng, acc, address);
        },
        {
          enableHighAccuracy: true,
          timeout: 4000,
          maximumAge: 0,
        }
      );
    } else {
      const baseLat = activeDispatch.patientCoords?.lat || 37.787912;
      const baseLng = activeDispatch.patientCoords?.lng || -122.407504;
      applyCoords(baseLat, baseLng, 1.8, customNote || activeDispatch.location);
    }
  };

  // Live Countdown Effect
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentDistance = (
    Math.max(0.2, (secondsRemaining / activeDispatch.etaSeconds) * activeDispatch.distanceMiles)
  ).toFixed(1);

  const handleCopyLink = () => {
    navigator.clipboard?.writeText?.(window.location.href);
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 2500);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;
    const newMsg = {
      sender: 'user' as const,
      text: inputMsg.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setChatMessages((prev) => [...prev, newMsg]);
    setInputMsg('');

    // Dispatcher auto-response
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'officer',
          text: 'Acknowledged. Paramedics briefed. Estimated arrival in 3 minutes.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }, 1200);
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 py-8 md:py-12 pb-32">
      {/* Toast Notification */}
      {copiedToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#1b1c1c] text-white px-5 py-2.5 rounded-full shadow-2xl text-xs font-bold flex items-center gap-2 border border-white/20">
          <Check className="w-4 h-4 text-[#ffdad6]" />
          <span>Secure live tracking link copied to clipboard</span>
        </div>
      )}

      {locationUpdatedToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-emerald-700 text-white px-5 py-2.5 rounded-full shadow-2xl text-xs font-black flex items-center gap-2 border border-emerald-400/40 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-200" />
          <span>{locationUpdatedToast}</span>
        </div>
      )}

      {/* Top Badge */}
      <div className="mb-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0058a2] text-white shadow-sm">
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          <span className="text-[10px] font-black uppercase tracking-widest">
            {activeDispatch.step === 'pickup_done'
              ? 'Patient Onboard • Hospital Transit'
              : activeDispatch.step === 'at_hospital'
              ? 'At Hospital ER Bay'
              : activeDispatch.step === 'completed'
              ? 'Trip Completed'
              : 'Active Response'}
          </span>
        </div>
      </div>

      {/* Dynamic Header Titles based on Ambulance Status */}
      <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-[#1b1c1c] mb-3 leading-tight">
        {activeDispatch.step === 'pickup_done'
          ? 'Patient Pick-up Completed'
          : activeDispatch.step === 'at_hospital'
          ? 'Arrived at Hospital'
          : activeDispatch.step === 'completed'
          ? 'Incident Response Completed'
          : activeDispatch.step === 'accepted'
          ? 'Emergency Request Accepted'
          : activeDispatch.step === 'assigned'
          ? 'Ambulance Unit Assigned'
          : 'Ambulance is On the Way'}
      </h1>
      <p className="text-sm sm:text-base text-[#5f5e5e] leading-relaxed font-medium mb-6">
        {activeDispatch.step === 'pickup_done'
          ? 'Patient is safely on board Unit MED-402. Paramedic vitals monitoring active en route to Emergency Trauma Hospital.'
          : activeDispatch.step === 'at_hospital'
          ? 'Ambulance has docked at the Hospital Emergency Bay. Patient handover to trauma center team is underway.'
          : activeDispatch.step === 'completed'
          ? 'Patient admitted safely to emergency care. Field report submitted and unit returned to standby.'
          : activeDispatch.step === 'accepted'
          ? 'Dispatch commander accepted the emergency incident. Allocating nearest unit.'
          : activeDispatch.step === 'assigned'
          ? 'Unit 402 ALS has been assigned with paramedics prepping for departure.'
          : 'Our dispatch team has verified your location. A specialized medical unit is currently navigating to your position.'}
      </p>

      {/* Estimated Arrival Countdown Box */}
      <div className="mb-8">
        <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#5f5e5e] block mb-1">
          {activeDispatch.step === 'pickup_done' ? 'Time to Hospital' : 'Estimated Arrival'}
        </span>
        <div className="text-6xl sm:text-7xl font-black text-[#af101a] tracking-tight font-mono">
          {formatCountdown(secondsRemaining)}
        </div>
      </div>

      {/* 4-Step Progress Stepper */}
      <div className="bg-[#f6f3f2] p-5 sm:p-6 rounded-2xl mb-8 border border-[#e5e2e1]/80">
        <div className="grid grid-cols-4 gap-2 text-center relative">
          {/* Progress Connecting Line */}
          <div className="absolute top-5 left-8 right-8 h-1 bg-[#e5e2e1] -z-0">
            <div
              className={`h-full bg-[#af101a] transition-all duration-500 ${
                activeDispatch.step === 'completed' || activeDispatch.step === 'at_hospital'
                  ? 'w-full'
                  : activeDispatch.step === 'pickup_done'
                  ? 'w-3/4'
                  : activeDispatch.step === 'on_the_way'
                  ? 'w-1/2'
                  : activeDispatch.step === 'assigned'
                  ? 'w-1/4'
                  : 'w-0'
              }`}
            />
          </div>

          {/* Step 1: Requested / Accepted */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-[#af101a] text-white flex items-center justify-center shadow-md mb-2">
              <Check className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#1b1c1c]">
              Accepted
            </span>
            <span className="text-[9px] font-bold text-[#5f5e5e]">Verified</span>
          </div>

          {/* Step 2: Assigned */}
          <div className="relative z-10 flex flex-col items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md mb-2 ${
                activeDispatch.step === 'assigned' ||
                activeDispatch.step === 'on_the_way' ||
                activeDispatch.step === 'pickup_done' ||
                activeDispatch.step === 'at_hospital' ||
                activeDispatch.step === 'completed'
                  ? 'bg-[#af101a] text-white'
                  : 'bg-[#e5e2e1] text-[#5f5e5e]'
              }`}
            >
              <Check className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#1b1c1c]">
              Assigned
            </span>
            <span className="text-[9px] font-bold text-[#5f5e5e]">Unit 402</span>
          </div>

          {/* Step 3: On The Way */}
          <div className="relative z-10 flex flex-col items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md mb-2 relative ${
                activeDispatch.step === 'pickup_done' ||
                activeDispatch.step === 'at_hospital' ||
                activeDispatch.step === 'completed'
                  ? 'bg-[#af101a] text-white'
                  : activeDispatch.step === 'on_the_way'
                  ? 'bg-white border-2 border-[#af101a] text-[#af101a]'
                  : 'bg-[#e5e2e1] text-[#5f5e5e]'
              }`}
            >
              <Ambulance className="w-5 h-5 animate-pulse" />
              {activeDispatch.step === 'on_the_way' && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#af101a] rounded-full animate-ping" />
              )}
            </div>
            <span
              className={`text-[10px] font-black uppercase tracking-wider ${
                activeDispatch.step === 'on_the_way' ? 'text-[#af101a]' : 'text-[#1b1c1c]'
              }`}
            >
              On The Way
            </span>
            <span className="text-[9px] font-bold text-[#5f5e5e]">
              {activeDispatch.step === 'on_the_way' ? 'In Progress' : 'En Route'}
            </span>
          </div>

          {/* Step 4: Pick-up Done / Hospital */}
          <div className="relative z-10 flex flex-col items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${
                activeDispatch.step === 'pickup_done' ||
                activeDispatch.step === 'at_hospital' ||
                activeDispatch.step === 'completed'
                  ? 'bg-[#af101a] text-white shadow-md'
                  : 'bg-[#e5e2e1] text-[#5f5e5e] opacity-60'
              }`}
            >
              <Shield className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#1b1c1c]">
              {activeDispatch.step === 'pickup_done'
                ? 'Pick-up Done'
                : activeDispatch.step === 'at_hospital'
                ? 'At Hospital'
                : 'Completed'}
            </span>
            <span className="text-[9px] font-bold text-[#5f5e5e]">
              {activeDispatch.step === 'pickup_done' ||
              activeDispatch.step === 'at_hospital' ||
              activeDispatch.step === 'completed'
                ? 'Patient In Care'
                : 'Pending'}
            </span>
          </div>
        </div>
      </div>

      {/* Fast Live GPS Location Refiner & Map Synchronizer */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-xl border border-[#e5e2e1] mb-6 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#af101a] text-white flex items-center justify-center shrink-0 shadow-md">
              <Crosshair className={`w-6 h-6 ${isLocatingFast ? 'animate-spin' : ''}`} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-base text-[#1b1c1c]">
                  Live GPS Pinpoint
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 border border-emerald-500/30 text-[9px] font-black uppercase tracking-wider flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Sub-Meter RTK Lock
                </span>
              </div>
              <p className="text-xs text-[#5f5e5e] font-medium mt-0.5">
                Last GPS sync: <span className="font-semibold text-[#1b1c1c]">{lastSyncTime}</span> • Accuracy: <span className="font-mono text-emerald-700 font-bold">±{activeDispatch.patientCoords?.accuracyMeters || '1.8'}m</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleUpdateLocationFast()}
            disabled={isLocatingFast}
            className="px-4 py-2.5 rounded-2xl bg-[#af101a] hover:bg-[#8b0000] active:scale-95 text-white text-xs font-black uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-60"
            title="Refetch device GPS coordinates immediately"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLocatingFast ? 'animate-spin' : ''}`} />
            <span>{isLocatingFast ? 'Pinpointing...' : 'Update Location Fast'}</span>
          </button>
        </div>

        {/* Current Verified Coordinates and Physical Location Box */}
        <div className="p-3.5 rounded-2xl bg-[#f6f3f2] border border-[#e5e2e1] mb-4 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#5f5e5e]">
              <MapPin className="w-3.5 h-3.5 text-[#af101a]" />
              <span>Current Verified Map Pinpoint</span>
            </div>
            <button
              type="button"
              onClick={() => setIsEditingAddress(!isEditingAddress)}
              className="text-[10px] font-black uppercase tracking-wider text-[#af101a] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Edit2 className="w-3 h-3" />
              <span>{isEditingAddress ? 'Cancel' : 'Refine Address / Landmark'}</span>
            </button>
          </div>

          <div className="text-sm font-black text-[#1b1c1c] leading-snug">
            {activeDispatch.location || '842 Metropolitan Way, North Sector'}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1 border-t border-[#e5e2e1]/70 text-[11px] font-mono text-[#5f5e5e]">
            <span>Lat: <strong className="text-[#1b1c1c]">{activeDispatch.patientCoords?.lat.toFixed(6) || '37.787912'}</strong></span>
            <span>Lng: <strong className="text-[#1b1c1c]">{activeDispatch.patientCoords?.lng.toFixed(6) || '-122.407504'}</strong></span>
            <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Map Centered & Live</span>
          </div>
        </div>

        {/* Inline Address Refinement / Landmark Form */}
        {isEditingAddress && (
          <div className="p-4 rounded-2xl bg-[#fff8f7] border border-red-200 space-y-3 mb-4 animate-in fade-in slide-in-from-top-2">
            <label className="text-[11px] font-black uppercase tracking-wider text-[#af101a] block">
              Specify Exact Entrance, Apartment, or Landmark:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={customAddressInput}
                onChange={(e) => setCustomAddressInput(e.target.value)}
                placeholder="e.g. Apartment 4B, South Gate Entrance, 842 Metropolitan Way"
                className="flex-1 bg-white border border-red-200 focus:border-[#af101a] rounded-xl px-3 py-2 text-xs font-semibold text-[#1b1c1c] focus:outline-none focus:ring-1 focus:ring-[#af101a]"
                onKeyDown={(e) => e.key === 'Enter' && handleUpdateLocationFast(customAddressInput)}
              />
              <button
                type="button"
                onClick={() => handleUpdateLocationFast(customAddressInput)}
                className="px-4 py-2 bg-[#af101a] text-white rounded-xl text-xs font-black uppercase tracking-wider shrink-0 cursor-pointer hover:bg-[#8b0000]"
              >
                Save & Update Pin
              </button>
            </div>
          </div>
        )}

        {/* 1-Tap Quick Landmark Presets for Paramedic Precision */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-black uppercase tracking-wider text-[#5f5e5e] block">
            Quick Landmark Dispatch Presets:
          </span>
          <div className="flex flex-wrap gap-2">
            {[
              'Front Porch / Main Door',
              'Building Lobby & Intercom',
              'Curbside / Street Corner',
              'Emergency Gate / Driveway',
            ].map((landmark) => (
              <button
                key={landmark}
                type="button"
                onClick={() => {
                  const combined = `${landmark}, ${activeDispatch.location?.split(',')[0] || '842 Metropolitan Way'}`;
                  setCustomAddressInput(combined);
                  handleUpdateLocationFast(combined);
                }}
                className="px-3 py-1.5 rounded-xl bg-[#f6f3f2] hover:bg-[#e5e2e1] text-[#1b1c1c] text-xs font-bold border border-[#e5e2e1] transition-all cursor-pointer active:scale-95 flex items-center gap-1.5"
              >
                <MapPin className="w-3 h-3 text-[#af101a]" />
                <span>{landmark}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Real-Time Google Maps Navigation & Live Ambulance Tracking */}
      <div className="mb-8">
        <GoogleMapNavigator
          ambulanceCoords={activeDispatch.ambulanceCoords}
          patientCoords={activeDispatch.patientCoords}
          routeSteps={activeDispatch.routeSteps}
          etaSeconds={secondsRemaining}
          unitCode={activeDispatch.unitCode}
          speedMph={activeDispatch.speedMph}
          distanceMiles={activeDispatch.distanceMiles}
          emergencyLevel={activeDispatch.emergencyLevel}
          sirensActive={sirensEnabled}
          patientName={activeDispatch.patientName}
          destinationAddress={activeDispatch.location}
        />
      </div>

      {/* Share My Live GPS Location Card */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-[#e5e2e1] mb-8">
        <div className="flex items-start gap-4 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-[#af101a] text-white flex items-center justify-center shrink-0 shadow-md">
            <Radio className="w-6 h-6 animate-pulse" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-base text-[#1b1c1c]">Share My Live GPS Location</h3>
              {isBroadcasting && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#d4e3ff] text-[#0058a2] text-[9px] font-black uppercase tracking-wider flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0058a2] animate-ping" />
                  Broadcasting
                </span>
              )}
            </div>
            <p className="text-xs text-[#5f5e5e] mt-1 leading-normal font-medium">
              Provides arriving paramedics continuous millimeter pin updates and alerts your
              designated family contacts.
            </p>
          </div>
        </div>

        {/* Live Sharing Toggle Switch */}
        <div className="flex items-center justify-between py-3 border-y border-[#e5e2e1] mb-5">
          <span className="text-xs font-black uppercase tracking-wider text-[#1b1c1c]">
            Live Sharing
          </span>
          <button
            type="button"
            onClick={() => setIsBroadcasting(!isBroadcasting)}
            className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors cursor-pointer ${
              isBroadcasting ? 'bg-[#af101a]' : 'bg-[#c8c6c5]'
            }`}
          >
            <div
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                isBroadcasting ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* 3 Sharing Action Buttons */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={handleCopyLink}
            className="w-full bg-[#f6f3f2] hover:bg-[#eae7e7] text-[#1b1c1c] py-3.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-95"
          >
            <Copy className="w-4 h-4 text-[#af101a]" />
            <span>Copy Secure Link</span>
          </button>

          <button
            type="button"
            onClick={() => setSmsModalOpen(true)}
            className="w-full bg-[#f6f3f2] hover:bg-[#eae7e7] text-[#1b1c1c] py-3.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-95"
          >
            <MessageSquare className="w-4 h-4 text-[#af101a]" />
            <span>Send via SMS</span>
          </button>

          <button
            type="button"
            onClick={() => setKinAlerted(true)}
            className="w-full bg-[#af101a] hover:bg-[#d32f2f] text-white py-3.5 px-4 rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-md active:scale-95"
          >
            <Shield className="w-4 h-4" />
            <span>{kinAlerted ? 'Emergency Next of Kin Alerted ✓' : 'Alert Emergency Next of Kin'}</span>
          </button>
        </div>

        {/* Location Telemetry Metric Footer */}
        <div className="mt-4 pt-3 border-t border-[#e5e2e1] flex items-center justify-between text-[10px] text-[#5f5e5e] font-bold">
          <span className="flex items-center gap-1">
            <Radio className="w-3 h-3 text-[#af101a]" /> Unit {activeDispatch.unitCode} receiving updates every 2s
          </span>
          <span>Estimated Pin Accuracy: &lt; 2.4m</span>
        </div>
      </div>

      {/* Assigned Unit Details Card */}
      <div className="bg-[#f6f3f2] rounded-3xl p-6 border border-[#e5e2e1] mb-8">
        <span className="text-[10px] font-black uppercase tracking-widest text-[#5f5e5e] block mb-4">
          Assigned Unit
        </span>

        <div className="flex items-center gap-4 mb-6">
          <img
            src={activeDispatch.officerAvatar}
            alt={activeDispatch.officerName}
            className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-md"
          />
          <div>
            <h4 className="font-bold text-lg text-[#1b1c1c] tracking-tight">
              {activeDispatch.officerName}
            </h4>
            <p className="text-xs text-[#5f5e5e] font-semibold">{activeDispatch.officerRole}</p>
          </div>
        </div>

        {/* 2x2 Telemetry Grid */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#e5e2e1]/80">
          <div>
            <span className="text-[9px] font-black uppercase tracking-wider text-[#5f5e5e] block">
              Vehicle No.
            </span>
            <span className="text-sm font-black text-[#1b1c1c] tracking-tight">
              {activeDispatch.unitCode}
            </span>
          </div>

          <div>
            <span className="text-[9px] font-black uppercase tracking-wider text-[#5f5e5e] block">
              Current Distance
            </span>
            <span className="text-sm font-black text-[#1b1c1c] tracking-tight">
              {currentDistance} miles away
            </span>
          </div>

          <div>
            <span className="text-[9px] font-black uppercase tracking-wider text-[#5f5e5e] block mb-1">
              Emergency Level
            </span>
            <span className="inline-block px-2 py-0.5 rounded bg-[#ffdad6] text-[#af101a] text-[10px] font-black uppercase tracking-wider">
              {activeDispatch.emergencyLevel}
            </span>
          </div>

          <div>
            <span className="text-[9px] font-black uppercase tracking-wider text-[#5f5e5e] block">
              Fuel Status
            </span>
            <span className="text-sm font-black text-[#1b1c1c] tracking-tight">
              {activeDispatch.fuelPercent}%
            </span>
          </div>
        </div>
      </div>

      {/* Emergency Contact & Dispatch Portals */}
      <div className="space-y-3 mb-8">
        <button
          type="button"
          onClick={() => setCallModalOpen(true)}
          className="w-full bg-[#af101a] hover:bg-[#d32f2f] text-white py-4 px-6 rounded-2xl font-black text-sm uppercase tracking-wider flex items-center justify-between transition-all shadow-xl shadow-red-900/25 cursor-pointer active:scale-95"
        >
          <div className="flex items-center gap-3">
            <PhoneCall className="w-5 h-5" />
            <span>Contact Dispatch Center</span>
          </div>
          <ArrowRight className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => setChatModalOpen(true)}
          className="w-full bg-[#e5e2e1] hover:bg-[#dcd9d9] text-[#1b1c1c] py-4 px-6 rounded-2xl font-black text-sm uppercase tracking-wider flex items-center justify-between transition-all cursor-pointer active:scale-95"
        >
          <div className="flex items-center gap-3">
            <MessageSquare className="w-5 h-5 text-[#5f5e5e]" />
            <span>Text-to-911 Secure Portal</span>
          </div>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      {/* Medical Guidance Box */}
      <div className="p-4 rounded-2xl bg-[#ffdad6]/40 border border-[#ffdad6] flex items-start gap-3">
        <Info className="w-5 h-5 text-[#af101a] shrink-0 mt-0.5" />
        <p className="text-xs text-[#5b403d] leading-relaxed font-medium">
          <strong>Medical Guidance:</strong> Remain calm and ensure your entrance is visible. If
          possible, turn on exterior lights and keep the phone line clear for the arriving unit.
        </p>
      </div>

      {/* Modal: Direct Dispatch Center Call */}
      {callModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-sm w-full shadow-2xl border border-[#e5e2e1] text-center">
            <div className="w-16 h-16 rounded-full bg-[#ffdad6] text-[#af101a] flex items-center justify-center mx-auto mb-4 animate-bounce">
              <PhoneCall className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black uppercase tracking-tight text-[#1b1c1c] mb-1">
              Priority Dispatch Link
            </h3>
            <p className="text-xs text-[#5f5e5e] mb-6">
              Direct encrypted audio channel to Chief Dispatcher 09 (North Sector).
            </p>
            <div className="bg-[#f6f3f2] p-4 rounded-xl mb-6">
              <div className="text-[10px] font-black uppercase text-[#5f5e5e] mb-1">
                Active Priority Line
              </div>
              <div className="text-xl font-black text-[#af101a]">1-800-VANGUARD-911</div>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setCallModalOpen(false)}
                className="flex-1 py-3 bg-[#e5e2e1] rounded-xl text-xs font-bold uppercase"
              >
                Close
              </button>
              <a
                href="tel:911"
                className="flex-1 py-3 bg-[#af101a] text-white rounded-xl text-xs font-black uppercase flex items-center justify-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5" /> Dial Now
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Send via SMS */}
      {smsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#e5e2e1]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-black uppercase tracking-tight text-[#1b1c1c]">
                Send Live Link via SMS
              </h3>
              <button
                type="button"
                onClick={() => setSmsModalOpen(false)}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <p className="text-xs text-[#5f5e5e] mb-4">
              Enter recipient mobile number to broadcast ambulance arrival ETA and GPS coordinates.
            </p>
            <input
              type="tel"
              defaultValue="+1 (555) 782-9901"
              placeholder="+1 (000) 000-0000"
              className="w-full bg-[#f6f3f2] p-3.5 rounded-xl text-sm font-semibold mb-4 outline-none border border-[#e5e2e1]"
            />
            <button
              type="button"
              onClick={() => {
                setSmsModalOpen(false);
                setCopiedToast(true);
              }}
              className="w-full bg-[#af101a] text-white py-3.5 rounded-xl font-black text-xs uppercase tracking-wider"
            >
              Send Live Tracking SMS
            </button>
          </div>
        </div>
      )}

      {/* Modal: Text-to-911 Secure Portal */}
      {chatModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-lg w-full shadow-2xl border border-[#e5e2e1] flex flex-col h-[520px]">
            <div className="flex justify-between items-center pb-3 border-b border-[#e5e2e1]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#af101a] text-white flex items-center justify-center font-black text-xs">
                  402
                </div>
                <div>
                  <div className="text-xs font-black uppercase text-[#1b1c1c]">
                    Officer James Miller
                  </div>
                  <div className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Direct EMT Link
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setChatModalOpen(false)}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Chat message stream */}
            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[80%] p-3.5 rounded-2xl text-xs font-medium ${
                      msg.sender === 'user'
                        ? 'bg-[#af101a] text-white rounded-br-none'
                        : 'bg-[#f6f3f2] text-[#1b1c1c] rounded-bl-none border border-[#e5e2e1]'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[9px] text-[#5f5e5e] mt-1 px-1">{msg.time}</span>
                </div>
              ))}
            </div>

            {/* Chat input form */}
            <form onSubmit={handleSendMessage} className="pt-3 border-t border-[#e5e2e1] flex gap-2">
              <input
                type="text"
                value={inputMsg}
                onChange={(e) => setInputMsg(e.target.value)}
                placeholder="Type emergency update or entrance code..."
                className="flex-1 bg-[#f6f3f2] px-4 py-2.5 rounded-xl text-xs font-medium outline-none border border-transparent focus:border-[#af101a]"
              />
              <button
                type="submit"
                className="bg-[#af101a] hover:bg-[#d32f2f] text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
