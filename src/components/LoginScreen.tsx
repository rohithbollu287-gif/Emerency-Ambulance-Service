import React, { useState } from 'react';
import {
  Phone,
  Lock,
  KeyRound,
  ShieldCheck,
  User,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  RefreshCw,
  Ambulance,
  Zap,
} from 'lucide-react';
import { AuthUser, ScreenType, UserRole } from '../types';
import { PhoneCountryInput } from './PhoneCountryInput';
import { CountryCodeInfo } from '../data/countryCodes';
import { signInWithGoogle } from '../firebase';

interface LoginScreenProps {
  currentUser: AuthUser | null;
  onLogin: (user: AuthUser) => void;
  onLogout: () => void;
  onNavigate: (screen: ScreenType) => void;
  onOpenFastBooking?: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  currentUser,
  onLogin,
  onLogout,
  onNavigate,
  onOpenFastBooking,
}) => {
  const [role, setRole] = useState<UserRole>('user');

  // Exact 3 inputs requested:
  // 1. Phone No (with country selector: +91 India, +1 US, etc. location-aware)
  // 2. Password / PIN
  // 3. Phone number verification code
  const [phone, setPhone] = useState('+91 98765 43210');
  const [selectedCountry, setSelectedCountry] = useState<CountryCodeInfo | undefined>(undefined);
  const [pinOrPassword, setPinOrPassword] = useState('9142');
  const [verificationCode, setVerificationCode] = useState('849201');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Non-Binary' | 'Prefer not to say'>('Male');

  const [showPassword, setShowPassword] = useState(false);
  const [codeSent, setCodeSent] = useState(true);
  const [timer, setTimer] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    setErrorMessage('');
    try {
      const user = await signInWithGoogle();
      onLogin(user);
      setSuccessMessage(`Google Authentication Verified! Signed in as ${user.name}`);
      setTimeout(() => {
        onNavigate(user.role === 'admin' ? 'admin' : 'user');
      }, 400);
    } catch (err: any) {
      if (err?.code === 'auth/popup-closed-by-user') {
        setErrorMessage('Sign-in cancelled by user.');
      } else {
        setErrorMessage(err?.message || 'Failed to sign in with Google Firebase Auth.');
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleSendCode = () => {
    if (!phone || phone.trim().length < 6) {
      setErrorMessage('Please enter a valid phone number first.');
      return;
    }
    setErrorMessage('');
    setCodeSent(true);
    // Generate a clean 6 digit random code
    const generated = Math.floor(100000 + Math.random() * 900000).toString();
    setVerificationCode(generated);
    setTimer(45);
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!phone.trim()) {
      setErrorMessage('Please enter your phone number.');
      return;
    }
    if (!pinOrPassword.trim()) {
      setErrorMessage('Please enter your password or PIN.');
      return;
    }
    if (!verificationCode.trim()) {
      setErrorMessage('Please enter the phone verification code.');
      return;
    }

    if (role === 'user') {
      // User Profile with Blood Group, Age, Gender, and Diseases (Blood Sugar, Cancer, etc.)
      const userProfile: AuthUser = {
        id: 'user-001',
        name: 'Rohit Bollu',
        emailOrPhone: phone.trim(),
        role: 'user',
        gender: gender,
        age: 34,
        bloodGroup: 'O+',
        diseases: [
          'Blood Sugar (Type 2 Diabetes)',
          'Cancer History (Remission)',
          'Hypertension',
          'Mild Asthma',
        ],
        allergies: ['Penicillin', 'Peanuts'],
        emergencyContact: {
          name: 'Priya Bollu',
          relation: 'Spouse',
          phone: selectedCountry?.dialCode ? `${selectedCountry.dialCode} 98244 11000` : '+91 98244 11000',
        },
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        lastLogin: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      onLogin(userProfile);
      setSuccessMessage('Login verified! Redirecting to enter and verify your profile...');
      setTimeout(() => {
        onNavigate('user');
      }, 400);
    } else {
      // Admin Simple Profile with Name, Age, Gender, Badge, Hospital
      const adminProfile: AuthUser = {
        id: 'admin-001',
        name: 'Commander Marcus Vance',
        emailOrPhone: phone.trim(),
        role: 'admin',
        gender: gender,
        age: 42,
        badgeId: 'DISPATCH-CAD-911',
        hospitalAffiliation: 'Metro Central Triage Control - Sector 4',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        lastLogin: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      onLogin(adminProfile);
      setSuccessMessage('Admin credentials authorized! Redirecting to Admin CAD...');
      setTimeout(() => {
        onNavigate('admin');
      }, 400);
    }
  };

  const handleSelectRole = (newRole: UserRole) => {
    setRole(newRole);
    setErrorMessage('');
    if (newRole === 'user') {
      setPhone('+91 98765 43210');
      setPinOrPassword('9142');
      setVerificationCode('849201');
    } else {
      setPhone('+91 91234 56789');
      setPinOrPassword('8832');
      setVerificationCode('710924');
    }
  };

  return (
    <main className="min-h-[82vh] flex items-center justify-center px-4 py-8 sm:py-12 bg-[#fcf9f8]">
      <div className="w-full max-w-md">
        {/* If already logged in, show status banner */}
        {currentUser && (
          <div className="mb-6 p-4 rounded-2xl bg-white border border-[#e5e2e1] shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800">
                  Logged In As {currentUser.role.toUpperCase()}
                </span>
                <h3 className="text-sm font-black text-[#1b1c1c]">{currentUser.name}</h3>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate(currentUser.role === 'admin' ? 'admin' : 'user')}
                className="px-3 py-1.5 rounded-lg bg-[#1b1c1c] text-white text-xs font-bold hover:bg-black transition-colors"
              >
                Go to Portal
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="px-3 py-1.5 rounded-lg bg-red-100 text-[#af101a] text-xs font-bold hover:bg-red-200 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        )}

        {/* Clean Login Card */}
        <div className="bg-white rounded-3xl shadow-xl shadow-black/5 border border-[#e5e2e1] overflow-hidden">
          {/* Card Header */}
          <div className="px-6 sm:px-8 pt-8 pb-6 border-b border-[#e5e2e1]/60 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#ffdad6] text-[#af101a] mb-3 shadow-xs">
              <Ambulance className="w-6 h-6 animate-pulse" />
            </div>
            <h1 className="text-2xl font-black tracking-tight text-[#1b1c1c] uppercase">
              RapidPulse EMS
            </h1>
            <p className="text-xs text-[#5f5e5e] font-medium mt-1">
              Secure Priority Medical Dispatch Authentication
            </p>

            {/* Role Switcher Pill */}
            <div className="mt-5 p-1 bg-[#f6f3f2] rounded-xl flex items-center">
              <button
                type="button"
                onClick={() => handleSelectRole('user')}
                className={`flex-1 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  role === 'user'
                    ? 'bg-white text-[#af101a] shadow-xs'
                    : 'text-[#5f5e5e] hover:text-[#1b1c1c]'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Patient User</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectRole('admin')}
                className={`flex-1 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  role === 'admin'
                    ? 'bg-[#1b1c1c] text-white shadow-xs'
                    : 'text-[#5f5e5e] hover:text-[#1b1c1c]'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5 text-[#ffdad6]" />
                <span>EMS Admin</span>
              </button>
            </div>
          </div>

          {/* Card Body - Exactly 3 Clean Inputs */}
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* 1. Phone Number with Location-Based Country Selector (+91, +1, etc.) */}
            <PhoneCountryInput
              id="login-phone-input"
              value={phone}
              selectedCountry={selectedCountry}
              onCountryChange={(c) => setSelectedCountry(c)}
              onChange={(full, country, national) => {
                setPhone(full);
                setSelectedCountry(country);
              }}
              label="Phone Number"
              placeholder={role === 'user' ? '98765 43210' : '91234 56789'}
              required
            />

            {/* 2. Password / PIN */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-black uppercase tracking-wider text-[#1b1c1c]">
                  Password / PIN
                </label>
                <span className="text-[10px] text-[#5f5e5e]">4-6 digits or password</span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#5f5e5e]">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={pinOrPassword}
                  onChange={(e) => setPinOrPassword(e.target.value)}
                  placeholder="Enter your PIN or password"
                  className="w-full bg-[#fcf9f8] border border-[#e5e2e1] focus:border-[#af101a] focus:bg-white rounded-xl pl-10 pr-11 py-3 text-sm font-semibold text-[#1b1c1c] transition-all outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#5f5e5e] hover:text-[#1b1c1c] cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* 3. Phone Number Verification Code */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-black uppercase tracking-wider text-[#1b1c1c]">
                  Verification Code (OTP)
                </label>
                <button
                  type="button"
                  onClick={handleSendCode}
                  disabled={timer > 0}
                  className="text-[11px] font-bold text-[#af101a] hover:underline cursor-pointer disabled:opacity-50 disabled:no-underline"
                >
                  {timer > 0 ? `Resend in ${timer}s` : 'Get Code'}
                </button>
              </div>
              <div className="relative flex gap-2">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#5f5e5e]">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    placeholder="6-digit code (e.g. 849201)"
                    className="w-full bg-[#fcf9f8] border border-[#e5e2e1] focus:border-[#af101a] focus:bg-white rounded-xl pl-10 pr-4 py-3 text-sm font-black tracking-widest text-[#1b1c1c] transition-all outline-none text-center"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setVerificationCode(role === 'user' ? '849201' : '710924')}
                  className="px-3 py-2 bg-[#f6f3f2] hover:bg-[#e5e2e1] text-[#1b1c1c] text-xs font-bold rounded-xl border border-[#e5e2e1] cursor-pointer shrink-0"
                  title="Auto-fill sample verification code"
                >
                  Auto-fill
                </button>
              </div>
            </div>

            {/* Profile Gender Selection */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-black uppercase tracking-wider text-[#1b1c1c]">
                  Profile Gender
                </label>
                <span className="text-[10px] text-[#5f5e5e]">Triage & Clinical Record</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {(['Male', 'Female', 'Non-Binary', 'Prefer not to say'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`py-2 px-1 rounded-xl text-[11px] font-bold text-center border transition-all cursor-pointer truncate ${
                      gender === g
                        ? 'bg-[#1b1c1c] text-white border-[#1b1c1c]'
                        : 'bg-[#fcf9f8] text-[#5f5e5e] border-[#e5e2e1] hover:bg-[#f6f3f2]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Role Profile Info Preview */}
            <div className="p-3.5 rounded-2xl bg-[#fff8f7] border border-red-100 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-black uppercase tracking-wider text-[#af101a]">
                  {role === 'user' ? 'Patient Clinical Profile' : 'Dispatcher Profile'}
                </span>
                <span className="text-[10px] text-[#5f5e5e]">Shown in upper-corner</span>
              </div>
              {role === 'user' ? (
                <div className="text-[11px] text-[#5f5e5e] space-y-0.5">
                  <p>
                    <span className="font-bold text-[#1b1c1c]">Name & Age:</span> Rohit Bollu (34 yrs)
                  </p>
                  <p>
                    <span className="font-bold text-[#1b1c1c]">Gender:</span>{' '}
                    <span className="text-[#1b1c1c] font-black">{gender}</span>
                  </p>
                  <p>
                    <span className="font-bold text-[#1b1c1c]">Blood Group:</span>{' '}
                    <span className="text-[#af101a] font-black">O+</span>
                  </p>
                  <p>
                    <span className="font-bold text-[#1b1c1c]">Diseases / Conditions:</span>{' '}
                    <span className="text-[#1b1c1c]">Blood Sugar (Diabetes), Cancer History, Hypertension</span>
                  </p>
                </div>
              ) : (
                <div className="text-[11px] text-[#5f5e5e] space-y-0.5">
                  <p>
                    <span className="font-bold text-[#1b1c1c]">Name & Age:</span> Commander Marcus Vance (42 yrs)
                  </p>
                  <p>
                    <span className="font-bold text-[#1b1c1c]">Gender:</span>{' '}
                    <span className="text-[#1b1c1c] font-black">{gender}</span>
                  </p>
                  <p>
                    <span className="font-bold text-[#1b1c1c]">Badge ID:</span> DISPATCH-CAD-911
                  </p>
                  <p>
                    <span className="font-bold text-[#1b1c1c]">Station:</span> Metro Central Triage Control
                  </p>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className={`w-full py-3.5 px-6 rounded-2xl font-black uppercase tracking-wider text-xs sm:text-sm text-white shadow-md active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                role === 'user'
                  ? 'bg-[#af101a] hover:bg-[#8f0c15] shadow-red-950/20'
                  : 'bg-[#1b1c1c] hover:bg-black shadow-black/20'
              }`}
            >
              <span>Verify & Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Firebase Google Auth Divider */}
            <div className="relative my-3">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#e5e2e1]" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase font-black tracking-widest">
                <span className="bg-white px-2.5 text-[#5f5e5e]">Or continue with</span>
              </div>
            </div>

            {/* Google Firebase Login Button */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isGoogleLoading}
              className="w-full py-3 px-4 rounded-2xl border border-[#e5e2e1] bg-white hover:bg-[#f6f3f2] text-[#1b1c1c] text-xs font-bold shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
            >
              {isGoogleLoading ? (
                <div className="w-4 h-4 border-2 border-[#1b1c1c] border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              )}
              <span>{isGoogleLoading ? 'Connecting Firebase...' : 'Sign in with Google (Firebase)'}</span>
            </button>
          </form>

          {/* Quick Demo Pre-fill Bar */}
          <div className="px-6 sm:px-8 py-4 bg-[#f6f3f2] border-t border-[#e5e2e1] flex items-center justify-between text-xs">
            <span className="text-[#5f5e5e] font-semibold">1-Click Fast Demo:</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleSelectRole('user')}
                className="px-2.5 py-1 rounded-lg bg-white border border-[#e5e2e1] text-xs font-bold text-[#af101a] hover:bg-red-50 cursor-pointer"
              >
                Fill Patient
              </button>
              <button
                type="button"
                onClick={() => handleSelectRole('admin')}
                className="px-2.5 py-1 rounded-lg bg-white border border-[#e5e2e1] text-xs font-bold text-[#1b1c1c] hover:bg-gray-100 cursor-pointer"
              >
                Fill Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
