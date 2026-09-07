import React, { useState, useEffect } from 'react';
import {
  User,
  ShieldCheck,
  Droplet,
  Calendar,
  AlertTriangle,
  HeartPulse,
  Activity,
  Phone,
  X,
  Edit2,
  Check,
  Building2,
  BadgeAlert,
  LogOut,
  Shield,
  Plus,
  Trash2,
} from 'lucide-react';
import { AuthUser } from '../types';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: AuthUser;
  onUpdateUser?: (updated: AuthUser) => void;
  onLogout?: () => void;
  onNavigateToPortal?: () => void;
  isDirectEntryMode?: boolean;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUpdateUser,
  onLogout,
  onNavigateToPortal,
  isDirectEntryMode = false,
}) => {
  const [isEditing, setIsEditing] = useState(isDirectEntryMode);

  // Editable local state
  const [name, setName] = useState(currentUser.name);
  const [phone, setPhone] = useState(currentUser.emailOrPhone || '');
  const [gender, setGender] = useState<string>(currentUser.gender || 'Male');
  const [age, setAge] = useState(currentUser.age?.toString() || '34');
  const [bloodGroup, setBloodGroup] = useState(currentUser.bloodGroup || 'O+');
  const [diseases, setDiseases] = useState<string[]>(
    currentUser.diseases && currentUser.diseases.length > 0
      ? currentUser.diseases
      : ['Blood Sugar (Type 2 Diabetes)', 'Cancer History (Remission)', 'Hypertension']
  );
  const [newDiseaseInput, setNewDiseaseInput] = useState('');
  const [allergies, setAllergies] = useState<string[]>(
    currentUser.allergies && currentUser.allergies.length > 0
      ? currentUser.allergies
      : ['Penicillin', 'Peanuts']
  );
  const [newAllergyInput, setNewAllergyInput] = useState('');
  const [contactName, setContactName] = useState(currentUser.emergencyContact?.name || 'Priya Bollu');
  const [contactRelation, setContactRelation] = useState(currentUser.emergencyContact?.relation || 'Spouse');
  const [contactPhone, setContactPhone] = useState(currentUser.emergencyContact?.phone || '+91 98244 11000');

  useEffect(() => {
    setName(currentUser.name);
    setPhone(currentUser.emailOrPhone || '');
    setGender(currentUser.gender || 'Male');
    setAge(currentUser.age?.toString() || '34');
    setBloodGroup(currentUser.bloodGroup || 'O+');
    if (currentUser.diseases && currentUser.diseases.length > 0) {
      setDiseases(currentUser.diseases);
    }
    if (currentUser.allergies && currentUser.allergies.length > 0) {
      setAllergies(currentUser.allergies);
    }
    if (currentUser.emergencyContact) {
      setContactName(currentUser.emergencyContact.name || 'Priya Bollu');
      setContactRelation(currentUser.emergencyContact.relation || 'Spouse');
      setContactPhone(currentUser.emergencyContact.phone || '+91 98244 11000');
    }
    if (isDirectEntryMode) {
      setIsEditing(true);
    }
  }, [currentUser, isDirectEntryMode]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (onUpdateUser) {
      onUpdateUser({
        ...currentUser,
        name: name.trim() || currentUser.name,
        emailOrPhone: phone.trim() || currentUser.emailOrPhone,
        gender,
        age: age ? parseInt(age, 10) || age : 34,
        bloodGroup,
        diseases,
        allergies,
        emergencyContact: {
          name: contactName,
          relation: contactRelation,
          phone: contactPhone,
        },
      });
    }
    setIsEditing(false);
  };

  const handleAddDisease = () => {
    if (newDiseaseInput.trim() && !diseases.includes(newDiseaseInput.trim())) {
      setDiseases([...diseases, newDiseaseInput.trim()]);
      setNewDiseaseInput('');
    }
  };

  const handleRemoveDisease = (index: number) => {
    setDiseases(diseases.filter((_, i) => i !== index));
  };

  const handleAddAllergy = () => {
    if (newAllergyInput.trim() && !allergies.includes(newAllergyInput.trim())) {
      setAllergies([...allergies, newAllergyInput.trim()]);
      setNewAllergyInput('');
    }
  };

  const handleRemoveAllergy = (index: number) => {
    setAllergies(allergies.filter((_, i) => i !== index));
  };

  const isUser = currentUser.role === 'user';

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end p-3 sm:p-6 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#e5e2e1] overflow-hidden flex flex-col max-h-[92vh] mt-12 sm:mt-14 mr-0 sm:mr-4 transition-all"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="bg-[#1b1c1c] text-white p-5 sm:p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-all cursor-pointer"
            aria-label="Close Profile"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-4 pr-8">
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#af101a] to-[#73000a] text-white flex items-center justify-center font-black text-xl shadow-lg border-2 border-white/20">
                {currentUser.avatar ? (
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-full h-full object-cover rounded-2xl"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  currentUser.name.charAt(0).toUpperCase()
                )}
              </div>
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#1b1c1c]" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                    isUser
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-400/30'
                      : 'bg-red-500/20 text-red-300 border border-red-400/30'
                  }`}
                >
                  {isUser ? 'Patient Profile' : 'CAD Admin'}
                </span>
                <span className="text-[10px] text-white/60 font-mono">
                  {currentUser.badgeId || 'UID-9182'}
                </span>
              </div>
              <h2 className="text-lg font-black text-white truncate mt-1">
                {isEditing ? (name || currentUser.name) : currentUser.name}
              </h2>
              <p className="text-xs text-white/70 font-mono flex items-center gap-1">
                <Phone className="w-3 h-3 text-[#ffdad6]" />
                <span>{isEditing ? (phone || currentUser.emailOrPhone) : currentUser.emailOrPhone}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1 text-[#1b1c1c]">
          {/* Post-Login Direct Entry Notice Banner */}
          {isDirectEntryMode && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-1 animate-in fade-in">
              <div className="flex items-center gap-2 font-black text-xs uppercase tracking-wider text-amber-800">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Default Profile Entry Required</span>
              </div>
              <p className="text-xs text-amber-800/90 leading-relaxed">
                Welcome! Please enter and confirm your profile details below (<strong>Name</strong>, <strong>Phone Number</strong>, <strong>Gender</strong>, <strong>Age</strong>, <strong>Blood Group</strong>, and <strong>Medical Conditions</strong>) so emergency triage officers and paramedics have immediate clinical visibility.
              </p>
            </div>
          )}

          {/* Editable Name & Phone Number Card (Available for Patients and Admins) */}
          <div className="p-4 sm:p-4.5 rounded-2xl bg-[#f6f3f2] border border-[#e5e2e1] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-[#af101a]" />
                <span className="text-xs font-black uppercase tracking-wider text-[#1b1c1c]">
                  Personal Profile Details
                </span>
              </div>
              {isEditing ? (
                <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md uppercase tracking-wider">
                  Editing Active
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="text-[10px] font-black uppercase tracking-wider text-[#af101a] hover:text-[#73000a] flex items-center gap-1 cursor-pointer"
                >
                  <Edit2 className="w-3 h-3" /> Change Name / Phone
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Name Field */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#5f5e5e] block mb-1">
                  Full Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rohit Bollu"
                    className="w-full bg-white border border-[#e5e2e1] focus:border-[#af101a] rounded-xl px-3 py-2 text-xs font-bold text-[#1b1c1c] focus:outline-none focus:ring-1 focus:ring-[#af101a]"
                  />
                ) : (
                  <div className="text-xs font-black text-[#1b1c1c] bg-white border border-[#e5e2e1] rounded-xl px-3 py-2 truncate">
                    {currentUser.name || name}
                  </div>
                )}
              </div>

              {/* Phone Number Field */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#5f5e5e] block mb-1">
                  Primary Phone Number
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. +91 98244 11000"
                    className="w-full bg-white border border-[#e5e2e1] focus:border-[#af101a] rounded-xl px-3 py-2 text-xs font-bold font-mono text-[#1b1c1c] focus:outline-none focus:ring-1 focus:ring-[#af101a]"
                  />
                ) : (
                  <div className="text-xs font-bold font-mono text-[#1b1c1c] bg-white border border-[#e5e2e1] rounded-xl px-3 py-2 truncate flex items-center gap-1.5">
                    <Phone className="w-3 h-3 text-[#af101a] shrink-0" />
                    <span>{currentUser.emailOrPhone || phone}</span>
                  </div>
                )}
              </div>
            </div>
            <p className="text-[10px] text-[#5f5e5e]">
              Synchronized with 911 CAD dispatcher records and emergency responder caller ID.
            </p>
          </div>

          {isUser ? (
            /* USER / PATIENT CLINICAL DETAILS */
            <>
              {/* Vitals Summary: Age, Gender, and Blood Group */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {/* Age Card */}
                <div className="p-3.5 rounded-2xl bg-[#f6f3f2] border border-[#e5e2e1]">
                  <div className="flex items-center gap-1.5 text-[#5f5e5e] mb-1">
                    <Calendar className="w-3.5 h-3.5 text-[#af101a]" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Age</span>
                  </div>
                  {isEditing ? (
                    <input
                      type="number"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="w-full bg-white border border-[#e5e2e1] rounded-lg px-2 py-1 text-sm font-black text-[#1b1c1c]"
                      placeholder="e.g. 34"
                    />
                  ) : (
                    <div className="text-lg font-black text-[#1b1c1c]">
                      {currentUser.age || age} <span className="text-xs text-[#5f5e5e] font-normal">yrs</span>
                    </div>
                  )}
                  <span className="text-[9px] text-[#5f5e5e] block mt-0.5">Verified Adult</span>
                </div>

                {/* Gender Card */}
                <div className="p-3.5 rounded-2xl bg-[#f6f3f2] border border-[#e5e2e1]">
                  <div className="flex items-center gap-1.5 text-[#5f5e5e] mb-1">
                    <User className="w-3.5 h-3.5 text-[#af101a]" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Gender</span>
                  </div>
                  {isEditing ? (
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full bg-white border border-[#e5e2e1] rounded-lg px-2 py-1 text-xs font-black text-[#1b1c1c]"
                    >
                      {['Male', 'Female', 'Non-Binary', 'Prefer not to say'].map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="text-lg font-black text-[#1b1c1c] truncate">
                      {currentUser.gender || gender}
                    </div>
                  )}
                  <span className="text-[9px] text-[#5f5e5e] block mt-0.5">Clinical Record</span>
                </div>

                {/* Blood Group Card */}
                <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200">
                  <div className="flex items-center gap-1.5 text-red-900 mb-1">
                    <Droplet className="w-3.5 h-3.5 text-[#af101a] fill-current" />
                    <span className="text-[10px] font-black uppercase tracking-wider">Blood Group</span>
                  </div>
                  {isEditing ? (
                    <select
                      value={bloodGroup}
                      onChange={(e) => setBloodGroup(e.target.value)}
                      className="w-full bg-white border border-red-300 rounded-lg px-2 py-1 text-sm font-black text-red-900"
                    >
                      {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="text-lg font-black text-[#af101a]">
                      {currentUser.bloodGroup || bloodGroup}
                    </div>
                  )}
                  <span className="text-[9px] text-red-700 font-medium block mt-0.5">EMS Match</span>
                </div>
              </div>

              {/* Diseases / Medical Conditions Section */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#fff8f7] border border-red-100 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <HeartPulse className="w-4 h-4 text-[#af101a]" />
                    <h3 className="text-xs font-black uppercase tracking-wider text-[#1b1c1c]">
                      Diagnosed Diseases & Conditions
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-black bg-red-100 text-red-800 uppercase">
                    EMS Shared
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {diseases.map((disease, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white text-red-950 border border-red-200 shadow-2xs"
                    >
                      <Activity className="w-3 h-3 text-[#af101a]" />
                      <span>{disease}</span>
                      {isEditing && (
                        <button
                          type="button"
                          onClick={() => handleRemoveDisease(idx)}
                          className="text-red-500 hover:text-red-800 ml-1"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </span>
                  ))}
                </div>

                {isEditing && (
                  <div className="flex gap-2 pt-2">
                    <input
                      type="text"
                      value={newDiseaseInput}
                      onChange={(e) => setNewDiseaseInput(e.target.value)}
                      placeholder="e.g. Blood Sugar, Cancer..."
                      className="flex-1 bg-white border border-[#e5e2e1] rounded-xl px-3 py-1.5 text-xs text-[#1b1c1c] focus:outline-none focus:ring-1 focus:ring-[#af101a]"
                      onKeyDown={(e) => e.key === 'Enter' && handleAddDisease()}
                    />
                    <button
                      type="button"
                      onClick={handleAddDisease}
                      className="px-3 py-1.5 bg-[#af101a] text-white rounded-xl text-xs font-bold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add
                    </button>
                  </div>
                )}
                <p className="text-[11px] text-[#5f5e5e] italic">
                  Paramedics and triage officers view this immediately when an emergency dispatch is initiated.
                </p>
              </div>

              {/* Known Allergies */}
              <div className="p-4 rounded-2xl bg-[#f6f3f2] border border-[#e5e2e1] space-y-2.5">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <h3 className="text-xs font-black uppercase tracking-wider text-[#1b1c1c]">
                    Known Allergies
                  </h3>
                </div>

                <div className="flex flex-wrap gap-2">
                  {allergies.map((allergy, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200"
                    >
                      <span>{allergy}</span>
                      {isEditing && (
                        <button
                          type="button"
                          onClick={() => handleRemoveAllergy(idx)}
                          className="text-amber-700 hover:text-amber-950 ml-1"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </span>
                  ))}
                </div>

                {isEditing && (
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={newAllergyInput}
                      onChange={(e) => setNewAllergyInput(e.target.value)}
                      placeholder="e.g. Latex, Aspirin"
                      className="flex-1 bg-white border border-[#e5e2e1] rounded-xl px-3 py-1.5 text-xs text-[#1b1c1c] focus:outline-none focus:ring-1 focus:ring-amber-500"
                      onKeyDown={(e) => e.key === 'Enter' && handleAddAllergy()}
                    />
                    <button
                      type="button"
                      onClick={handleAddAllergy}
                      className="px-3 py-1.5 bg-amber-600 text-white rounded-xl text-xs font-bold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add
                    </button>
                  </div>
                )}
              </div>

              {/* Emergency Contact */}
              <div className="p-4 rounded-2xl bg-white border border-[#e5e2e1] shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase tracking-wider text-[#5f5e5e]">
                    Primary Emergency Contact
                  </span>
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold">
                    Direct SMS Relay
                  </span>
                </div>
                {isEditing ? (
                  <div className="space-y-2 pt-1">
                    <input
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Contact Name"
                      className="w-full bg-[#f6f3f2] border border-[#e5e2e1] rounded-lg px-2.5 py-1 text-xs"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={contactRelation}
                        onChange={(e) => setContactRelation(e.target.value)}
                        placeholder="Relation (e.g. Spouse)"
                        className="bg-[#f6f3f2] border border-[#e5e2e1] rounded-lg px-2.5 py-1 text-xs"
                      />
                      <input
                        type="text"
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        placeholder="Phone number"
                        className="bg-[#f6f3f2] border border-[#e5e2e1] rounded-lg px-2.5 py-1 text-xs"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="text-sm font-black text-[#1b1c1c]">
                      {contactName} <span className="text-xs text-[#5f5e5e] font-normal">({contactRelation})</span>
                    </div>
                    <div className="text-xs font-mono text-[#af101a] font-bold mt-0.5">
                      {contactPhone}
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            /* ADMIN DISPATCHER PROFILE */
            <>
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-[#f6f3f2] border border-[#e5e2e1] grid grid-cols-3 gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#5f5e5e] block">
                      Officer Age
                    </span>
                    <span className="text-lg font-black text-[#1b1c1c]">
                      {currentUser.age || '42'} <span className="text-xs text-[#5f5e5e] font-normal">yrs</span>
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#5f5e5e] block">
                      Gender
                    </span>
                    <span className="text-lg font-black text-[#1b1c1c]">
                      {currentUser.gender || 'Male'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#5f5e5e] block">
                      Badge Code
                    </span>
                    <span className="text-xs font-mono font-black text-[#af101a] block truncate">
                      {currentUser.badgeId || 'DISPATCH-CAD-911'}
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-[#e5e2e1] shadow-2xs space-y-2">
                  <div className="flex items-center gap-2 text-[#5f5e5e]">
                    <Building2 className="w-4 h-4 text-[#af101a]" />
                    <span className="text-[11px] font-bold uppercase tracking-wider">
                      Command Center Station
                    </span>
                  </div>
                  <p className="text-sm font-black text-[#1b1c1c]">
                    {currentUser.hospitalAffiliation || 'Metro Central Triage Control - Sector 4'}
                  </p>
                  <span className="inline-block text-[10px] text-emerald-800 bg-emerald-100 font-bold px-2 py-0.5 rounded">
                    Watch Commander Clearance (Tier 1)
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-[#fff8f7] border border-red-100 space-y-1">
                  <div className="flex items-center gap-2 text-[#af101a]">
                    <ShieldCheck className="w-4 h-4" />
                    <span className="text-xs font-black uppercase tracking-wider">
                      Authorization & Clearance
                    </span>
                  </div>
                  <p className="text-xs text-[#5f5e5e]">
                    Authorized to direct 911 fleet units, override traffic transponders, and manage trauma triage channels.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Modal Actions Footer */}
        <div className="p-4 sm:p-5 bg-[#f6f3f2] border-t border-[#e5e2e1] flex items-center justify-between gap-3">
          <div>
            {isEditing ? (
              <button
                type="button"
                onClick={handleSave}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Save Changes
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="px-3 py-2 bg-white hover:bg-white/80 text-[#1b1c1c] border border-[#e5e2e1] rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Edit2 className="w-3 h-3 text-[#af101a]" />
                {isUser ? 'Edit Medical Info & Profile' : 'Edit Officer Details'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {onNavigateToPortal && (
              <button
                type="button"
                onClick={() => {
                  onNavigateToPortal();
                  onClose();
                }}
                className="px-3.5 py-2 rounded-xl bg-[#1b1c1c] hover:bg-black text-white text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
              >
                {isUser ? 'My Portal' : 'CAD Board'}
              </button>
            )}

            {onLogout && (
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className="px-3 py-2 rounded-xl bg-red-100 hover:bg-red-200 text-[#af101a] text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
