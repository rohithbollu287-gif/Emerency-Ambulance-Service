import React, { useState } from 'react';
import {
  HeartPulse,
  UserCheck,
  Activity,
  MoreHorizontal,
  Locate,
  Send,
  Gauge,
  CheckCircle2,
  Check,
  AlertCircle,
  Sparkles,
  Zap,
} from 'lucide-react';
import { HOTLINK_IMAGES } from '../data';
import { EmergencyClassification, EmergencyRequest, ScreenType } from '../types';

interface RequestScreenProps {
  onNavigate: (screen: ScreenType) => void;
  onSubmitNewRequest: (req: Omit<EmergencyRequest, 'id' | 'waitTime' | 'timestamp'>) => void;
  onOpenFastBooking?: () => void;
}

export const RequestScreen: React.FC<RequestScreenProps> = ({
  onNavigate,
  onSubmitNewRequest,
  onOpenFastBooking,
}) => {
  const [patientName, setPatientName] = useState('');
  const [callbackNumber, setCallbackNumber] = useState('');
  const [emergencyType, setEmergencyType] = useState<EmergencyClassification>('cardiac');
  const [location, setLocation] = useState('842 Metropolitan Way, North Sector');
  const [detectingGps, setDetectingGps] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleDetectLocation = () => {
    setDetectingGps(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation(
            `Lat: ${pos.coords.latitude.toFixed(4)}, Long: ${pos.coords.longitude.toFixed(4)} (GPS Verified)`
          );
          setDetectingGps(false);
        },
        () => {
          // Fallback simulation
          setTimeout(() => {
            setLocation('732 Pine Crest Ave, Suite 400 (GPS Locked ±3m)');
            setDetectingGps(false);
          }, 800);
        },
        { timeout: 4000 }
      );
    } else {
      setTimeout(() => {
        setLocation('732 Pine Crest Ave, Suite 400 (GPS Locked ±3m)');
        setDetectingGps(false);
      }, 800);
    }
  };

  const handleQuickFill = (type: EmergencyClassification, name: string, phone: string, loc: string) => {
    setEmergencyType(type);
    setPatientName(name);
    setCallbackNumber(phone);
    setLocation(loc);
    setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim()) {
      setErrorMsg('Please enter patient or reporter name.');
      return;
    }
    if (!callbackNumber.trim()) {
      setErrorMsg('Please enter a valid callback phone number.');
      return;
    }
    if (!location.trim()) {
      setErrorMsg('Please enter the incident location.');
      return;
    }

    setErrorMsg('');
    setSubmitted(true);

    const typeTitleMap: Record<EmergencyClassification, string> = {
      cardiac: 'Cardiovascular Distress',
      trauma: 'Acute Trauma / Injury',
      respiratory: 'Respiratory Distress',
      other: 'Critical Clinical Transport',
    };

    onSubmitNewRequest({
      patientName,
      callbackNumber,
      emergencyType,
      title: typeTitleMap[emergencyType],
      location,
      status: emergencyType === 'cardiac' || emergencyType === 'trauma' ? 'critical' : 'standard',
      priorityLevel: emergencyType === 'cardiac' ? 1 : emergencyType === 'trauma' ? 1 : 2,
    });

    // Seamless instant transition to live telemetry tracking
    setTimeout(() => {
      onNavigate('tracking');
    }, 700);
  };

  return (
    <main className="flex-grow flex items-center justify-center py-8 md:py-16 px-4 sm:px-6 lg:px-12 bg-[#fcf9f8] min-h-[calc(100vh-80px)] pb-28 md:pb-16">
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Direct Incident Information Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-[#ffdad6] text-[#af101a] text-[10px] font-black tracking-widest mb-3 uppercase">
              Direct Incident Entry
            </span>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-none text-[#1b1c1c] mb-4">
              Ambulance Request Portal
            </h1>
            <p className="text-base text-[#5f5e5e] leading-relaxed font-medium">
              Initiate a rapid response deployment. Please ensure all critical patient details are
              logged for the responding medical vanguard.
            </p>
          </div>

          {/* Fast 1-Tap Booking Banner */}
          {onOpenFastBooking && (
            <div className="bg-[#ffdad6]/60 border border-[#af101a]/30 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#af101a] text-white flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5 fill-current animate-pulse" />
                </div>
                <div>
                  <div className="text-xs font-black uppercase tracking-wider text-[#af101a]">
                    Need Fastest Dispatch?
                  </div>
                  <div className="text-xs text-[#1b1c1c] font-semibold">
                    Skip the form with 1-Tap SOS Booking
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenFastBooking}
                className="bg-[#af101a] hover:bg-[#d32f2f] text-white px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider shadow active:scale-95 transition-all shrink-0 cursor-pointer"
              >
                Fast Book
              </button>
            </div>
          )}

          {/* Emergency Contact Status Card */}
          <div className="bg-[#f6f3f2] rounded-2xl p-6 border-l-4 border-[#af101a] shadow-sm">
            <div className="flex items-start space-x-4">
              <div className="shrink-0 w-12 h-12 bg-[#af101a] rounded-xl flex items-center justify-center text-white shadow-md">
                <Gauge className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-[#1b1c1c] tracking-tight text-base">
                  Rapid Response Active
                </h3>
                <p className="text-xs text-[#5f5e5e] mt-1 leading-normal">
                  Dispatcher 09 (North Sector) is monitoring this entry in real-time.
                </p>
              </div>
            </div>
          </div>

          {/* Clinical Guidance Checklist */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center space-x-3 text-xs sm:text-sm font-semibold text-[#5f5e5e]">
              <CheckCircle2 className="w-5 h-5 text-[#0058a2] shrink-0" />
              <span>Clinical Triage Priority Level 1</span>
            </div>
            <div className="flex items-center space-x-3 text-xs sm:text-sm font-semibold text-[#5f5e5e]">
              <CheckCircle2 className="w-5 h-5 text-[#0058a2] shrink-0" />
              <span>Direct Hospital Bed & ALS Synchronization</span>
            </div>
            <div className="flex items-center space-x-3 text-xs sm:text-sm font-semibold text-[#5f5e5e]">
              <CheckCircle2 className="w-5 h-5 text-[#0058a2] shrink-0" />
              <span>Automated Siren Route Clearance</span>
            </div>
          </div>

          {/* Quick preset scenario helper */}
          <div className="bg-white rounded-2xl p-4 border border-[#e5e2e1] shadow-sm">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#5f5e5e] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#af101a]" /> Quick Preset Scenarios
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  handleQuickFill(
                    'cardiac',
                    'Eleanor Vance',
                    '+1 (555) 234-8901',
                    '842 Metropolitan Way, North Sector'
                  )
                }
                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-[#ffdad6] text-[#af101a] hover:bg-[#ffb3ac] transition-colors"
              >
                Cardiac Arrest (Level 1)
              </button>
              <button
                type="button"
                onClick={() =>
                  handleQuickFill(
                    'trauma',
                    'David Chen',
                    '+1 (555) 762-3344',
                    'Intersection 5th & Broadway, Downtown'
                  )
                }
                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-[#f0eded] text-[#1b1c1c] hover:bg-[#e5e2e1] transition-colors"
              >
                Severe Trauma
              </button>
              <button
                type="button"
                onClick={() =>
                  handleQuickFill(
                    'respiratory',
                    'Sophia Morales',
                    '+1 (555) 911-0428',
                    '440 Highland Boulevard, Apt 3B'
                  )
                }
                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-[#f0eded] text-[#1b1c1c] hover:bg-[#e5e2e1] transition-colors"
              >
                Acute Respiratory
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: High Focus Emergency Request Form */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-10 lg:p-12 rounded-2xl shadow-[0px_24px_48px_-12px_rgba(27,28,28,0.06)] border border-[#e5e2e1]/70 relative overflow-hidden">
          {/* Subtle Top Red Accent Line */}
          <div className="absolute top-0 left-0 w-full h-2 bg-[#af101a]" />

          {errorMsg && (
            <div className="mb-6 p-4 rounded-xl bg-[#ffdad6] text-[#410003] text-xs font-bold flex items-center gap-2 border border-[#af101a]/20">
              <AlertCircle className="w-4 h-4 text-[#af101a] shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Identification Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-black uppercase tracking-widest text-[#5f5e5e]">
                  Patient or Reporter Name
                </label>
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="Full Legal Name"
                  className="w-full bg-[#eae7e7] border-b-2 border-transparent focus:border-[#af101a] focus:bg-[#f6f3f2] transition-all p-3.5 rounded-t-lg outline-none font-semibold text-sm text-[#1b1c1c] placeholder:text-[#5f5e5e]/60"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-black uppercase tracking-widest text-[#5f5e5e]">
                  Callback Number
                </label>
                <input
                  type="tel"
                  value={callbackNumber}
                  onChange={(e) => setCallbackNumber(e.target.value)}
                  placeholder="+1 (000) 000-0000"
                  className="w-full bg-[#eae7e7] border-b-2 border-transparent focus:border-[#af101a] focus:bg-[#f6f3f2] transition-all p-3.5 rounded-t-lg outline-none font-semibold text-sm text-[#1b1c1c] placeholder:text-[#5f5e5e]/60"
                  required
                />
              </div>
            </div>

            {/* Emergency Classification Selection */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-[10px] font-black uppercase tracking-widest text-[#5f5e5e]">
                  Emergency Type
                </label>
                <span className="text-[10px] font-bold text-[#af101a] uppercase tracking-wider">
                  Select Immediate Condition
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {/* Cardiac */}
                <button
                  type="button"
                  onClick={() => setEmergencyType('cardiac')}
                  className={`flex flex-col items-center justify-center p-5 rounded-xl border-2 transition-all cursor-pointer ${
                    emergencyType === 'cardiac'
                      ? 'bg-[#d32f2f] text-white border-[#af101a] shadow-md scale-[1.02]'
                      : 'bg-[#f6f3f2] text-[#1b1c1c] border-transparent hover:bg-[#ffdad6]/40'
                  }`}
                >
                  <HeartPulse className="w-8 h-8 mb-2" />
                  <span className="text-xs font-black uppercase tracking-wider">Cardiac</span>
                </button>

                {/* Trauma */}
                <button
                  type="button"
                  onClick={() => setEmergencyType('trauma')}
                  className={`flex flex-col items-center justify-center p-5 rounded-xl border-2 transition-all cursor-pointer ${
                    emergencyType === 'trauma'
                      ? 'bg-[#d32f2f] text-white border-[#af101a] shadow-md scale-[1.02]'
                      : 'bg-[#f6f3f2] text-[#1b1c1c] border-transparent hover:bg-[#ffdad6]/40'
                  }`}
                >
                  <UserCheck className="w-8 h-8 mb-2" />
                  <span className="text-xs font-black uppercase tracking-wider">Trauma</span>
                </button>

                {/* Respiratory */}
                <button
                  type="button"
                  onClick={() => setEmergencyType('respiratory')}
                  className={`flex flex-col items-center justify-center p-5 rounded-xl border-2 transition-all cursor-pointer ${
                    emergencyType === 'respiratory'
                      ? 'bg-[#d32f2f] text-white border-[#af101a] shadow-md scale-[1.02]'
                      : 'bg-[#f6f3f2] text-[#1b1c1c] border-transparent hover:bg-[#ffdad6]/40'
                  }`}
                >
                  <Activity className="w-8 h-8 mb-2" />
                  <span className="text-xs font-black uppercase tracking-wider">Respiratory</span>
                </button>

                {/* Other */}
                <button
                  type="button"
                  onClick={() => setEmergencyType('other')}
                  className={`flex flex-col items-center justify-center p-5 rounded-xl border-2 transition-all cursor-pointer ${
                    emergencyType === 'other'
                      ? 'bg-[#d32f2f] text-white border-[#af101a] shadow-md scale-[1.02]'
                      : 'bg-[#f6f3f2] text-[#1b1c1c] border-transparent hover:bg-[#ffdad6]/40'
                  }`}
                >
                  <MoreHorizontal className="w-8 h-8 mb-2" />
                  <span className="text-xs font-black uppercase tracking-wider">Other</span>
                </button>
              </div>
            </div>

            {/* Location Entry with Real/Simulated GPS Detect */}
            <div className="space-y-3">
              <label className="block text-[10px] font-black uppercase tracking-widest text-[#5f5e5e]">
                Incident Location
              </label>

              <div className="relative">
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Search address or landmark..."
                  className="w-full bg-[#eae7e7] border-b-2 border-transparent focus:border-[#af101a] focus:bg-[#f6f3f2] transition-all p-4 pr-32 rounded-t-lg outline-none font-semibold text-sm text-[#1b1c1c] placeholder:text-[#5f5e5e]/60"
                  required
                />
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  disabled={detectingGps}
                  className="absolute right-2 top-2 bottom-2 bg-[#0058a2] hover:bg-[#0770cc] text-white px-4 rounded-lg flex items-center space-x-2 text-[10px] font-bold tracking-widest uppercase transition-colors cursor-pointer active:scale-95 disabled:opacity-75"
                >
                  <Locate className={`w-4 h-4 ${detectingGps ? 'animate-spin' : ''}`} />
                  <span>{detectingGps ? 'Detecting...' : 'Detect'}</span>
                </button>
              </div>

              {/* Map Preview Container */}
              <div className="h-44 w-full bg-[#eae7e7] rounded-xl overflow-hidden relative shadow-inner border border-[#e5e2e1]">
                <img
                  src={HOTLINK_IMAGES.gridCityMap}
                  alt="City Grid Dispatch Map"
                  className="w-full h-full object-cover opacity-60 grayscale contrast-125"
                />

                {/* Pulsing Beacon Target */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="relative flex items-center justify-center">
                    <div className="w-4 h-4 bg-[#af101a] rounded-full relative z-10 shadow-lg" />
                    <div className="absolute w-10 h-10 bg-[#af101a]/30 rounded-full animate-ping" />
                  </div>
                </div>

                <div className="absolute bottom-3 left-3 glass-panel px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider text-[#1b1c1c]">
                  Active Zone: Sector 4 North
                </div>
              </div>
            </div>

            {/* Submit Action */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={submitted}
                className="w-full bg-[#af101a] hover:bg-[#d32f2f] text-white py-5 rounded-xl font-black text-base sm:text-lg tracking-widest uppercase transition-all shadow-xl shadow-red-900/25 active:scale-[0.99] flex items-center justify-center space-x-3 cursor-pointer"
              >
                {submitted ? (
                  <>
                    <Check className="w-6 h-6" />
                    <span>DISPATCHING UNIT...</span>
                  </>
                ) : (
                  <>
                    <span>SUBMIT REQUEST</span>
                    <Send className="w-5 h-5" />
                  </>
                )}
              </button>

              <p className="text-center text-[10px] text-[#5f5e5e] mt-4 font-bold tracking-tight uppercase opacity-75">
                Authorized emergency systems only. False reporting is a felony.
              </p>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
};
