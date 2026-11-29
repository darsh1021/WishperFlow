import React, { useState, useEffect } from 'react';
import { usePrescription } from '../context/PrescriptionContext';
import { LANGUAGES } from '../data/mockData';
import { MicIcon } from './Icons';
import { apiUrl } from '../services/api';

export default function DoctorAuthPortal() {
  const { login, signup, authError, authLoading, language, setLanguage, t, showToast } = usePrescription();

  const [mode, setMode] = useState('login'); // 'login' | 'signup'

  // Login form
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup form
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupTitle, setSignupTitle] = useState('');
  const [signupRole, setSignupRole] = useState('');
  const [signupClinic, setSignupClinic] = useState('');

  // Seed accounts for demo display
  const [seedAccounts, setSeedAccounts] = useState([]);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    fetch(apiUrl('/api/auth/seed-accounts'))
      .then((r) => r.json())
      .then((d) => { if (d.success) setSeedAccounts(d.data || d.accounts || []); })
      .catch(() => {});
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLocalError('');
    if (!loginEmail.trim() || !loginPassword.trim()) {
      const err = 'Please enter your email and password.';
      setLocalError(err);
      showToast(err, 'error');
      return;
    }
    const result = await login(loginEmail.trim(), loginPassword);
    if (!result.success) {
      setLocalError(result.error || 'Login failed');
      showToast(result.error || 'Login failed', 'error');
    } else {
      showToast('Signed in successfully! Welcome to your workstation.', 'success');
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLocalError('');
    if (!signupName.trim() || !signupEmail.trim() || !signupPassword.trim()) {
      const err = 'Full name, email, and password are required.';
      setLocalError(err);
      showToast(err, 'error');
      return;
    }
    const result = await signup({
      name: signupName.trim(),
      email: signupEmail.trim(),
      password: signupPassword,
      title: signupTitle.trim(),
      role: signupRole.trim(),
      clinicName: signupClinic.trim()
    });
    if (!result.success) {
      setLocalError(result.error || 'Signup failed');
      showToast(result.error || 'Signup failed', 'error');
    } else {
      showToast('Doctor account created successfully!', 'success');
    }
  };

  const handleOneClickLogin = async (account) => {
    setLocalError('');
    const result = await login(account.email, account.password);
    if (!result.success) {
      setLocalError(result.error || 'Login failed');
      showToast(result.error || 'Login failed', 'error');
    } else {
      showToast(`Signed in as ${account.name}`, 'success');
    }
  };

  const displayError = localError || authError;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E8F5F2] via-white to-[#F3F6F5] flex flex-col items-center justify-center p-4 font-sans">
      {/* Language Selector */}
      <div className="flex items-center gap-1 bg-white p-1 rounded-full border border-[#D5E0DD] shadow-xs mb-8">
        {LANGUAGES.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => setLanguage(l.id)}
            className={`px-4 py-1.5 text-sm font-semibold rounded-full transition-all ${
              l.id === language
                ? 'bg-[#0B6B5F] text-white shadow-xs'
                : 'text-[#4A5A58] hover:text-[#10201E]'
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>

      {/* Auth Card */}
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#C9DAD6] shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-[#0B6B5F] px-8 py-7 text-white">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <MicIcon className="w-6 h-6" stroke="#FFFFFF" strokeWidth={2} />
            </div>
            <span className="text-2xl font-black tracking-tight">Bolo-Rx</span>
          </div>
          <p className="text-sm text-white/75 leading-snug">
            {mode === 'login' ? (t.loginSubtitle || 'Sign in to your doctor workspace') : (t.signupSubtitle || 'Create your doctor account')}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-[#E3ECE9]">
          <button
            type="button"
            onClick={() => { setMode('login'); setLocalError(''); }}
            className={`flex-1 py-3.5 text-sm font-bold transition-colors ${
              mode === 'login'
                ? 'text-[#0B6B5F] border-b-2 border-[#0B6B5F] bg-[#F7FBF9]'
                : 'text-[#4A5A58] hover:text-[#10201E]'
            }`}
          >
            {t.signInBtn || 'Sign In'}
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setLocalError(''); }}
            className={`flex-1 py-3.5 text-sm font-bold transition-colors ${
              mode === 'signup'
                ? 'text-[#0B6B5F] border-b-2 border-[#0B6B5F] bg-[#F7FBF9]'
                : 'text-[#4A5A58] hover:text-[#10201E]'
            }`}
          >
            {t.signUpBtn || 'Sign Up'}
          </button>
        </div>

        <div className="p-7">
          {/* Error Banner */}
          {displayError && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
              <span>⚠</span>
              <span>{displayError}</span>
            </div>
          )}

          {/* LOGIN FORM */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-bold text-[#4A5A58] mb-1.5">
                  {t.emailLabel || 'Email Address'}
                </label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder={t.emailPlaceholder || 'doctor@clinic.com'}
                  autoComplete="email"
                  className="w-full px-4 py-3 rounded-xl border border-[#C9DAD6] bg-[#F8FAF9] text-sm text-[#10201E] placeholder-[#A0AFAC] focus:outline-none focus:ring-2 focus:ring-[#0B6B5F] focus:bg-white transition-all"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A5A58] mb-1.5">
                  {t.passwordLabel || 'Password'}
                </label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder={t.passwordPlaceholder || '••••••••'}
                  autoComplete="current-password"
                  className="w-full px-4 py-3 rounded-xl border border-[#C9DAD6] bg-[#F8FAF9] text-sm text-[#10201E] placeholder-[#A0AFAC] focus:outline-none focus:ring-2 focus:ring-[#0B6B5F] focus:bg-white transition-all"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3.5 rounded-xl bg-[#0B6B5F] hover:bg-[#08534A] text-white font-bold text-sm transition-colors shadow-xs disabled:opacity-60 flex items-center justify-center gap-2 mt-1"
              >
                {authLoading ? (
                  <><span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" /><span>Signing in...</span></>
                ) : (
                  <span>🔐 {t.signInBtn || 'Sign In'}</span>
                )}
              </button>
            </form>
          )}

          {/* SIGNUP FORM */}
          {mode === 'signup' && (
            <form onSubmit={handleSignup} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-bold text-[#4A5A58] mb-1.5">
                  {t.doctorNameLabel || 'Full Doctor Name'} *
                </label>
                <input
                  type="text"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  placeholder={t.doctorNamePlaceholder || 'Dr. Full Name'}
                  autoComplete="name"
                  className="w-full px-4 py-3 rounded-xl border border-[#C9DAD6] bg-[#F8FAF9] text-sm text-[#10201E] placeholder-[#A0AFAC] focus:outline-none focus:ring-2 focus:ring-[#0B6B5F] focus:bg-white transition-all"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A5A58] mb-1.5">
                  {t.emailLabel || 'Email Address'} *
                </label>
                <input
                  type="email"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  placeholder={t.emailPlaceholder || 'doctor@clinic.com'}
                  autoComplete="email"
                  className="w-full px-4 py-3 rounded-xl border border-[#C9DAD6] bg-[#F8FAF9] text-sm text-[#10201E] placeholder-[#A0AFAC] focus:outline-none focus:ring-2 focus:ring-[#0B6B5F] focus:bg-white transition-all"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A5A58] mb-1.5">
                  {t.passwordLabel || 'Password'} *
                </label>
                <input
                  type="password"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  autoComplete="new-password"
                  className="w-full px-4 py-3 rounded-xl border border-[#C9DAD6] bg-[#F8FAF9] text-sm text-[#10201E] placeholder-[#A0AFAC] focus:outline-none focus:ring-2 focus:ring-[#0B6B5F] focus:bg-white transition-all"
                  required
                  minLength={6}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#4A5A58] mb-1.5">
                    Qualifications
                  </label>
                  <input
                    type="text"
                    value={signupTitle}
                    onChange={(e) => setSignupTitle(e.target.value)}
                    placeholder="MBBS, MD..."
                    className="w-full px-3 py-2.5 rounded-xl border border-[#C9DAD6] bg-[#F8FAF9] text-xs text-[#10201E] placeholder-[#A0AFAC] focus:outline-none focus:ring-2 focus:ring-[#0B6B5F] focus:bg-white transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4A5A58] mb-1.5">
                    Specialization
                  </label>
                  <input
                    type="text"
                    value={signupRole}
                    onChange={(e) => setSignupRole(e.target.value)}
                    placeholder="General Physician..."
                    className="w-full px-3 py-2.5 rounded-xl border border-[#C9DAD6] bg-[#F8FAF9] text-xs text-[#10201E] placeholder-[#A0AFAC] focus:outline-none focus:ring-2 focus:ring-[#0B6B5F] focus:bg-white transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A5A58] mb-1.5">
                  Clinic / Hospital Name
                </label>
                <input
                  type="text"
                  value={signupClinic}
                  onChange={(e) => setSignupClinic(e.target.value)}
                  placeholder="City Health Clinic, Pune"
                  className="w-full px-4 py-3 rounded-xl border border-[#C9DAD6] bg-[#F8FAF9] text-sm text-[#10201E] placeholder-[#A0AFAC] focus:outline-none focus:ring-2 focus:ring-[#0B6B5F] focus:bg-white transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3.5 rounded-xl bg-[#0B6B5F] hover:bg-[#08534A] text-white font-bold text-sm transition-colors shadow-xs disabled:opacity-60 flex items-center justify-center gap-2 mt-1"
              >
                {authLoading ? (
                  <><span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" /><span>Creating account...</span></>
                ) : (
                  <span>✨ {t.signUpBtn || 'Create Account'}</span>
                )}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Demo Seed Accounts */}
      {seedAccounts.length > 0 && (
        <div className="w-full max-w-md mt-6">
          <div className="text-center text-xs font-bold text-[#4A5A58] uppercase tracking-wider mb-3">
            {t.demoAccountsTitle || '— Demo Accounts (1-Click Login) —'}
          </div>
          <div className="flex flex-col gap-2.5">
            {seedAccounts.map((acc) => (
              <div
                key={acc.email}
                className="bg-white rounded-2xl border border-[#D5E0DD] p-4 flex items-center justify-between shadow-xs hover:border-[#0B6B5F] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#DDEFEB] text-[#0B6B5F] font-bold text-sm flex items-center justify-center">
                    {(acc.name || '').replace(/^Dr\.\s*/i, '').split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase() || 'DR'}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#10201E]">{acc.name}</div>
                    <div className="text-[11px] text-[#4A5A58]">{acc.email}</div>
                    <div className="text-[10px] text-[#7A8A88] font-mono">pw: {acc.password}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleOneClickLogin(acc)}
                  disabled={authLoading}
                  className="px-3.5 py-2 rounded-xl bg-[#0B6B5F] hover:bg-[#08534A] text-white text-xs font-bold transition-colors disabled:opacity-60 shrink-0"
                >
                  Login →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="mt-6 text-[11px] text-[#7A8A88] text-center">
        Bolo-Rx · Multi-tenant Doctor Platform · Your data is strictly isolated
      </p>
    </div>
  );
}
