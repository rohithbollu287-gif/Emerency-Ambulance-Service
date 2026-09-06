import React, { useState } from 'react';
import {
  Activity,
  Ambulance,
  CheckCircle2,
  MapPin,
  Clock,
  Filter,
  Navigation,
  ArrowRight,
  PhoneCall,
  Plus,
  Radio,
  X,
  Send,
  AlertCircle,
  LogOut,
  Crosshair,
  Gauge,
  Locate,
  Building2,
  Check,
  ChevronDown,
  RefreshCw,
  UserCheck,
  Shield,
} from 'lucide-react';
import { HOTLINK_IMAGES } from '../data';
import { EmergencyRequest, FleetUnit, ScreenType, AuthUser, AmbulanceStatus } from '../types';

interface AdminDashboardProps {
  requests: EmergencyRequest[];
  fleet: FleetUnit[];
  onNavigate: (screen: ScreenType) => void;
  onAssignUnit: (requestId: string) => void;
  onAddNewEmergency: (newReq: EmergencyRequest) => void;
  onUpdateAmbulanceStatus?: (
    requestId: string,
    newStatus: AmbulanceStatus,
    unitId?: string
  ) => void;
  currentUser?: AuthUser | null;
  onLogout?: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  requests,
  fleet,
  onNavigate,
  onAssignUnit,
  onAddNewEmergency,
  onUpdateAmbulanceStatus,
  currentUser,
  onLogout,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'critical' | 'standard'>('all');
  const [newDispatchModal, setNewDispatchModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newPriority, setNewPriority] = useState<'critical' | 'standard' | 'low_priority'>('critical');
  const [assignedToast, setAssignedToast] = useState<string | null>(null);

  // Status update modal state
  const [statusModalReq, setStatusModalReq] = useState<EmergencyRequest | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<AmbulanceStatus>('on_the_way');
  const [selectedUnit, setSelectedUnit] = useState<string>('Unit 402');

  // Interactive fleet status map for right sidebar
  const [fleetStatusMap, setFleetStatusMap] = useState<Record<string, { status: string; style: string }>>({
    '402': { status: 'Dispatched (On-the-Way)', style: 'bg-emerald-100 text-emerald-800' },
    '118': { status: 'Busy (En Route)', style: 'bg-[#ffdad6] text-[#af101a]' },
    '209': { status: 'Standby Bay Ready', style: 'bg-emerald-100 text-emerald-800' },
  });

  const AMBULANCE_STAGES: Array<{
    id: AmbulanceStatus;
    title: string;
    actionLabel: string;
    description: string;
    badgeLabel: string;
    badgeStyle: string;
  }> = [
    {
      id: 'requested',
      title: '1. Request Received',
      actionLabel: 'Mark Received',
      description: 'Incoming 911 call logged in triage queue',
      badgeLabel: 'Requested',
      badgeStyle: 'bg-amber-100 text-amber-800 border-amber-300',
    },
    {
      id: 'accepted',
      title: '2. Accept Request',
      actionLabel: 'Accept Request',
      description: 'Dispatcher accepted incident; coordinates verified',
      badgeLabel: 'Accepted',
      badgeStyle: 'bg-blue-100 text-blue-800 border-blue-300',
    },
    {
      id: 'assigned',
      title: '3. Assign the Ambulance',
      actionLabel: 'Assign Ambulance',
      description: 'Ambulance vehicle allocated with crew dispatched to bay',
      badgeLabel: 'Unit Assigned',
      badgeStyle: 'bg-purple-100 text-purple-800 border-purple-300',
    },
    {
      id: 'on_the_way',
      title: '4. On-the-Way',
      actionLabel: 'Mark On-the-Way',
      description: 'Ambulance en route with sirens & dual-band GPS live navigation',
      badgeLabel: 'On-the-Way 🚨',
      badgeStyle: 'bg-red-100 text-red-800 border-red-300 font-black',
    },
    {
      id: 'pickup_done',
      title: '5. Pick-up Done',
      actionLabel: 'Mark Pick-up Done',
      description: 'Patient boarded ambulance; paramedic stabilization underway',
      badgeLabel: 'Pick-up Done 🩺',
      badgeStyle: 'bg-emerald-100 text-emerald-800 border-emerald-300 font-black',
    },
    {
      id: 'at_hospital',
      title: '6. Arrived at Hospital',
      actionLabel: 'Hospital Arrival',
      description: 'Ambulance arrived at Emergency Trauma Center for handoff',
      badgeLabel: 'At Hospital 🏥',
      badgeStyle: 'bg-indigo-100 text-indigo-800 border-indigo-300',
    },
    {
      id: 'completed',
      title: '7. Trip Completed',
      actionLabel: 'Complete Trip',
      description: 'Patient transferred to ER staff; unit back on standby',
      badgeLabel: 'Completed ✓',
      badgeStyle: 'bg-gray-100 text-gray-800 border-gray-300',
    },
  ];

  const getNextStatus = (current?: AmbulanceStatus): AmbulanceStatus => {
    switch (current) {
      case 'requested':
        return 'accepted';
      case 'accepted':
        return 'assigned';
      case 'assigned':
        return 'on_the_way';
      case 'on_the_way':
        return 'pickup_done';
      case 'pickup_done':
        return 'at_hospital';
      case 'at_hospital':
        return 'completed';
      default:
        return 'accepted';
    }
  };

  const handleQuickNextStatus = (req: EmergencyRequest) => {
    const next = getNextStatus(req.ambulanceStatus || (req.assignedUnit ? 'assigned' : 'requested'));
    const unit = req.assignedUnit || 'Unit 402';
    if (onUpdateAmbulanceStatus) {
      onUpdateAmbulanceStatus(req.id, next, unit);
    } else {
      onAssignUnit(req.id);
    }

    const matchedStage = AMBULANCE_STAGES.find((s) => s.id === next);
    setAssignedToast(`Status updated to: "${matchedStage?.actionLabel || next}" for ${req.id}`);
    setTimeout(() => setAssignedToast(null), 3000);
  };

  const handleOpenStatusModal = (req: EmergencyRequest) => {
    setStatusModalReq(req);
    setSelectedStatus(req.ambulanceStatus || (req.assignedUnit ? 'assigned' : 'requested'));
    setSelectedUnit(req.assignedUnit || 'Unit 402');
  };

  const handleConfirmStatusModal = () => {
    if (!statusModalReq) return;
    if (onUpdateAmbulanceStatus) {
      onUpdateAmbulanceStatus(statusModalReq.id, selectedStatus, selectedUnit);
    }
    const matched = AMBULANCE_STAGES.find((s) => s.id === selectedStatus);
    setAssignedToast(
      `Ambulance status updated to: "${matched?.actionLabel || selectedStatus}" for ${statusModalReq.id} (${selectedUnit})`
    );
    setStatusModalReq(null);
    setTimeout(() => setAssignedToast(null), 3000);
  };

  const filteredRequests = requests.filter((req) => {
    if (filterType === 'all') return true;
    return req.status === filterType;
  });

  const handleAssignClick = (req: EmergencyRequest) => {
    onAssignUnit(req.id);
    setAssignedToast(`Unit 402 assigned to ${req.title} (${req.id})`);
    setTimeout(() => setAssignedToast(null), 3000);
  };

  const handleCreateEmergency = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newLocation.trim()) return;

    const newReq: EmergencyRequest = {
      id: `#DX-${Math.floor(9000 + Math.random() * 999)}`,
      patientName: 'Priority Citizen',
      callbackNumber: '+1 (555) 911-0011',
      emergencyType: newPriority === 'critical' ? 'cardiac' : 'respiratory',
      title: newTitle.trim(),
      location: newLocation.trim(),
      waitTime: '01:15',
      status: newPriority,
      priorityLevel: newPriority === 'critical' ? 1 : 2,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    onAddNewEmergency(newReq);
    setNewTitle('');
    setNewLocation('');
    setNewDispatchModal(false);
    setAssignedToast(`Emergency call ${newReq.id} logged in real-time queue`);
    setTimeout(() => setAssignedToast(null), 3000);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-36 md:pb-24">
      {/* Toast Notification */}
      {assignedToast && (
        <div className="fixed top-20 right-6 z-50 bg-[#1b1c1c] text-white px-5 py-3 rounded-2xl shadow-2xl text-xs font-bold flex items-center gap-2 border border-white/20">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{assignedToast}</span>
        </div>
      )}

      {/* Dispatcher Commander Header Banner */}
      <div className="bg-[#1b1c1c] text-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-white/10 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black uppercase tracking-wider">
              CAD Incident Command
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Sub-Meter Fleet GPS (Dual-Band GNSS)
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight uppercase text-white">
            {currentUser?.name || 'Chief Dispatcher Vance'} [{currentUser?.badgeId || 'DISPATCH-911'}]
          </h1>
          <p className="text-xs sm:text-sm text-white/70 font-medium">
            Command Post: <span className="text-white font-bold">{currentUser?.hospitalAffiliation || 'Metro Central Dispatch HQ (Sector 4)'}</span>.
            Real-time CAD triage queue and driver GPS beacons calibrated with sub-meter telemetry.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('driver-nav')}
            className="bg-[#af101a] hover:bg-[#d32f2f] text-white px-5 py-3 rounded-2xl text-xs font-black uppercase tracking-wider shadow-lg flex items-center gap-2 cursor-pointer transition-all active:scale-95"
          >
            <Navigation className="w-4 h-4" />
            <span>Driver Cockpit & HUD</span>
          </button>

          <button
            type="button"
            onClick={() => setNewDispatchModal(true)}
            className="bg-white/10 hover:bg-white/20 text-white px-4 py-3 rounded-2xl text-xs font-black uppercase tracking-wider border border-white/20 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#ffdad6]" />
            <span>Log Emergency</span>
          </button>

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="p-3 rounded-2xl bg-white/10 hover:bg-red-600/30 text-white/80 hover:text-white border border-white/20 transition-all cursor-pointer"
              title="Logout Dispatcher Session"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Dashboard Summary Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {/* Active Requests Card */}
        <div className="bg-[#d32f2f] text-white p-6 sm:p-8 rounded-2xl flex flex-col justify-between min-h-[180px] shadow-lg shadow-red-900/20">
          <div className="flex justify-between items-start">
            <span className="font-black uppercase tracking-tight text-sm text-white/90">
              Active Requests
            </span>
            <Activity className="w-6 h-6 opacity-75 animate-pulse" />
          </div>
          <div className="mt-4">
            <span className="text-6xl font-black tracking-tighter leading-none block">
              {requests.length < 10 ? `0${requests.length}` : requests.length}
            </span>
            <p className="text-white/80 text-xs mt-2 font-bold uppercase tracking-widest">
              +2 Since Last Hour
            </p>
          </div>
        </div>

        {/* Available Fleet Card */}
        <div className="bg-[#e5e2e1] text-[#1b1c1c] p-6 sm:p-8 rounded-2xl flex flex-col justify-between min-h-[180px]">
          <div className="flex justify-between items-start">
            <span className="font-black uppercase tracking-tight text-sm text-[#1b1c1c]">
              Available Fleet
            </span>
            <Ambulance className="w-6 h-6 text-[#0058a2]" />
          </div>
          <div className="mt-4">
            <span className="text-6xl font-black tracking-tighter leading-none block text-[#1b1c1c]">
              08
            </span>
            <p className="text-[#5f5e5e] text-xs mt-2 font-bold uppercase tracking-widest">
              Across 4 Zones
            </p>
          </div>
        </div>

        {/* Total Completed Card */}
        <div className="bg-[#f6f3f2] p-6 sm:p-8 rounded-2xl border border-[#e5e2e1] flex flex-col justify-between min-h-[180px]">
          <div className="flex justify-between items-start">
            <span className="text-[#5f5e5e] font-black uppercase tracking-tight text-sm">
              Completed Today
            </span>
            <CheckCircle2 className="w-6 h-6 text-[#5f5e5e]" />
          </div>
          <div className="mt-4">
            <span className="text-6xl font-black text-[#1b1c1c] tracking-tighter leading-none block">
              124
            </span>
            <p className="text-[#5f5e5e] text-xs mt-2 font-bold uppercase tracking-widest">
              Avg Response: 6.4m
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid: Emergency Queue & Fleet Management */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Emergency Dispatch Queue (Left 8 Cols) */}
        <section className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black tracking-tight uppercase text-[#1b1c1c]">
                Emergency Queue
              </h2>
              <p className="text-xs text-[#5f5e5e] font-bold uppercase tracking-wider">
                Real-Time Triage Priority Stream
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFilterType('all')}
                className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest transition-colors ${
                  filterType === 'all'
                    ? 'bg-[#1b1c1c] text-white'
                    : 'bg-[#e5e2e1] text-[#5f5e5e] hover:bg-[#dcd9d9]'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setFilterType('critical')}
                className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest transition-colors ${
                  filterType === 'critical'
                    ? 'bg-[#af101a] text-white'
                    : 'bg-[#ffdad6] text-[#af101a]'
                }`}
              >
                Critical
              </button>
              <span className="px-3 py-1 bg-[#eae7e7] rounded-full text-[10px] font-bold uppercase tracking-widest text-[#5f5e5e] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live Update
              </span>
            </div>
          </div>

          {/* Queue Items List */}
          <div className="space-y-4">
            {filteredRequests.map((req) => {
              const isCritical = req.status === 'critical';
              const isStandard = req.status === 'standard';
              const borderClass = isCritical
                ? 'border-l-4 border-[#af101a]'
                : isStandard
                ? 'border-l-4 border-[#0058a2]'
                : 'border-l-4 border-[#5f5e5e]';

              const badgeColor = isCritical
                ? 'bg-[#ffdad6] text-[#af101a]'
                : isStandard
                ? 'bg-[#d4e3ff] text-[#0058a2]'
                : 'bg-[#e5e2e1] text-[#5f5e5e]';

              const badgeLabel = isCritical
                ? 'Critical'
                : isStandard
                ? 'Standard'
                : 'Low Priority';

              return (
                <div
                  key={req.id}
                  className={`bg-white p-5 sm:p-6 rounded-2xl transition-all hover:shadow-xl hover:shadow-red-900/5 flex flex-col md:flex-row md:items-center justify-between gap-5 ${borderClass} border border-[#e5e2e1] shadow-sm`}
                >
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                      <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded ${badgeColor}`}>
                        {badgeLabel}
                      </span>
                      <span className="text-[#5f5e5e] font-bold text-xs uppercase tracking-widest">
                        ID: {req.id}
                      </span>

                      {/* Current Ambulance Status Badge */}
                      {(() => {
                        const currentStatus = req.ambulanceStatus || (req.assignedUnit ? 'assigned' : 'requested');
                        const stage = AMBULANCE_STAGES.find((s) => s.id === currentStatus) || AMBULANCE_STAGES[0];
                        return (
                          <span
                            className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md border ${stage.badgeStyle}`}
                          >
                            {stage.badgeLabel}
                          </span>
                        );
                      })()}

                      {req.assignedUnit && (
                        <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                          {req.assignedUnit} Assigned
                        </span>
                      )}
                    </div>

                    <h3 className="text-xl font-bold text-[#1b1c1c] tracking-tight">
                      {req.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5f5e5e]">
                      <p className="font-medium flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#af101a] shrink-0" />
                        <span>{req.location}</span>
                      </p>
                      <p className="font-medium flex items-center gap-1">
                        <UserCheck className="w-3.5 h-3.5 text-[#0058a2] shrink-0" />
                        <span>{req.patientName}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between md:justify-end gap-3 sm:gap-4 pt-3 md:pt-0 border-t md:border-t-0 border-[#f0eded]">
                    <div className="text-left md:text-right hidden lg:block">
                      <p className="text-[9px] font-black uppercase tracking-widest text-[#5f5e5e]">
                        {isCritical ? 'Wait Time' : 'Scheduled'}
                      </p>
                      <p
                        className={`text-base font-black tracking-tight ${
                          isCritical ? 'text-[#af101a]' : 'text-[#1b1c1c]'
                        }`}
                      >
                        {req.waitTime}
                      </p>
                    </div>

                    {/* Ambulance Status Controls */}
                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                      {/* One-Tap Quick Next Status Step Button */}
                      {(() => {
                        const currentStatus = req.ambulanceStatus || (req.assignedUnit ? 'assigned' : 'requested');
                        const nextStatus = getNextStatus(currentStatus);
                        const nextStage = AMBULANCE_STAGES.find((s) => s.id === nextStatus);
                        return (
                          <button
                            type="button"
                            onClick={() => handleQuickNextStatus(req)}
                            className="flex-1 sm:flex-initial bg-[#af101a] hover:bg-[#d32f2f] text-white px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md shadow-red-900/20 active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                            title={`Advance to: ${nextStage?.actionLabel || nextStatus}`}
                          >
                            <Ambulance className="w-3.5 h-3.5" />
                            <span>{nextStage?.actionLabel || 'Advance Status'}</span>
                          </button>
                        );
                      })()}

                      {/* Modal Launcher for Granular Status Selection */}
                      <button
                        type="button"
                        onClick={() => handleOpenStatusModal(req)}
                        className="bg-white hover:bg-[#f6f3f2] text-[#1b1c1c] border border-[#e5e2e1] px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer shadow-2xs"
                        title="Open full status update panel"
                      >
                        <span>Status</span>
                        <ChevronDown className="w-3 h-3 text-[#5f5e5e]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onNavigate('tracking')}
                        title="View Live Telemetry for this dispatch"
                        className="p-2 rounded-xl text-[#5f5e5e] hover:text-[#af101a] hover:bg-[#f6f3f2] transition-colors"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Fleet Status & Active Map (Right 4 Cols) */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black tracking-tight uppercase text-[#1b1c1c]">
              Fleet Status
            </h2>
            <button
              type="button"
              onClick={() => setNewDispatchModal(true)}
              className="p-1.5 text-[#5f5e5e] hover:text-[#af101a] hover:bg-white rounded-lg transition-colors"
              title="Add New Dispatch"
            >
              <Filter className="w-5 h-5" />
            </button>
          </div>

          {/* Unit Cards Container with Accurate Telemetry */}
          <div className="bg-[#f6f3f2] rounded-3xl overflow-hidden border border-[#e5e2e1] shadow-sm divide-y divide-[#e5e2e1]">
            {/* Unit 402 */}
            <div className="p-5 bg-white space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-black text-lg text-[#1b1c1c] tracking-tight flex items-center gap-2">
                    <span>UNIT 402</span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-mono font-black">
                      GPS ±1.8M
                    </span>
                  </h4>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#5f5e5e]">
                    Advanced Life Support • Rapid Triage
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-black uppercase tracking-widest">
                  Dispatched
                </span>
              </div>

              {/* Exact Coordinate Telemetry */}
              <div className="p-2.5 bg-[#f6f3f2] rounded-xl text-[11px] font-mono text-[#1b1c1c] flex flex-wrap items-center justify-between gap-2 border border-[#e5e2e1]">
                <div className="flex items-center gap-1.5">
                  <Crosshair className="w-3.5 h-3.5 text-[#af101a]" />
                  <span>37.77850° N, 122.41820° W</span>
                </div>
                <div className="flex items-center gap-2 text-[#5f5e5e] font-bold text-[10px]">
                  <span>Speed: 48 MPH</span>
                  <span>•</span>
                  <span>HDG: 42° NE</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1.5 text-[#5f5e5e]">
                  <MapPin className="w-3.5 h-3.5 text-[#0058a2]" />
                  <span className="text-xs font-bold">En Route to Metropolitan Way</span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('driver-nav')}
                  className="bg-[#af101a] hover:bg-[#d32f2f] text-white px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer shadow-sm"
                >
                  <Navigation className="w-3 h-3" />
                  <span>Driver HUD</span>
                </button>
              </div>
            </div>

            {/* Unit 118 (Busy en route) */}
            <div className="p-5 bg-white space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-black text-lg text-[#1b1c1c] tracking-tight flex items-center gap-2">
                    <span>UNIT 118</span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-mono font-black">
                      GPS ±2.1M
                    </span>
                  </h4>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#5f5e5e]">
                    Rapid Response Paramedic
                  </p>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ffdad6] text-[#af101a] text-[9px] font-black uppercase tracking-widest">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#af101a] animate-ping" />
                  Busy
                </div>
              </div>

              {/* Exact Coordinate Telemetry */}
              <div className="p-2.5 bg-[#f6f3f2] rounded-xl text-[11px] font-mono text-[#1b1c1c] flex flex-wrap items-center justify-between gap-2 border border-[#e5e2e1]">
                <div className="flex items-center gap-1.5">
                  <Crosshair className="w-3.5 h-3.5 text-[#0058a2]" />
                  <span>37.77210° N, 122.42130° W</span>
                </div>
                <div className="flex items-center gap-2 text-[#5f5e5e] font-bold text-[10px]">
                  <span>Speed: 38 MPH</span>
                  <span>•</span>
                  <span>HDG: 180° S</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5 text-[#af101a]" />
                    <span className="text-xs font-bold text-[#1b1c1c]">
                      En route: St. Jude's Trauma Bay
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-[#5f5e5e] italic">Est. 4m</span>
                </div>
                {/* Progress bar */}
                <div className="h-1.5 w-full bg-[#e5e2e1] rounded-full overflow-hidden">
                  <div className="h-full bg-[#af101a] w-2/3 rounded-full" />
                </div>
              </div>
            </div>

            {/* Unit 209 */}
            <div className="p-5 bg-white space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-black text-lg text-[#1b1c1c] tracking-tight flex items-center gap-2">
                    <span>UNIT 209</span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-mono font-black">
                      GPS ±1.5M
                    </span>
                  </h4>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#5f5e5e]">
                    Basic Life Support • Bay Standby
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-black uppercase tracking-widest">
                  Standby
                </span>
              </div>

              {/* Exact Coordinate Telemetry */}
              <div className="p-2.5 bg-[#f6f3f2] rounded-xl text-[11px] font-mono text-[#1b1c1c] flex flex-wrap items-center justify-between gap-2 border border-[#e5e2e1]">
                <div className="flex items-center gap-1.5">
                  <Crosshair className="w-3.5 h-3.5 text-emerald-600" />
                  <span>37.76940° N, 122.44680° W</span>
                </div>
                <div className="flex items-center gap-2 text-[#5f5e5e] font-bold text-[10px]">
                  <span>Speed: 0 MPH (Stationed)</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[#5f5e5e]">
                  <MapPin className="w-3.5 h-3.5 text-[#0058a2]" />
                  <span className="text-xs font-bold">West Sector Station Bay 2</span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('tracking')}
                  className="text-[#af101a] hover:text-[#d32f2f] text-[10px] font-black uppercase tracking-widest flex items-center gap-1 cursor-pointer"
                >
                  Map Radar <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          {/* Satellite Map View: Active Fleet */}
          <div className="h-64 rounded-3xl overflow-hidden relative shadow-md border border-[#e5e2e1]">
            <img
              src={HOTLINK_IMAGES.satelliteFleetMap}
              alt="Satellite map view of the city showing dispatch sectors"
              className="w-full h-full object-cover grayscale contrast-125"
            />
            <div className="absolute inset-0 bg-[#af101a]/5 pointer-events-none" />

            {/* Live Tracking Overlay Pins */}
            <div className="absolute top-1/2 left-1/3 flex items-center justify-center">
              <div className="w-4 h-4 bg-[#af101a] rounded-full border-2 border-white shadow-lg relative">
                <div className="absolute -inset-2 bg-[#af101a]/40 rounded-full animate-ping" />
              </div>
            </div>

            <div className="absolute top-1/4 right-1/4 w-4 h-4 bg-[#0058a2] rounded-full border-2 border-white shadow-lg" />
            <div className="absolute bottom-1/3 left-2/3 w-3.5 h-3.5 bg-emerald-600 rounded-full border-2 border-white shadow-lg" />

            <div className="absolute bottom-4 left-4 glass-panel p-2.5 rounded-xl border border-white/40 shadow-md">
              <p className="text-[9px] font-black uppercase tracking-widest text-[#1b1c1c] flex items-center gap-1">
                <Radio className="w-3 h-3 text-[#af101a] animate-pulse" /> Map View: Active Fleet
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Floating Action Button for Emergency Call / New Dispatch */}
      <button
        type="button"
        onClick={() => setNewDispatchModal(true)}
        className="fixed right-6 sm:right-8 bottom-24 md:bottom-10 bg-[#af101a] hover:bg-[#d32f2f] text-white w-14 h-14 rounded-full flex items-center justify-center shadow-2xl shadow-red-900/40 hover:scale-105 active:scale-95 transition-all z-40 cursor-pointer"
        aria-label="Add New Emergency Call"
      >
        <PhoneCall className="w-6 h-6" />
      </button>

      {/* Modal: Add New Emergency Incident */}
      {newDispatchModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-[#e5e2e1]">
            <div className="flex justify-between items-center pb-3 border-b border-[#e5e2e1] mb-5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#ffdad6] text-[#af101a] flex items-center justify-center">
                  <PhoneCall className="w-4 h-4" />
                </div>
                <h3 className="text-lg font-black uppercase tracking-tight text-[#1b1c1c]">
                  Log Emergency Call
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setNewDispatchModal(false)}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleCreateEmergency} className="space-y-4">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-[#5f5e5e] mb-1.5">
                  Chief Complaint / Title
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Acute Allergic Anaphylaxis"
                  className="w-full bg-[#f6f3f2] p-3.5 rounded-xl text-xs font-semibold outline-none border border-[#e5e2e1]"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-[#5f5e5e] mb-1.5">
                  Incident Address
                </label>
                <input
                  type="text"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="e.g. 104 Willow Lane, Sector 3"
                  className="w-full bg-[#f6f3f2] p-3.5 rounded-xl text-xs font-semibold outline-none border border-[#e5e2e1]"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-[#5f5e5e] mb-1.5">
                  Priority Classification
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewPriority('critical')}
                    className={`py-2 px-3 rounded-xl text-xs font-black uppercase tracking-wider ${
                      newPriority === 'critical'
                        ? 'bg-[#af101a] text-white'
                        : 'bg-[#f6f3f2] text-[#5f5e5e]'
                    }`}
                  >
                    Critical
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewPriority('standard')}
                    className={`py-2 px-3 rounded-xl text-xs font-black uppercase tracking-wider ${
                      newPriority === 'standard'
                        ? 'bg-[#0058a2] text-white'
                        : 'bg-[#f6f3f2] text-[#5f5e5e]'
                    }`}
                  >
                    Standard
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewPriority('low_priority')}
                    className={`py-2 px-3 rounded-xl text-xs font-black uppercase tracking-wider ${
                      newPriority === 'low_priority'
                        ? 'bg-[#5f5e5e] text-white'
                        : 'bg-[#f6f3f2] text-[#5f5e5e]'
                    }`}
                  >
                    Low Priority
                  </button>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setNewDispatchModal(false)}
                  className="flex-1 py-3.5 bg-[#f0eded] rounded-xl text-xs font-bold uppercase text-[#5f5e5e]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3.5 bg-[#af101a] hover:bg-[#d32f2f] text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-md shadow-red-900/20 flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" /> Dispatch Incident
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Update Ambulance & Incident Status */}
      {statusModalReq && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl p-5 sm:p-7 max-w-xl w-full shadow-2xl border border-[#e5e2e1] max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex justify-between items-start pb-4 border-b border-[#e5e2e1]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#af101a] text-white flex items-center justify-center shadow-md">
                  <Ambulance className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-red-100 text-[#af101a]">
                      CAD Unit Control
                    </span>
                    <span className="text-xs font-mono font-bold text-[#5f5e5e]">
                      {statusModalReq.id}
                    </span>
                  </div>
                  <h3 className="text-lg font-black uppercase tracking-tight text-[#1b1c1c] mt-0.5">
                    Update Ambulance Status
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStatusModalReq(null)}
                className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Request Summary Banner */}
            <div className="my-4 p-3.5 rounded-2xl bg-[#f6f3f2] border border-[#e5e2e1] text-xs space-y-1">
              <div className="flex items-center justify-between font-bold">
                <span className="text-[#1b1c1c] font-black">{statusModalReq.title}</span>
                <span className="text-[#af101a] font-black uppercase tracking-wider text-[10px]">
                  {statusModalReq.status.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center gap-4 text-[#5f5e5e] text-[11px]">
                <span>Patient: <strong>{statusModalReq.patientName}</strong></span>
                <span>•</span>
                <span className="truncate">Location: <strong>{statusModalReq.location}</strong></span>
              </div>
            </div>

            {/* Scrollable Status Selector */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {/* Unit Assignment Selector */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-[#5f5e5e] mb-1.5">
                  Assign Ambulance Unit
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'Unit 402', desc: 'ALS • Dual-Band GPS', eta: '4 min' },
                    { id: 'Unit 118', desc: 'RRP • Paramedic Fast', eta: '6 min' },
                    { id: 'Unit 209', desc: 'BLS • Standby Bay', eta: '8 min' },
                  ].map((unit) => (
                    <button
                      key={unit.id}
                      type="button"
                      onClick={() => setSelectedUnit(unit.id)}
                      className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                        selectedUnit === unit.id
                          ? 'bg-[#1b1c1c] text-white border-black shadow-sm'
                          : 'bg-[#f6f3f2] hover:bg-[#e5e2e1] text-[#1b1c1c] border-[#e5e2e1]'
                      }`}
                    >
                      <div className="font-black text-xs">{unit.id}</div>
                      <div className="text-[10px] opacity-75">{unit.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Status Options Grid */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-[#5f5e5e] mb-1.5">
                  Select New Operational Status
                </label>
                <div className="space-y-2">
                  {AMBULANCE_STAGES.map((stage) => {
                    const isSelected = selectedStatus === stage.id;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => setSelectedStatus(stage.id)}
                        className={`w-full p-3 rounded-2xl border text-left flex items-start justify-between gap-3 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-red-50/70 border-[#af101a] shadow-xs'
                            : 'bg-white hover:bg-[#fcf9f8] border-[#e5e2e1]'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-black text-xs text-[#1b1c1c]">
                              {stage.title}
                            </span>
                            <span
                              className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md border ${stage.badgeStyle}`}
                            >
                              {stage.badgeLabel}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#5f5e5e] leading-snug">
                            {stage.description}
                          </p>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                            isSelected
                              ? 'border-[#af101a] bg-[#af101a] text-white'
                              : 'border-[#cccac9] bg-white'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Modal Actions Footer */}
            <div className="pt-4 border-t border-[#e5e2e1] mt-4 flex gap-3">
              <button
                type="button"
                onClick={() => setStatusModalReq(null)}
                className="flex-1 py-3 bg-[#f0eded] hover:bg-[#e5e2e1] rounded-xl text-xs font-black uppercase tracking-wider text-[#5f5e5e] cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmStatusModal}
                className="flex-1 py-3 bg-[#af101a] hover:bg-[#d32f2f] text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-md shadow-red-900/20 flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95"
              >
                <Check className="w-4 h-4" />
                <span>Confirm Status Update</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
