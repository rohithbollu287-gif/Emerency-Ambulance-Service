import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { HomeScreen } from './components/HomeScreen';
import { RequestScreen } from './components/RequestScreen';
import { TrackingScreen } from './components/TrackingScreen';
import { AdminDashboard } from './components/AdminDashboard';
import { LoginScreen } from './components/LoginScreen';
import { UserPortal } from './components/UserPortal';
import { DriverNavView } from './components/DriverNavView';
import { FastBookingModal } from './components/FastBookingModal';
import { INITIAL_REQUESTS, INITIAL_FLEET, INITIAL_ACTIVE_DISPATCH } from './data';
import { ScreenType, EmergencyRequest, ActiveDispatchState, AuthUser, NavigationCoordinate, AmbulanceStatus } from './types';
import { Eye, Ambulance, Send, Radio, LayoutDashboard, User, Zap, ShieldAlert, Compass } from 'lucide-react';

export default function App() {
  // When opened for the first time, first show the Login page
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('login');

  const [requests, setRequests] = useState<EmergencyRequest[]>(INITIAL_REQUESTS);
  const [fleet, setFleet] = useState(INITIAL_FLEET);
  const [activeDispatch, setActiveDispatch] = useState<ActiveDispatchState>(INITIAL_ACTIVE_DISPATCH);
  const [isFastBookingOpen, setIsFastBookingOpen] = useState(false);

  // Directly show to enter Profile Details after Login
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isDirectEntryMode, setIsDirectEntryMode] = useState(false);

  const handleSubmitNewRequest = (
    newReqData: Omit<EmergencyRequest, 'id' | 'waitTime' | 'timestamp'>
  ) => {
    const newId = `#DX-${Math.floor(9000 + Math.random() * 999)}`;
    const newRequest: EmergencyRequest = {
      ...newReqData,
      id: newId,
      waitTime: '00:35',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      assignedUnit: 'Unit 402',
    };

    setRequests((prev) => [newRequest, ...prev]);

    // Update active telemetry state with new incident info
    setActiveDispatch((prev) => ({
      ...prev,
      dispatchId: `${Math.floor(900 + Math.random() * 99)}-ALPHA`,
      patientName: newReqData.patientName,
      location: newReqData.location,
      emergencyLevel: newReqData.status === 'critical' ? 'CRITICAL (L1)' : 'STANDARD (L2)',
      etaSeconds: 252, // 4m 12s
      distanceMiles: 1.4,
      step: 'on_the_way',
    }));
  };

  const handleFastBooking = (
    reqData: Omit<EmergencyRequest, 'id' | 'waitTime' | 'timestamp'>
  ) => {
    handleSubmitNewRequest(reqData);
    setCurrentScreen('tracking');
  };

  const handleAssignUnit = (requestId: string) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, assignedUnit: 'Unit 402', ambulanceStatus: 'assigned' }
          : r
      )
    );
  };

  const handleUpdateAmbulanceStatus = (
    requestId: string,
    newStatus: AmbulanceStatus,
    unitId?: string
  ) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              ambulanceStatus: newStatus,
              assignedUnit: unitId || r.assignedUnit || 'Unit 402',
            }
          : r
      )
    );

    // Sync active dispatch telemetry
    setActiveDispatch((prev) => {
      let newEta = prev.etaSeconds;
      if (newStatus === 'pickup_done') newEta = 120;
      else if (newStatus === 'at_hospital' || newStatus === 'completed') newEta = 0;
      else if (newStatus === 'on_the_way') newEta = 252;
      else if (newStatus === 'assigned') newEta = 360;

      return {
        ...prev,
        step: newStatus,
        unitId: unitId ? unitId.replace('Unit ', '') : prev.unitId,
        unitCode: unitId ? `MED-${unitId.replace('Unit ', '')}-DELTA` : prev.unitCode,
        etaSeconds: newEta,
      };
    });
  };

  const handleAddNewEmergency = (newReq: EmergencyRequest) => {
    setRequests((prev) => [newReq, ...prev]);
  };

  // Re-direct to User page or Admin page according to the logged in person
  // Defaultly after the Login directly show to enter Profile Details
  const handleLogin = (user: AuthUser) => {
    setCurrentUser(user);
    if (user.role === 'admin') {
      setCurrentScreen('admin');
    } else {
      setCurrentScreen('user');
    }
    // Directly show profile modal in entry mode
    setIsDirectEntryMode(true);
    setIsProfileModalOpen(true);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsProfileModalOpen(false);
    setIsDirectEntryMode(false);
    setCurrentScreen('login');
  };

  // Provide accurate location updates to user and driver
  const handleUpdateUserCoords = (coords: NavigationCoordinate) => {
    setActiveDispatch((prev) => ({
      ...prev,
      patientCoords: coords,
      location: coords.address || `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`,
    }));
  };

  const handleUpdateDriverCoords = (coords: NavigationCoordinate) => {
    setActiveDispatch((prev) => ({
      ...prev,
      ambulanceCoords: coords,
    }));
  };

  return (
    <div className="min-h-screen bg-[#fcf9f8] text-[#1b1c1c] flex flex-col selection:bg-[#ffdad6] selection:text-[#410003] font-['Inter',sans-serif]">
      {/* Interactive Top Screen Switcher Bar for Effortless Navigation */}
      <div className="bg-[#1b1c1c] text-white py-2 px-3 sm:px-6 flex items-center justify-between text-xs z-50 border-b border-white/10">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto py-0.5 scrollbar-none">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#e5e2e1]/70 flex items-center gap-1 shrink-0 mr-1">
            <Eye className="w-3.5 h-3.5 text-[#ffdad6]" /> Screens:
          </span>

          <button
            onClick={() => setCurrentScreen('login')}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              currentScreen === 'login'
                ? 'bg-[#af101a] text-white shadow-sm'
                : 'bg-white/10 hover:bg-white/20 text-[#e5e2e1]'
            }`}
          >
            <User className="w-3 h-3 text-[#ffdad6]" />
            <span>Login Page</span>
          </button>

          <button
            onClick={() => setCurrentScreen('user')}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              currentScreen === 'user'
                ? 'bg-[#af101a] text-white shadow-sm'
                : 'bg-white/10 hover:bg-white/20 text-[#e5e2e1]'
            }`}
          >
            <User className="w-3 h-3 text-emerald-300" />
            <span>User Page</span>
          </button>

          <button
            onClick={() => setCurrentScreen('admin')}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              currentScreen === 'admin'
                ? 'bg-[#af101a] text-white shadow-sm'
                : 'bg-white/10 hover:bg-white/20 text-[#e5e2e1]'
            }`}
          >
            <LayoutDashboard className="w-3 h-3" />
            <span>Admin Page</span>
          </button>

          <button
            onClick={() => setCurrentScreen('driver-nav')}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              currentScreen === 'driver-nav'
                ? 'bg-[#af101a] text-white shadow-sm'
                : 'bg-white/10 hover:bg-white/20 text-[#e5e2e1]'
            }`}
          >
            <Ambulance className="w-3 h-3 text-amber-300" />
            <span>Driver GPS HUD</span>
          </button>

          <button
            onClick={() => setCurrentScreen('tracking')}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              currentScreen === 'tracking'
                ? 'bg-[#af101a] text-white shadow-sm'
                : 'bg-white/10 hover:bg-white/20 text-[#e5e2e1]'
            }`}
          >
            <Radio className="w-3 h-3 text-[#ffdad6] animate-pulse" />
            <span>Live Map</span>
          </button>

          <button
            onClick={() => setCurrentScreen('request')}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              currentScreen === 'request'
                ? 'bg-[#af101a] text-white shadow-sm'
                : 'bg-white/10 hover:bg-white/20 text-[#e5e2e1]'
            }`}
          >
            <Send className="w-3 h-3" />
            <span>Request Form</span>
          </button>

          {/* Direct 1-Tap Fast Booking Shortcut */}
          <button
            onClick={() => setIsFastBookingOpen(true)}
            className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-emerald-600 hover:bg-emerald-500 text-white transition-all shrink-0 flex items-center gap-1 cursor-pointer shadow-sm"
          >
            <Zap className="w-3 h-3 fill-current animate-pulse text-white" />
            <span>Fast Booking SOS</span>
          </button>
        </div>

        <div className="hidden lg:flex items-center gap-2 text-[10px] font-bold text-[#e5e2e1]/75 shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>
            {currentUser ? `Active: ${currentUser.role.toUpperCase()} (${currentUser.name})` : 'First-Time Session (Login First)'}
          </span>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <Navbar
        currentScreen={currentScreen}
        onNavigate={setCurrentScreen}
        activeRequestsCount={requests.length}
        currentUser={currentUser}
        onLogout={handleLogout}
        onUpdateUser={setCurrentUser}
        onOpenFastBooking={() => setIsFastBookingOpen(true)}
        isProfileModalOpen={isProfileModalOpen}
        onOpenProfileModal={() => {
          setIsDirectEntryMode(false);
          setIsProfileModalOpen(true);
        }}
        onCloseProfileModal={() => {
          setIsProfileModalOpen(false);
          setIsDirectEntryMode(false);
        }}
        isDirectEntryMode={isDirectEntryMode}
      />

      {/* Screen Routing */}
      <div className="flex-1 w-full">
        {/* First-time and on-demand Login Screen */}
        {currentScreen === 'login' && (
          <LoginScreen
            currentUser={currentUser}
            onLogin={handleLogin}
            onLogout={handleLogout}
            onNavigate={setCurrentScreen}
            onOpenFastBooking={() => setIsFastBookingOpen(true)}
          />
        )}

        {/* Dedicated User Page for citizen patient with High Accuracy GPS */}
        {currentScreen === 'user' && (
          <UserPortal
            currentUser={
              currentUser || {
                id: 'user-001',
                name: 'Rohit Bollu',
                emailOrPhone: '+1 (555) 728-1920',
                role: 'user',
                age: 34,
                bloodGroup: 'O+',
                diseases: [
                  'Blood Sugar (Type 2 Diabetes)',
                  'Cancer History (Remission)',
                  'Hypertension',
                ],
                allergies: ['Penicillin', 'Peanuts'],
                emergencyContact: {
                  name: 'Priya Bollu',
                  relation: 'Spouse',
                  phone: '+1 (555) 982-4411',
                },
              }
            }
            activeDispatch={activeDispatch}
            userRequests={requests.filter((r) => r.patientName.includes('Rohit') || r.id === '#DX-9142')}
            onNavigate={setCurrentScreen}
            onLogout={handleLogout}
            onOpenFastBooking={() => setIsFastBookingOpen(true)}
            onUpdateUserCoords={handleUpdateUserCoords}
          />
        )}

        {/* Dedicated Admin Page for emergency dispatchers */}
        {currentScreen === 'admin' && (
          <AdminDashboard
            requests={requests}
            fleet={fleet}
            onNavigate={setCurrentScreen}
            onAssignUnit={handleAssignUnit}
            onAddNewEmergency={handleAddNewEmergency}
            onUpdateAmbulanceStatus={handleUpdateAmbulanceStatus}
            currentUser={currentUser}
            onLogout={handleLogout}
          />
        )}

        {/* Dedicated Driver GPS Navigation Cockpit with Sub-meter telemetry */}
        {currentScreen === 'driver-nav' && (
          <DriverNavView
            activeDispatch={activeDispatch}
            onNavigate={setCurrentScreen}
            onUpdateDriverCoords={handleUpdateDriverCoords}
          />
        )}

        {/* Fallback Home Screen */}
        {currentScreen === 'home' && (
          currentUser?.role === 'admin' ? (
            <AdminDashboard
              requests={requests}
              fleet={fleet}
              onNavigate={setCurrentScreen}
              onAssignUnit={handleAssignUnit}
              onAddNewEmergency={handleAddNewEmergency}
              onUpdateAmbulanceStatus={handleUpdateAmbulanceStatus}
              currentUser={currentUser}
              onLogout={handleLogout}
            />
          ) : currentUser?.role === 'user' ? (
            <UserPortal
              currentUser={currentUser}
              activeDispatch={activeDispatch}
              userRequests={requests}
              onNavigate={setCurrentScreen}
              onLogout={handleLogout}
              onOpenFastBooking={() => setIsFastBookingOpen(true)}
              onUpdateUserCoords={handleUpdateUserCoords}
            />
          ) : (
            <LoginScreen
              currentUser={currentUser}
              onLogin={handleLogin}
              onLogout={handleLogout}
              onNavigate={setCurrentScreen}
              onOpenFastBooking={() => setIsFastBookingOpen(true)}
            />
          )
        )}

        {currentScreen === 'request' && (
          <RequestScreen
            onNavigate={setCurrentScreen}
            onSubmitNewRequest={handleSubmitNewRequest}
            onOpenFastBooking={() => setIsFastBookingOpen(true)}
          />
        )}

        {currentScreen === 'tracking' && (
          <TrackingScreen
            activeDispatch={activeDispatch}
            onNavigate={setCurrentScreen}
          />
        )}
      </div>

      {/* Fast 1-Tap Booking Modal */}
      <FastBookingModal
        isOpen={isFastBookingOpen}
        onClose={() => setIsFastBookingOpen(false)}
        onFastBook={handleFastBooking}
        defaultUserName={currentUser?.name || 'Rohit Bollu'}
        defaultUserPhone={currentUser?.emailOrPhone || '+1 (555) 728-1920'}
      />

      {/* Mobile Bottom Navigation */}
      <BottomNav
        currentScreen={currentScreen}
        onNavigate={setCurrentScreen}
        onOpenFastBooking={() => setIsFastBookingOpen(true)}
        currentUser={currentUser}
      />
    </div>
  );
}
