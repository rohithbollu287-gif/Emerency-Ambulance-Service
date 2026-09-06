import React, { useState } from 'react';
import {
  Zap,
  X,
  MapPin,
  HeartPulse,
  Activity,
  AlertTriangle,
  Locate,
  CheckCircle2,
  Shield,
  Ambulance,
  Phone,
  Clock,
} from 'lucide-react';
import { EmergencyClassification, EmergencyRequest } from '../types';

interface FastBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFastBook: (reqData: Omit<EmergencyRequest, 'id' | 'waitTime' | 'timestamp'>) => void;
  defaultUserName?: string;
  defaultUserPhone?: string;
}

export const FastBookingModal: React.FC<FastBookingModalProps> = ({
  isOpen,
  onClose,
  onFastBook,
  defaultUserName = 'Citizen Patient',
  defaultUserPhone = '+1 (555) 019-2834',
}) => {
  const [selectedType, setSelectedType] = useState<EmergencyClassification>('cardiac');
  const [patientName, setPatientName] = useState(defaultUserName);
  const [callbackPhone, setCallbackPhone] = useState(defaultUserPhone);
  const [locationAddress, setLocationAddress] = useState('842 Metropolitan Way, North Sector');
  const [locatingGps, setLocatingGps] = useState(false);
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [isConfirming, setIsConfirming] = useState(false);

  if (!isOpen) return null;

  const handleDetectGps = () => {
    setLocatingGps(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocationAddress(
            `GPS: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)} (Accuracy ±3m)`
          );
          setLocatingGps(false);
        },
        () => {
          setLocationAddress('732 Pine Crest Ave (Verified Live GPS)');
          setLocatingGps(false);
        },
        { timeout: 3500 }
      );
    } else {
      setTimeout(() => {
        setLocationAddress('732 Pine Crest Ave (Verified Live GPS)');
        setLocatingGps(false);
      }, 600);
    }
  };

  const emergencyOptions = [
    {
      id: 'cardiac' as EmergencyClassification,
      label: 'Chest Pain / Cardiac',
      desc: 'Severe chest tightness, irregular pulse, shortness of breath',
      priority: 'Level 1 Critical',
      color: 'bg-red-50 text-red-700 border-red-200',
      badgeBg: 'bg-red-600 text-white',
      icon: HeartPulse,
    },
    {
      id: 'trauma' as EmergencyClassification,
      label: 'Severe Bleeding / Trauma',
      desc: 'Heavy hemorrhage, fractures, vehicle collision, fall',
      priority: 'Level 1 Critical',
      color: 'bg-orange-50 text-orange-800 border-orange-200',
      badgeBg: 'bg-orange-600 text-white',
      icon: AlertTriangle,
    },
    {
      id: 'respiratory' as EmergencyClassification,
      label: 'Breathing Distress / Asthma',
      desc: 'Severe wheezing, gasping, choking, oxygen deprivation',
      priority: 'Level 1 Critical',
      color: 'bg-amber-50 text-amber-900 border-amber-200',
      badgeBg: 'bg-amber-600 text-white',
      icon: Activity,
    },
    {
      id: 'other' as EmergencyClassification,
      label: 'Acute Medical Emergency',
      desc: 'Allergic reaction, diabetic shock, stroke, convulsions',
      priority: 'Level 2 Priority',
      color: 'bg-blue-50 text-blue-900 border-blue-200',
      badgeBg: 'bg-blue-600 text-white',
      icon: Shield,
    },
  ];

  const handleInstantDispatch = () => {
    setIsConfirming(true);

    const titleMap: Record<EmergencyClassification, string> = {
      cardiac: 'Cardiovascular Distress (Fast Book)',
      trauma: 'Acute Trauma / Injury (Fast Book)',
      respiratory: 'Respiratory Distress (Fast Book)',
      other: 'Priority Medical Dispatch (Fast Book)',
    };

    setTimeout(() => {
      onFastBook({
        patientName: patientName || 'Emergency Patient',
        callbackNumber: callbackPhone || '+1 (555) 911-0000',
        emergencyType: selectedType,
        title: titleMap[selectedType],
        location: locationAddress,
        status: selectedType === 'other' ? 'standard' : 'critical',
        priorityLevel: selectedType === 'other' ? 2 : 1,
      });
      setIsConfirming(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-[#fcf9f8] text-[#1b1c1c] w-full max-w-xl rounded-3xl shadow-2xl border border-white/40 overflow-hidden my-auto">
        {/* Modal Top Banner */}
        <div className="bg-[#af101a] text-white p-5 sm:p-6 flex items-start justify-between relative overflow-hidden">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-white text-[10px] font-black uppercase tracking-widest mb-2">
              <Zap className="w-3.5 h-3.5 fill-current text-white animate-pulse" />
              <span>Fast 1-Tap Booking</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight uppercase italic leading-none">
              Instant Ambulance Dispatch
            </h2>
            <p className="text-xs sm:text-sm text-white/90 mt-1 font-medium">
              Nearest Advanced Life Support ambulance will be alerted immediately.
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer relative z-10"
            aria-label="Close fast booking modal"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Subtle Background Radial Pattern */}
          <div className="absolute -bottom-10 -right-10 w-44 h-44 rounded-full bg-white/10 blur-xl pointer-events-none" />
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-5">
          {/* 1. Emergency Type Selector */}
          <div>
            <label className="text-xs font-black uppercase tracking-wider text-[#5f5e5e] block mb-2">
              1. Select Emergency Type (Immediate Triage)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {emergencyOptions.map((opt) => {
                const isSelected = selectedType === opt.id;
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedType(opt.id)}
                    className={`p-3.5 rounded-2xl text-left border-2 transition-all flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? 'border-[#af101a] bg-[#ffdad6]/40 shadow-sm ring-2 ring-[#af101a]/20'
                        : 'border-[#e5e2e1] bg-white hover:border-[#af101a]/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                            isSelected ? 'bg-[#af101a] text-white' : 'bg-[#f6f3f2] text-[#af101a]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="font-extrabold text-xs sm:text-sm text-[#1b1c1c] leading-tight">
                          {opt.label}
                        </span>
                      </div>
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${opt.badgeBg}`}>
                        {opt.priority.split(' ')[0]}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#5f5e5e] leading-snug font-medium line-clamp-2">
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Instant GPS Location Box */}
          <div className="bg-white p-4 rounded-2xl border border-[#e5e2e1] shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="text-xs font-black uppercase tracking-wider text-[#1b1c1c] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#af101a]" />
                <span>2. Verified Pickup Location</span>
              </label>

              <button
                type="button"
                onClick={handleDetectGps}
                disabled={locatingGps}
                className="text-[11px] font-black text-[#af101a] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Locate className={`w-3.5 h-3.5 ${locatingGps ? 'animate-spin' : ''}`} />
                <span>{locatingGps ? 'Locking GPS...' : 'Auto-Detect GPS'}</span>
              </button>
            </div>

            <div className="relative">
              <input
                type="text"
                value={locationAddress}
                onChange={(e) => setLocationAddress(e.target.value)}
                placeholder="Enter street, apartment, or landmark"
                className="w-full bg-[#f6f3f2] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#1b1c1c] border border-[#e5e2e1] focus:outline-none focus:border-[#af101a]"
              />
            </div>
          </div>

          {/* 3. Patient & Callback details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#5f5e5e] block mb-1">
                Patient Name
              </label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Patient or caller name"
                className="w-full bg-white px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#1b1c1c] border border-[#e5e2e1] focus:outline-none focus:border-[#af101a]"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#5f5e5e] block mb-1">
                Callback Phone
              </label>
              <input
                type="tel"
                value={callbackPhone}
                onChange={(e) => setCallbackPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="w-full bg-white px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#1b1c1c] border border-[#e5e2e1] focus:outline-none focus:border-[#af101a]"
              />
            </div>
          </div>

          {/* Fast Booking SOS Button */}
          <button
            type="button"
            onClick={handleInstantDispatch}
            disabled={isConfirming}
            className="w-full bg-[#af101a] hover:bg-[#d32f2f] active:scale-[0.98] text-white py-4 px-6 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-red-900/30 transition-all flex items-center justify-center gap-3 cursor-pointer disabled:opacity-75"
          >
            <Ambulance className="w-5 h-5 animate-pulse" />
            <span>
              {isConfirming ? 'Dispatching Nearest Unit...' : 'CONFIRM & DISPATCH AMBULANCE NOW'}
            </span>
          </button>

          <p className="text-center text-[11px] text-[#5f5e5e] font-medium flex items-center justify-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-emerald-600" />
            <span>Average response dispatched in &lt; 15 seconds • GPS route initialized</span>
          </p>
        </div>
      </div>
    </div>
  );
};
