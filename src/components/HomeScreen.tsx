import React from 'react';
import {
  Zap,
  MapPin,
  Ambulance,
  Radio,
  CheckCircle2,
  Activity,
  Network,
  ShieldCheck,
  PhoneCall,
  Share2,
  Headphones,
  ArrowRight,
} from 'lucide-react';
import { HOTLINK_IMAGES } from '../data';
import { ScreenType, ActiveDispatchState, AuthUser } from '../types';

interface HomeScreenProps {
  onNavigate: (screen: ScreenType) => void;
  activeDispatch: ActiveDispatchState;
  currentUser?: AuthUser | null;
  onOpenFastBooking?: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigate,
  activeDispatch,
  currentUser,
  onOpenFastBooking,
}) => {
  const formatEta = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs.toString().padStart(2, '0')}s`;
  };

  return (
    <div className="w-full pb-24 md:pb-12">
      {/* Hero Section */}
      <section className="relative px-4 sm:px-6 py-8 md:py-20 max-w-7xl mx-auto overflow-hidden">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Column: Headlines and Actions */}
          <div className="z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ffdad6] text-[#410003] mb-6 shadow-sm">
              <span className="w-2.5 h-2.5 rounded-full bg-[#af101a] animate-pulse" />
              <span className="text-[11px] font-black uppercase tracking-widest">
                Live Response Active
              </span>
            </div>

            <h1 className="text-5xl sm:text-6xl md:text-7xl font-black text-[#1b1c1c] leading-[0.92] tracking-tighter mb-8 uppercase italic">
              Every Second <br />
              <span className="text-[#af101a]">Defines A Life.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#5f5e5e] max-w-lg mb-10 leading-relaxed font-medium">
              ResponseOne is the clinical standard in emergency dispatch. Connect instantly to the
              nearest advanced life support unit with real-time biometric tracking.
            </p>

            <div className="flex flex-col sm:flex-row gap-3.5 mb-4">
              <button
                type="button"
                onClick={() => {
                  if (onOpenFastBooking) onOpenFastBooking();
                  else onNavigate('request');
                }}
                className="bg-[#af101a] hover:bg-[#d32f2f] text-white px-7 py-4.5 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-red-900/30 active:scale-95 transition-all flex items-center justify-center gap-3 cursor-pointer group"
              >
                <Zap className="w-5 h-5 fill-current text-white group-hover:scale-110 transition-transform animate-pulse" />
                <span>1-Tap Fast Booking (SOS)</span>
              </button>

              <button
                onClick={() => onNavigate('tracking')}
                className="bg-[#e5e2e1] hover:bg-[#dcd9d9] text-[#1b1c1c] px-6 py-4.5 rounded-2xl font-black uppercase tracking-widest text-sm active:scale-95 transition-all flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <MapPin className="w-5 h-5 text-[#af101a]" />
                <span>Live Map & ETA</span>
              </button>

              <button
                onClick={() => onNavigate('login')}
                className="bg-white hover:bg-[#f6f3f2] border border-[#e5e2e1] text-[#1b1c1c] px-5 py-4.5 rounded-2xl font-bold uppercase tracking-wider text-xs active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{currentUser ? `${currentUser.role.toUpperCase()} Portal` : 'Login Page'}</span>
              </button>
            </div>

            {/* Quick trust metrics */}
            <div className="grid grid-cols-3 gap-4 mt-12 pt-8 border-t border-[#e5e2e1]/70">
              <div>
                <p className="text-2xl sm:text-3xl font-black text-[#1b1c1c] tracking-tight">
                  &lt; 4.5m
                </p>
                <p className="text-[10px] font-bold text-[#5f5e5e] uppercase tracking-wider mt-0.5">
                  Avg Urban ETA
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-black text-[#af101a] tracking-tight">100%</p>
                <p className="text-[10px] font-bold text-[#5f5e5e] uppercase tracking-wider mt-0.5">
                  ALS Certified
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-black text-[#1b1c1c] tracking-tight">24/7</p>
                <p className="text-[10px] font-bold text-[#5f5e5e] uppercase tracking-wider mt-0.5">
                  Direct Triage
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Ambulance Hero Visual */}
          <div className="relative">
            <div className="aspect-[4/5] rounded-[2rem] bg-[#f0eded] overflow-hidden shadow-2xl relative border border-white/40">
              <img
                src={HOTLINK_IMAGES.ambulanceHero}
                alt="Emergency ambulance with active response lights"
                className="w-full h-full object-cover"
              />

              {/* Floating Glass Alert Card */}
              <div
                onClick={() => onNavigate('tracking')}
                className="absolute bottom-6 left-6 right-6 glass-alert rounded-2xl p-6 border border-white/40 shadow-xl cursor-pointer hover:scale-[1.02] transition-transform"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#af101a] animate-ping" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#af101a]">
                      Active Dispatch
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-[#5f5e5e] bg-white/70 px-2 py-0.5 rounded">
                    ID: {activeDispatch.dispatchId}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#af101a] flex items-center justify-center text-white shadow-md">
                    <Ambulance className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <div className="text-lg font-bold text-[#1b1c1c]">
                      Unit {activeDispatch.unitId} - En Route
                    </div>
                    <div className="text-xs font-semibold text-[#5f5e5e]">
                      Estimated Arrival: {formatEta(activeDispatch.etaSeconds)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Asymmetric Ambient Glow */}
            <div className="absolute -top-6 -right-6 w-36 h-36 bg-[#0058a2]/15 rounded-full blur-3xl pointer-events-none" />
          </div>
        </div>
      </section>

      {/* Bento Grid: The Protocol */}
      <section className="bg-[#f6f3f2] py-20 px-4 sm:px-6 mt-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
            <div>
              <h2 className="text-3xl sm:text-4xl font-black text-[#1b1c1c] uppercase tracking-tight mb-2">
                The Protocol
              </h2>
              <p className="text-[#5f5e5e] font-bold uppercase tracking-widest text-xs">
                Response simplified in three phases
              </p>
            </div>
            <div className="h-[2px] flex-grow bg-[#e5e2e1] mx-8 hidden md:block" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-sm border border-[#e5e2e1]/40 group hover:shadow-md transition-shadow">
              <div className="w-16 h-16 rounded-2xl bg-[#ffdad6] text-[#af101a] flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                <Activity className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-black uppercase mb-4 tracking-tighter text-[#1b1c1c]">
                01. Request
              </h3>
              <p className="text-[#5f5e5e] leading-relaxed font-medium">
                One tap triggers an immediate high-priority alert. Our AI instantly parses your
                location and medical profile.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-sm border border-[#e5e2e1]/40 group hover:shadow-md transition-shadow">
              <div className="w-16 h-16 rounded-2xl bg-[#d4e3ff] text-[#0058a2] flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                <Network className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-black uppercase mb-4 tracking-tighter text-[#1b1c1c]">
                02. Match
              </h3>
              <p className="text-[#5f5e5e] leading-relaxed font-medium">
                Vanguard dispatch assigns the nearest specialized life-support unit, bypassing
                traditional phone delays.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-sm border border-[#e5e2e1]/40 group hover:shadow-md transition-shadow">
              <div className="w-16 h-16 rounded-2xl bg-[#e8f5e9] text-[#1b5e20] flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-black uppercase mb-4 tracking-tighter text-[#1b1c1c]">
                03. Arrive
              </h3>
              <p className="text-[#5f5e5e] leading-relaxed font-medium">
                Paramedics arrive with full access to your clinical history, ensuring the right care
                from the first second.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Tracking Section (High Contrast Dark Section) */}
      <section className="py-20 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="bg-[#1b1c1c] rounded-[2.5rem] p-8 md:p-16 relative overflow-hidden text-[#fcf9f8] shadow-2xl">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter leading-none mb-8">
                Clinical <br />
                <span className="text-[#af101a]">Precision</span> In Transit
              </h2>

              <div className="space-y-6 mb-10">
                <div className="flex gap-4 items-start">
                  <CheckCircle2 className="w-6 h-6 text-[#ffdad6] shrink-0 mt-0.5" />
                  <p className="text-[#e5e2e1]/85 font-medium text-base">
                    Certified Advanced Life Support (ALS) teams.
                  </p>
                </div>
                <div className="flex gap-4 items-start">
                  <CheckCircle2 className="w-6 h-6 text-[#ffdad6] shrink-0 mt-0.5" />
                  <p className="text-[#e5e2e1]/85 font-medium text-base">
                    Real-time vital sync with destination hospitals.
                  </p>
                </div>
                <div className="flex gap-4 items-start">
                  <CheckCircle2 className="w-6 h-6 text-[#ffdad6] shrink-0 mt-0.5" />
                  <p className="text-[#e5e2e1]/85 font-medium text-base">
                    Dynamic traffic routing via Vanguard AI.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => onNavigate('tracking')}
                  className="bg-[#af101a] hover:bg-[#d32f2f] text-white px-8 py-4 rounded-xl font-bold uppercase tracking-widest text-sm transition-all shadow-lg active:scale-95 cursor-pointer flex items-center gap-2"
                >
                  <span>View Live Telemetry</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onNavigate('admin')}
                  className="bg-[#303030] hover:bg-[#474746] text-[#e5e2e1] px-8 py-4 rounded-xl font-bold uppercase tracking-widest text-sm transition-all cursor-pointer"
                >
                  View Fleet Map
                </button>
              </div>
            </div>

            {/* Map Visual with Animated Ping Marker */}
            <div className="relative">
              <div className="bg-[#f6f3f2] rounded-3xl aspect-square p-4 shadow-2xl overflow-hidden relative">
                <img
                  src={HOTLINK_IMAGES.darkCityMap}
                  alt="Medical dispatch network map"
                  className="w-full h-full object-cover rounded-2xl opacity-70 grayscale contrast-125"
                />

                {/* Pulsing Beacon in Center */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="relative flex items-center justify-center">
                    <div className="w-5 h-5 bg-[#af101a] rounded-full relative z-10 animate-pulse border-2 border-white shadow-lg" />
                    <div className="absolute w-12 h-12 bg-[#af101a]/30 rounded-full animate-ping" />
                  </div>
                </div>

                {/* Additional Fleet Markers */}
                <div className="absolute top-1/4 left-1/4 flex items-center justify-center">
                  <div className="w-3.5 h-3.5 bg-[#0058a2] rounded-full border border-white shadow" />
                </div>
                <div className="absolute bottom-1/3 right-1/4 flex items-center justify-center">
                  <div className="w-3.5 h-3.5 bg-[#af101a] rounded-full border border-white shadow" />
                </div>
              </div>

              {/* Floating Average Response Badge */}
              <div className="absolute -bottom-4 -right-4 bg-[#af101a] px-6 py-4 rounded-2xl shadow-2xl border border-white/20">
                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-white/75 mb-1">
                  Average Response
                </div>
                <div className="text-3xl font-black text-white tracking-tight">4:28 MIN</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Desktop Footer */}
      <footer className="hidden md:block py-16 px-6 bg-[#f6f3f2] border-t border-[#e5e2e1]/70 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-12">
          <div className="max-w-sm">
            <div className="flex items-center gap-3 mb-4">
              <Ambulance className="w-6 h-6 text-[#af101a]" />
              <span className="font-black tracking-widest text-lg uppercase text-[#1b1c1c]">
                The Clinical Vanguard
              </span>
            </div>
            <p className="text-[#5f5e5e] text-sm leading-relaxed mb-6">
              Redefining emergency response through technology and elite clinical care. ResponseOne
              is a registered medical service provider.
            </p>
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-full bg-[#e5e2e1] flex items-center justify-center text-[#5f5e5e] hover:bg-[#af101a] hover:text-white transition-colors cursor-pointer">
                <Share2 className="w-4 h-4" />
              </div>
              <div className="w-10 h-10 rounded-full bg-[#e5e2e1] flex items-center justify-center text-[#5f5e5e] hover:bg-[#af101a] hover:text-white transition-colors cursor-pointer">
                <Headphones className="w-4 h-4" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-12">
            <div>
              <h4 className="font-black uppercase tracking-widest text-[10px] text-[#1b1c1c] mb-5">
                Operations
              </h4>
              <ul className="space-y-3 text-sm font-medium text-[#5f5e5e]">
                <li>
                  <button
                    onClick={() => onNavigate('request')}
                    className="hover:text-[#af101a] transition-colors"
                  >
                    Emergency Protocol
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onNavigate('admin')}
                    className="hover:text-[#af101a] transition-colors"
                  >
                    Fleet Tracking
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onNavigate('home')}
                    className="hover:text-[#af101a] transition-colors"
                  >
                    City Coverage
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-black uppercase tracking-widest text-[10px] text-[#1b1c1c] mb-5">
                Medical
              </h4>
              <ul className="space-y-3 text-sm font-medium text-[#5f5e5e]">
                <li>Paramedic Standards</li>
                <li>Hospital Partners</li>
                <li>Critical Care</li>
              </ul>
            </div>
            <div>
              <h4 className="font-black uppercase tracking-widest text-[10px] text-[#1b1c1c] mb-5">
                Legal
              </h4>
              <ul className="space-y-3 text-sm font-medium text-[#5f5e5e]">
                <li>Privacy Policy</li>
                <li>Compliance</li>
                <li>Terms of Use</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-14 pt-6 border-t border-[#e5e2e1]/70 flex flex-col md:flex-row justify-between items-center gap-4">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#5f5e5e]">
            © 2024 Vanguard Emergency Response Systems
          </span>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#af101a]">
            Priority Care: 911-EXT-VANGUARD
          </span>
        </div>
      </footer>
    </div>
  );
};
