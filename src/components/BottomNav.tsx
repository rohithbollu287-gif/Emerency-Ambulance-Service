import React from 'react';
import { Home, Ambulance, Radio, SlidersHorizontal, User, Zap, LogIn } from 'lucide-react';
import { ScreenType, AuthUser } from '../types';

interface BottomNavProps {
  currentScreen: ScreenType;
  onNavigate: (screen: ScreenType) => void;
  onOpenFastBooking?: () => void;
  currentUser?: AuthUser | null;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentScreen,
  onNavigate,
  onOpenFastBooking,
  currentUser,
}) => {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 w-full z-50">
      <div className="flex justify-around items-center px-3 pb-3 pt-1.5 bg-[#fcf9f8]/95 backdrop-blur-xl border-t border-[#e5e2e1] shadow-[0_-4px_24px_rgba(0,0,0,0.08)]">
        {/* User Portal / Home */}
        <button
          onClick={() => {
            if (!currentUser) onNavigate('login');
            else if (currentUser.role === 'admin') onNavigate('admin');
            else onNavigate('user');
          }}
          className={`flex flex-col items-center justify-center p-1.5 transition-transform active:scale-95 cursor-pointer ${
            currentScreen === 'user' || currentScreen === 'home' ? 'text-[#af101a]' : 'text-[#5f5e5e]'
          }`}
          aria-label="Portal"
        >
          <User className="w-5 h-5" />
          <span className="text-[9px] font-bold uppercase tracking-wider mt-0.5">
            {currentUser?.role === 'admin' ? 'CAD' : 'User'}
          </span>
        </button>

        {/* Live Map Tracking */}
        <button
          onClick={() => onNavigate('tracking')}
          className={`flex flex-col items-center justify-center p-1.5 transition-transform active:scale-95 cursor-pointer ${
            currentScreen === 'tracking' ? 'text-[#af101a]' : 'text-[#5f5e5e]'
          }`}
          aria-label="Live Map Tracking"
        >
          <Radio className={`w-5 h-5 ${currentScreen === 'tracking' ? 'animate-pulse' : ''}`} />
          <span className="text-[9px] font-bold uppercase tracking-wider mt-0.5">Live Map</span>
        </button>

        {/* Central Fast Booking SOS Button */}
        <button
          onClick={() => {
            if (onOpenFastBooking) onOpenFastBooking();
            else onNavigate('request');
          }}
          className="flex flex-col items-center justify-center bg-[#af101a] text-white rounded-full p-3.5 mb-5 shadow-xl shadow-red-900/35 active:scale-95 transition-transform cursor-pointer ring-4 ring-[#fcf9f8]"
          aria-label="Fast 1-Tap Booking"
        >
          <Zap className="w-6 h-6 fill-current animate-pulse text-white" />
        </button>

        {/* Driver HUD or Admin CAD */}
        <button
          onClick={() => {
            if (currentUser?.role === 'admin') onNavigate('driver-nav');
            else onNavigate('admin');
          }}
          className={`flex flex-col items-center justify-center p-1.5 transition-transform active:scale-95 cursor-pointer ${
            currentScreen === 'admin' || currentScreen === 'driver-nav' ? 'text-[#af101a]' : 'text-[#5f5e5e]'
          }`}
          aria-label="Admin or Driver"
        >
          <Ambulance className="w-5 h-5" />
          <span className="text-[9px] font-bold uppercase tracking-wider mt-0.5">
            {currentUser?.role === 'admin' ? 'Driver HUD' : 'Admin'}
          </span>
        </button>

        {/* Login / Profile */}
        <button
          onClick={() => onNavigate('login')}
          className={`flex flex-col items-center justify-center p-1.5 transition-transform active:scale-95 cursor-pointer ${
            currentScreen === 'login' ? 'text-[#af101a]' : 'text-[#5f5e5e]'
          }`}
          aria-label="Login & Account"
        >
          <LogIn className="w-5 h-5" />
          <span className="text-[9px] font-bold uppercase tracking-wider mt-0.5">
            {currentUser ? 'Switch' : 'Login'}
          </span>
        </button>
      </div>
    </nav>
  );
};
