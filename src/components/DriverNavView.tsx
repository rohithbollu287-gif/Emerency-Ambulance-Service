import React, { useState, useEffect } from 'react';
import {
  Navigation,
  Compass,
  MapPin,
  Ambulance,
  Phone,
  Radio,
  ExternalLink,
  Volume2,
  VolumeX,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Locate,
  ArrowRight,
  Route,
  ArrowUpRight,
  CornerDownRight,
  CircleDot,
  Hospital,
} from 'lucide-react';
import { ActiveDispatchState, NavigationCoordinate, ScreenType } from '../types';
import { AccurateLocationCard } from './AccurateLocationCard';
import { GoogleMapNavigator } from './GoogleMapNavigator';

interface DriverNavViewProps {
  activeDispatch: ActiveDispatchState;
  onNavigate: (screen: ScreenType) => void;
  onUpdateDriverCoords: (coords: NavigationCoordinate) => void;
  onStatusChange?: (status: 'on_the_way' | 'arrived' | 'transporting' | 'completed') => void;
}

export const DriverNavView: React.FC<DriverNavViewProps> = ({
  activeDispatch,
  onNavigate,
  onUpdateDriverCoords,
  onStatusChange,
}) => {
  const [sirens, setSirens] = useState(true);
  const [currentStep, setCurrentStep] = useState<'on_the_way' | 'arrived' | 'transporting' | 'completed'>('on_the_way');
  const [speed, setSpeed] = useState(48);

  const driverCoords = activeDispatch.ambulanceCoords || {
    lat: 37.7785,
    lng: -122.4182,
    heading: 42,
    speed: 48,
    accuracyMeters: 1.8,
    address: 'Sector 4 Rapid Emergency Station',
  };

  const patientCoords = activeDispatch.patientCoords || {
    lat: 37.7879,
    lng: -122.4075,
    accuracyMeters: 1.8,
    address: '842 Metropolitan Way, North Sector',
  };

  // Google Maps external turn-by-turn driving URL
  const googleMapsDrivingUrl = `https://www.google.com/maps/dir/?api=1&origin=${driverCoords.lat},${driverCoords.lng}&destination=${patientCoords.lat},${patientCoords.lng}&travelmode=driving`;

  const handleStepTransition = (nextStep: 'on_the_way' | 'arrived' | 'transporting' | 'completed') => {
    setCurrentStep(nextStep);
    if (onStatusChange) onStatusChange(nextStep);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-36 md:pb-24 space-y-6">
      {/* Top Driver Tactical HUD Header */}
      <div className="bg-[#1b1c1c] text-white rounded-3xl p-5 sm:p-7 shadow-2xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#af101a] text-white flex items-center justify-center shadow-lg shadow-red-950/40 shrink-0">
            <Ambulance className="w-8 h-8 animate-pulse" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black uppercase tracking-wider">
                DRIVER COCKPIT & CAD
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-black uppercase tracking-wider">
                GPS ACCURACY ±1.8M
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white mt-1">
              Unit: {activeDispatch.unitCode}
            </h1>
            <p className="text-xs text-white/70 font-medium">
              Crew: Lead EMT Marcus Vance & Paramedic Elena Rostova • CAD Incident {activeDispatch.dispatchId}
            </p>
          </div>
        </div>

        {/* Tactical Controls & Sirens */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setSirens(!sirens)}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-md ${
              sirens ? 'bg-[#af101a] text-white animate-pulse' : 'bg-white/10 text-white/70'
            }`}
          >
            {sirens ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>{sirens ? 'Siren & Preemption Active' : 'Siren Silent'}</span>
          </button>

          <a
            href={googleMapsDrivingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-lg cursor-pointer transition-all active:scale-95"
          >
            <Navigation className="w-4 h-4" />
            <span>Launch Google Maps Driving</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </a>

          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer border border-white/20"
          >
            CAD Queue
          </button>
        </div>
      </div>

      {/* Driver Turn-by-Turn Instruction Card (Google Navigation Style) */}
      <div className="bg-[#1b1c1c] text-white rounded-3xl p-6 sm:p-7 shadow-xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-950/40 shrink-0">
            <CornerDownRight className="w-10 h-10" />
          </div>
          <div>
            <div className="text-[11px] font-black uppercase tracking-widest text-emerald-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Next Maneuver in 450 Feet</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black uppercase text-white mt-1">
              Turn Right onto Franklin Emergency Corridor
            </h2>
            <p className="text-xs text-white/70 mt-1 flex items-center gap-2">
              <span>Holding green light priority signal</span> •{' '}
              <span className="text-emerald-400 font-bold">Speed limit exempt</span>
            </p>
          </div>
        </div>

        {/* Speedometer & ETA */}
        <div className="flex items-center gap-5 bg-white/10 p-4 rounded-2xl border border-white/10 self-stretch md:self-auto justify-between md:justify-end">
          <div className="text-right">
            <span className="text-[10px] font-black uppercase tracking-widest text-white/60 block">
              Driver Speed
            </span>
            <span className="text-3xl font-black font-mono text-emerald-400 block">{speed} MPH</span>
          </div>
          <div className="w-px h-10 bg-white/20" />
          <div className="text-right">
            <span className="text-[10px] font-black uppercase tracking-widest text-white/60 block">
              Patient Distance
            </span>
            <span className="text-3xl font-black font-mono text-white block">
              {activeDispatch.distanceMiles} MI
            </span>
          </div>
        </div>
      </div>

      {/* Driver High-Accuracy Location Telemetry Card */}
      <AccurateLocationCard
        label="Ambulance Live GPS Beacon (Driver Position)"
        role="driver"
        currentCoords={driverCoords}
        onCoordinatesChange={onUpdateDriverCoords}
      />

      {/* Patient Pickup Details Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-[#e5e2e1] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-red-100 text-[#af101a] text-[10px] font-black uppercase tracking-wider">
              High Priority Patient
            </span>
            <span className="text-xs font-mono font-bold text-[#5f5e5e]">
              Target GPS: {patientCoords.lat.toFixed(5)}, {patientCoords.lng.toFixed(5)}
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-[#1b1c1c]">
            {activeDispatch.patientName} • {activeDispatch.emergencyLevel}
          </h3>
          <p className="text-xs sm:text-sm text-[#5f5e5e] font-medium flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#af101a] shrink-0" />
            <span>{activeDispatch.location}</span>
          </p>
        </div>

        {/* Operational Status Workflow Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleStepTransition('on_the_way')}
            className={`px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              currentStep === 'on_the_way'
                ? 'bg-[#af101a] text-white shadow-md'
                : 'bg-[#f6f3f2] text-[#5f5e5e] hover:bg-[#e5e2e1]'
            }`}
          >
            En Route
          </button>
          <button
            type="button"
            onClick={() => handleStepTransition('arrived')}
            className={`px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              currentStep === 'arrived'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-[#f6f3f2] text-[#5f5e5e] hover:bg-[#e5e2e1]'
            }`}
          >
            At Scene
          </button>
          <button
            type="button"
            onClick={() => handleStepTransition('transporting')}
            className={`px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              currentStep === 'transporting'
                ? 'bg-[#0058a2] text-white shadow-md'
                : 'bg-[#f6f3f2] text-[#5f5e5e] hover:bg-[#e5e2e1]'
            }`}
          >
            To Hospital
          </button>
          <button
            type="button"
            onClick={() => handleStepTransition('completed')}
            className={`px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              currentStep === 'completed'
                ? 'bg-emerald-700 text-white shadow-md'
                : 'bg-[#f6f3f2] text-[#5f5e5e] hover:bg-[#e5e2e1]'
            }`}
          >
            Case Clear
          </button>
        </div>
      </div>

      {/* Google Maps Real-Time Navigation View */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-black uppercase tracking-tight text-[#1b1c1c]">
            Interactive Google Maps Route
          </h3>
          <span className="text-xs text-[#5f5e5e] font-semibold">
            Real-time ambulance trajectory & street telemetry
          </span>
        </div>

        <GoogleMapNavigator
          ambulanceCoords={driverCoords}
          patientCoords={patientCoords}
          routeSteps={activeDispatch.routeSteps}
          etaSeconds={activeDispatch.etaSeconds}
          unitCode={activeDispatch.unitCode}
          speedMph={speed}
          distanceMiles={activeDispatch.distanceMiles}
          emergencyLevel={activeDispatch.emergencyLevel}
          patientName={activeDispatch.patientName}
          destinationAddress={activeDispatch.location}
        />
      </div>
    </main>
  );
};
