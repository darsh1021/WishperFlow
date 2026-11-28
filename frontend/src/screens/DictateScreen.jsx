import React from 'react';
import { usePrescription } from '../context/PrescriptionContext';
import { LANGUAGES } from '../data/mockData';
import { MicIcon } from '../components/Icons';
import BottomNav from '../components/BottomNav';

export default function DictateScreen() {
  const { t, language, setLanguage, navigateTo, setSelectedPatient, patients } = usePrescription();

  const handlePatientClick = (patient) => {
    setSelectedPatient(patient);
    navigateTo('history');
  };

  return (
    <div className="w-full h-full bg-[#F3F6F5] text-[#10201E] flex flex-col overflow-hidden font-sans">
      {/* Top Header */}
      <div className="flex-shrink-0 flex items-center justify-between px-6 pt-5 pb-1">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[10px] bg-[#0B6B5F] flex items-center justify-center shadow-sm">
            <MicIcon className="w-5 h-5" stroke="#FFFFFF" strokeWidth={2} />
          </div>
          <span className="text-[24px] font-bold tracking-tight text-[#10201E]">{t.appName}</span>
        </div>
        <span className="text-[15px] font-semibold text-[#4A5A58]">{t.doctorName}</span>
      </div>

      {/* Language Pills */}
      <div role="group" aria-label="Language" className="flex-shrink-0 flex gap-2.5 px-6 pt-3 pb-0">
        {LANGUAGES.map((l) => {
          const selected = l.id === language;
          return (
            <button
              key={l.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setLanguage(l.id)}
              className={`flex-1 min-h-[52px] rounded-[26px] border-2 text-[18px] font-semibold transition-all duration-150 active:scale-[0.98] ${
                selected
                  ? 'bg-[#0B6B5F] text-white border-[#0B6B5F] shadow-sm'
                  : 'bg-white text-[#10201E] border-[#5E6F6C] hover:border-[#0B6B5F]'
              }`}
            >
              {l.label}
            </button>
          );
        })}
      </div>

      {/* Center Big Mic Section */}
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 px-6 py-4">
        <button
          type="button"
          onClick={() => navigateTo('listening')}
          aria-label="Start dictating a prescription"
          className="w-[156px] h-[156px] rounded-full bg-[#0B6B5F] flex items-center justify-center shadow-mic-ring hover:shadow-mic-pulse active:scale-95 transition-all duration-200 cursor-pointer group"
        >
          <MicIcon className="w-[68px] h-[68px] group-hover:scale-105 transition-transform" stroke="#FFFFFF" strokeWidth={1.8} />
        </button>
        <div className="mt-3.5 text-[26px] font-bold text-center leading-[1.3] text-[#10201E]">
          {t.micLabel}
        </div>
      </div>

      {/* Say it like this Card */}
      <div className="flex-shrink-0 px-6">
        <div className="p-3.5 sm:p-4 bg-white border-[1.5px] border-[#C9DAD6] rounded-[18px] shadow-sm">
          <div className="text-[13px] font-bold tracking-[0.06em] uppercase text-[#0B6B5F]">
            {t.sayItLikeThis}
          </div>
          <div className="mt-1.5 text-[15px] sm:text-[16px] leading-[1.5] text-[#10201E]">
            {t.promptExample}
          </div>
        </div>
      </div>

      {/* Recent Patients */}
      <div className="flex-shrink-0 px-6 pt-3.5 pb-0">
        <div className="text-[15px] font-bold text-[#4A5A58] mb-1.5">{t.recentPatients}</div>
        {patients.slice(0, 2).map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => handlePatientClick(p)}
            className="w-full text-left flex items-center gap-3 min-h-[56px] border-t-[1.5px] border-[#D5E0DD] hover:bg-white/60 transition-colors"
          >
            <div className="w-10 h-10 rounded-full bg-[#DDEFEB] text-[#0B6B5F] font-bold text-[15px] flex items-center justify-center flex-shrink-0">
              {p.initials}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[18px] font-semibold text-[#10201E] truncate">{p.name}</div>
              <div className="text-[14px] text-[#4A5A58] truncate">{p.meta}</div>
            </div>
          </button>
        ))}
        {patients.length === 0 && (
          <div className="py-2.5 text-xs text-[#4A5A58]">{t.noRecentPatients}</div>
        )}
      </div>

      {/* Disclaimer */}
      <div className="flex-shrink-0 px-6 py-2.5 text-[13px] leading-[1.4] text-[#4A5A58] text-center">
        {t.legalDisclaimer}
      </div>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
