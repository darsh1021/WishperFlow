import React, { useState } from 'react';
import { usePrescription } from '../context/PrescriptionContext';

export default function DoctorProfileSection() {
  const {
    t,
    currentDoctor,
    updateCurrentDoctorProfile,
    doctorRecordings,
    patients,
    logout,
    showToast
  } = usePrescription();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: currentDoctor.name || '',
    title: currentDoctor.title || '',
    role: currentDoctor.role || '',
    regNo: currentDoctor.regNo || '',
    clinicName: currentDoctor.clinicName || '',
    department: currentDoctor.department || '',
    phone: currentDoctor.phone || '',
    email: currentDoctor.email || '',
    experience: currentDoctor.experience || '',
    preferredLanguage: currentDoctor.preferredLanguage || 'mr',
    bio: currentDoctor.bio || ''
  });

  const [toastMsg, setToastMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const { email, ...updatableFields } = formData;
    await updateCurrentDoctorProfile(updatableFields);
    setIsEditing(false);
    showToast('✓ Doctor profile updated successfully!', 'success');
  };

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-sm flex items-center justify-between shadow-xs">
          <span>✓ {toastMsg}</span>
          <button type="button" onClick={() => setToastMsg('')} className="text-emerald-800 font-bold">
            ✕
          </button>
        </div>
      )}

      {/* 1. Doctor Header Hero Card */}
      <div className="bg-white rounded-2xl border border-[#C9DAD6] p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-[#D5E0DD]">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl font-black text-2xl flex items-center justify-center border-2 shadow-xs bg-[#DDEFEB] text-[#0B6B5F] border-[#B8DDD5]">
              {currentDoctor.initials}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-bold text-[#10201E]">
                  {currentDoctor.name}
                </h1>
                <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-[#DDEFEB] text-[#0B6B5F]">
                  {currentDoctor.regNo}
                </span>
              </div>
              <p className="text-sm font-semibold text-[#0B6B5F] mt-1">
                {currentDoctor.title} · {currentDoctor.role}
              </p>
              <p className="text-xs text-[#4A5A58] mt-0.5">
                🏥 {currentDoctor.clinicName || 'Bolo-Rx Clinic'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
            <button
              type="button"
              onClick={() => setIsEditing(!isEditing)}
              className="px-4 py-2 rounded-xl border border-[#0B6B5F] text-[#0B6B5F] hover:bg-[#DDEFEB] text-xs font-bold transition-colors"
            >
              {isEditing ? t.cancelBtn : t.editProfile}
            </button>
            <button
              type="button"
              onClick={logout}
              className="px-4 py-2 rounded-xl bg-[#F3F6F5] hover:bg-[#E3ECE9] text-[#4A5A58] hover:text-[#10201E] text-xs font-bold transition-colors"
            >
              🚪 {t.logoutBtn || 'Logout'}
            </button>
          </div>
        </div>

        {/* Doctor Personal Workspace Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
          <div className="bg-[#F8FAF9] p-4 rounded-xl border border-[#E3ECE9]">
            <div className="text-xs font-semibold text-[#4A5A58]">{t.emailAddress || 'Email'}</div>
            <div className="text-xs font-bold text-[#10201E] mt-1.5 truncate" title={currentDoctor.email}>
              {currentDoctor.email || '—'}
            </div>
          </div>

          <div className="bg-[#F8FAF9] p-4 rounded-xl border border-[#E3ECE9]">
            <div className="text-xs font-semibold text-[#4A5A58]">{t.myRecordings}</div>
            <div className="text-xl font-black text-[#0B6B5F] mt-1">
              {doctorRecordings.length}{' '}
              <span className="text-xs font-normal text-[#4A5A58]">recordings</span>
            </div>
          </div>

          <div className="bg-[#F8FAF9] p-4 rounded-xl border border-[#E3ECE9]">
            <div className="text-xs font-semibold text-[#4A5A58]">{t.patientRecords}</div>
            <div className="text-xl font-black text-[#10201E] mt-1">
              {patients.length}{' '}
              <span className="text-xs font-normal text-[#4A5A58]">patients</span>
            </div>
          </div>

          <div className="bg-[#F8FAF9] p-4 rounded-xl border border-[#E3ECE9]">
            <div className="text-xs font-semibold text-[#4A5A58]">{t.experience}</div>
            <div className="text-base font-bold text-[#10201E] mt-1">
              {currentDoctor.experience || '10+ years'}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Profile Details & Edit Form */}
      <div className="bg-white rounded-2xl border border-[#C9DAD6] p-6 sm:p-8 shadow-xs">
        <h2 className="text-lg font-bold text-[#10201E] mb-1">
          {isEditing ? t.editProfile : t.clinicDetails}
        </h2>
        <p className="text-xs text-[#4A5A58] mb-6">
          Personal credentials, medical registration, and clinical identity for {currentDoctor.name}.
        </p>

        {isEditing ? (
          <form onSubmit={handleSave} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#4A5A58] mb-1.5">
                  Full Doctor Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9DAD6] bg-[#F8FAF9] text-xs text-[#10201E] focus:outline-none focus:ring-2 focus:ring-[#0B6B5F]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4A5A58] mb-1.5">
                  {t.emailAddress} (Login ID)
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  readOnly
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3ECE9] bg-[#F3F6F5] text-xs text-[#7A8A88] cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4A5A58] mb-1.5">
                  {t.qualifications}
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. MBBS, MD (Internal Medicine)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9DAD6] bg-[#F8FAF9] text-xs text-[#10201E] focus:outline-none focus:ring-2 focus:ring-[#0B6B5F]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4A5A58] mb-1.5">
                  {t.department}
                </label>
                <input
                  type="text"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  placeholder="e.g. General Physician, Gynecologist, Cardiologist"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9DAD6] bg-[#F8FAF9] text-xs text-[#10201E] focus:outline-none focus:ring-2 focus:ring-[#0B6B5F]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4A5A58] mb-1.5">
                  {t.registrationNo}
                </label>
                <input
                  type="text"
                  name="regNo"
                  value={formData.regNo}
                  onChange={handleChange}
                  placeholder="e.g. MCI-48291"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9DAD6] bg-[#F8FAF9] text-xs text-[#10201E] focus:outline-none focus:ring-2 focus:ring-[#0B6B5F]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4A5A58] mb-1.5">
                  {t.clinic}
                </label>
                <input
                  type="text"
                  name="clinicName"
                  value={formData.clinicName}
                  onChange={handleChange}
                  placeholder="e.g. Care Hospital, Pune"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9DAD6] bg-[#F8FAF9] text-xs text-[#10201E] focus:outline-none focus:ring-2 focus:ring-[#0B6B5F]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4A5A58] mb-1.5">
                  {t.contactNumber}
                </label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9DAD6] bg-[#F8FAF9] text-xs text-[#10201E] focus:outline-none focus:ring-2 focus:ring-[#0B6B5F]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4A5A58] mb-1.5">
                  {t.experience}
                </label>
                <input
                  type="text"
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  placeholder="e.g. 10 years"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9DAD6] bg-[#F8FAF9] text-xs text-[#10201E] focus:outline-none focus:ring-2 focus:ring-[#0B6B5F]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4A5A58] mb-1.5">
                {t.bioSummary}
              </label>
              <textarea
                name="bio"
                rows={3}
                value={formData.bio}
                onChange={handleChange}
                placeholder="Doctor's clinical background and areas of interest..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9DAD6] bg-[#F8FAF9] text-xs text-[#10201E] focus:outline-none focus:ring-2 focus:ring-[#0B6B5F]"
              ></textarea>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#0B6B5F] hover:bg-[#08534A] text-white text-xs font-bold transition-colors shadow-xs"
              >
                {t.saveProfile}
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-5 py-2.5 rounded-xl border border-[#C9DAD6] text-[#4A5A58] hover:text-[#10201E] text-xs font-bold transition-colors"
              >
                {t.cancelBtn}
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4">
              <div className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E3ECE9]">
                <span className="text-2xs font-bold text-[#7A8A88] uppercase tracking-wider block mb-1">
                  {t.emailAddress}
                </span>
                <span className="text-xs font-bold text-[#10201E]">
                  {currentDoctor.email || 'doctor@bolorx.in'}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E3ECE9]">
                <span className="text-2xs font-bold text-[#7A8A88] uppercase tracking-wider block mb-1">
                  {t.qualifications}
                </span>
                <span className="text-xs font-bold text-[#10201E]">
                  {currentDoctor.title || 'MD'}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E3ECE9]">
                <span className="text-2xs font-bold text-[#7A8A88] uppercase tracking-wider block mb-1">
                  {t.department}
                </span>
                <span className="text-xs font-bold text-[#10201E]">
                  {currentDoctor.role || 'General Physician'}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E3ECE9]">
                <span className="text-2xs font-bold text-[#7A8A88] uppercase tracking-wider block mb-1">
                  {t.registrationNo}
                </span>
                <span className="text-xs font-bold text-[#0B6B5F]">
                  {currentDoctor.regNo || 'MCI Registered'}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E3ECE9]">
                <span className="text-2xs font-bold text-[#7A8A88] uppercase tracking-wider block mb-1">
                  {t.clinic}
                </span>
                <span className="text-xs font-bold text-[#10201E]">
                  {currentDoctor.clinicName || 'Bolo-Rx Clinic'}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E3ECE9]">
                <span className="text-2xs font-bold text-[#7A8A88] uppercase tracking-wider block mb-1">
                  {t.contactNumber}
                </span>
                <span className="text-xs font-bold text-[#10201E]">
                  {currentDoctor.phone || '+91 98220 12345'}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E3ECE9]">
                <span className="text-2xs font-bold text-[#7A8A88] uppercase tracking-wider block mb-1">
                  {t.bioSummary}
                </span>
                <p className="text-xs text-[#4A5A58] leading-relaxed">
                  {currentDoctor.bio || 'General Clinical Practice'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
