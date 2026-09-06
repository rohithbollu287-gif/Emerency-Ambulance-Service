import React, { useState } from 'react';
import {
  Ambulance,
  ShieldAlert,
  Radio,
  LayoutDashboard,
  Send,
  Zap,
  User,
  LogIn,
  LogOut,
  ChevronDown,
  Droplet,
  HeartPulse,
} from 'lucide-react';
import { ScreenType, AuthUser } from '../types';
import { UserProfileModal } from './UserProfileModal';

interface NavbarProps {
  currentScreen: ScreenType;
  onNavigate: (screen: ScreenType) => void;
  activeRequestsCount: number;
  currentUser?: AuthUser | null;
  onLogout?: () => void;
  onUpdateUser?: (updated: AuthUser) => void;
  onOpenFastBooking?: () => void;
  isProfileModalOpen?: boolean;
  onOpenProfileModal?: () => void;
  onCloseProfileModal?: () => void;
  isDirectEntryMode?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentScreen,
  onNavigate,
  activeRequestsCount,
  currentUser,
  onLogout,
  onUpdateUser,
  onOpenFastBooking,
  isProfileModalOpen,
  onOpenProfileModal,
  onCloseProfileModal,
  isDirectEntryMode = false,
}) => {
  const [internalProfileOpen, setInternalProfileOpen] = useState(false);
  const modalOpen = isProfileModalOpen !== undefined ? isProfileModalOpen : internalProfileOpen;
  const handleOpenModal = onOpenProfileModal || (() => setInternalProfileOpen(true));
  const handleCloseModal = onCloseProfileModal || (() => setInternalProfileOpen(false));

  return (
    <>
      <header className="w-full sticky top-0 z-40 bg-[#fcf9f8]/95 backdrop-blur-md border-b border-[#e5e2e1]/60">
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 max-w-7xl mx-auto">
          {/* Brand Logo */}
          <button
            onClick={() => {
              if (!currentUser) onNavigate('login');
              else if (currentUser.role === 'admin') onNavigate('admin');
              else onNavigate('user');
            }}
            className="flex items-center gap-3 text-left group focus:outline-none cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#af101a] flex items-center justify-center text-white group-hover:scale-105 transition-transform shadow-md shadow-red-950/20">
              <Ambulance className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#af101a] block leading-none">
                Emergency Dispatch
              </span>
              <span className="text-lg font-black tracking-tight text-[#1b1c1c] uppercase block leading-tight">
                RapidPulse
              </span>
            </div>
          </button>

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 bg-[#f6f3f2] p-1 rounded-xl border border-[#e5e2e1]/70">
            {currentUser?.role === 'user' && (
              <>
                <button
                  onClick={() => onNavigate('user')}
                  className={`px-3 py-1.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
                    currentScreen === 'user'
                      ? 'text-[#af101a] bg-white shadow-xs font-black'
                      : 'text-[#5f5e5e] hover:text-[#af101a] hover:bg-[#fcf9f8]'
                  }`}
                >
                  My Patient Portal
                </button>

                <button
                  onClick={() => onNavigate('request')}
                  className={`px-3 py-1.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                    currentScreen === 'request'
                      ? 'text-[#af101a] bg-white shadow-xs font-black'
                      : 'text-[#5f5e5e] hover:text-[#af101a] hover:bg-[#fcf9f8]'
                  }`}
                >
                  <Send className="w-3.5 h-3.5 text-[#af101a]" />
                  Request Ambulance
                </button>

                <button
                  onClick={() => onNavigate('tracking')}
                  className={`px-3 py-1.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                    currentScreen === 'tracking'
                      ? 'text-[#af101a] bg-white shadow-xs font-black'
                      : 'text-[#5f5e5e] hover:text-[#af101a] hover:bg-[#fcf9f8]'
                  }`}
                >
                  <Radio className="w-3.5 h-3.5 text-[#af101a] animate-pulse" />
                  Live GPS Tracker
                </button>
              </>
            )}

            {currentUser?.role === 'admin' && (
              <>
                <button
                  onClick={() => onNavigate('admin')}
                  className={`px-3 py-1.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                    currentScreen === 'admin'
                      ? 'text-[#af101a] bg-white shadow-xs font-black'
                      : 'text-[#5f5e5e] hover:text-[#af101a] hover:bg-[#fcf9f8]'
                  }`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-[#af101a]" />
                  CAD Command
                  {activeRequestsCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-[#af101a] text-white">
                      {activeRequestsCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => onNavigate('driver-nav')}
                  className={`px-3 py-1.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                    currentScreen === 'driver-nav'
                      ? 'text-[#af101a] bg-white shadow-xs font-black'
                      : 'text-[#5f5e5e] hover:text-[#af101a] hover:bg-[#fcf9f8]'
                  }`}
                >
                  <Ambulance className="w-3.5 h-3.5 text-[#af101a]" />
                  Driver Cockpit
                </button>

                <button
                  onClick={() => onNavigate('tracking')}
                  className={`px-3 py-1.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                    currentScreen === 'tracking'
                      ? 'text-[#af101a] bg-white shadow-xs font-black'
                      : 'text-[#5f5e5e] hover:text-[#af101a] hover:bg-[#fcf9f8]'
                  }`}
                >
                  <Radio className="w-3.5 h-3.5 text-[#af101a] animate-pulse" />
                  Fleet Radar
                </button>
              </>
            )}

            {!currentUser && (
              <>
                <button
                  onClick={() => onNavigate('login')}
                  className={`px-3 py-1.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
                    currentScreen === 'login'
                      ? 'text-[#af101a] bg-white shadow-xs font-black'
                      : 'text-[#5f5e5e] hover:text-[#af101a] hover:bg-[#fcf9f8]'
                  }`}
                >
                  Login Portal
                </button>

                <button
                  onClick={() => onNavigate('tracking')}
                  className={`px-3 py-1.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                    currentScreen === 'tracking'
                      ? 'text-[#af101a] bg-white shadow-xs font-black'
                      : 'text-[#5f5e5e] hover:text-[#af101a] hover:bg-[#fcf9f8]'
                  }`}
                >
                  <Radio className="w-3.5 h-3.5 text-[#af101a] animate-pulse" />
                  Live Map
                </button>
              </>
            )}
          </nav>

          {/* Action Controls & Upper-Corner User Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Fast Booking 1-Tap SOS Button */}
            <button
              type="button"
              onClick={onOpenFastBooking}
              className="bg-[#af101a] hover:bg-[#d32f2f] active:scale-95 text-white px-3 sm:px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider shadow-md shadow-red-900/20 transition-all flex items-center gap-1.5 cursor-pointer"
              title="Instant 1-Tap Ambulance Dispatch"
            >
              <Zap className="w-3.5 h-3.5 fill-current text-white animate-pulse" />
              <span className="hidden xs:inline">Fast Booking</span>
              <span className="xs:hidden">SOS</span>
            </button>

            {/* UPPER-CORNER USER PROFILE (The requested profile view) */}
            {currentUser ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={handleOpenModal}
                  className={`p-1.5 sm:px-3 sm:py-1.5 rounded-2xl text-xs transition-all flex items-center gap-2 sm:gap-2.5 cursor-pointer border shadow-xs hover:shadow-md ${
                    currentUser.role === 'admin'
                      ? 'bg-[#1b1c1c] text-white border-black hover:bg-black'
                      : 'bg-white text-[#1b1c1c] border-[#e5e2e1] hover:border-[#af101a]'
                  }`}
                  title="Click to view detailed user profile"
                >
                  {/* User Avatar with status dot */}
                  <div className="relative shrink-0">
                    <div
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center font-black text-xs shadow-inner ${
                        currentUser.role === 'admin'
                          ? 'bg-gradient-to-br from-red-600 to-red-900 text-white'
                          : 'bg-gradient-to-br from-[#af101a] to-red-800 text-white'
                      }`}
                    >
                      {currentUser.avatar ? (
                        <img
                          src={currentUser.avatar}
                          alt={currentUser.name}
                          className="w-full h-full object-cover rounded-xl"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        currentUser.name.charAt(0)
                      )}
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                  </div>

                  {/* Profile Details in Upper Corner */}
                  <div className="text-left hidden sm:block">
                    <div className="flex items-center gap-1.5">
                      <span className="font-black text-xs tracking-tight truncate max-w-[120px]">
                        {currentUser.name}
                      </span>
                      {currentUser.role === 'user' ? (
                        /* Blood Group and Age Pill */
                        <span className="px-1.5 py-0.2 rounded bg-red-100 text-[#af101a] font-black text-[10px] flex items-center gap-0.5">
                          <Droplet className="w-2.5 h-2.5 fill-current" />
                          {currentUser.bloodGroup || 'O+'}
                        </span>
                      ) : (
                        /* Admin Badge */
                        <span className="px-1.5 py-0.2 rounded bg-red-900/60 text-white font-mono text-[9px]">
                          CAD
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 text-[10px] text-[#5f5e5e]">
                      {currentUser.role === 'user' ? (
                        <span>
                          {currentUser.age || 34} yrs •{' '}
                          <span className="text-[#af101a] font-bold">Medical Profile</span>
                        </span>
                      ) : (
                        <span className="text-white/70">
                          {currentUser.age || 42} yrs • Dispatcher
                        </span>
                      )}
                    </div>
                  </div>

                  <ChevronDown className="w-3.5 h-3.5 text-[#5f5e5e] shrink-0" />
                </button>
              </div>
            ) : (
              /* If Not Logged In */
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-sm flex items-center gap-1.5 cursor-pointer ${
                  currentScreen === 'login'
                    ? 'bg-[#1b1c1c] text-white'
                    : 'bg-[#f6f3f2] hover:bg-[#e5e2e1] text-[#1b1c1c] border border-[#e5e2e1]'
                }`}
              >
                <LogIn className="w-3.5 h-3.5 text-[#af101a]" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Interactive Upper-Corner Profile Details Modal / Popover */}
      {currentUser && (
        <UserProfileModal
          isOpen={modalOpen}
          onClose={handleCloseModal}
          currentUser={currentUser}
          onUpdateUser={onUpdateUser}
          onLogout={onLogout}
          onNavigateToPortal={() => onNavigate(currentUser.role === 'admin' ? 'admin' : 'user')}
          isDirectEntryMode={isDirectEntryMode}
        />
      )}
    </>
  );
};
