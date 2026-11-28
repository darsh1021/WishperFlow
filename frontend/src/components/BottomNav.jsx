import React from 'react';
import { usePrescription } from '../context/PrescriptionContext';
import { MicIcon, UserIcon } from './Icons';

export default function BottomNav() {
  const { t, currentScreen, navigateTo } = usePrescription();

  const isDictate = currentScreen === 'dictate' || currentScreen === 'listening' || currentScreen === 'confirm' || currentScreen === 'patient-copy';
  const isPatients = currentScreen === 'history';

  return (
    <nav aria-label="Main" className="flex-shrink-0 flex bg-white border-t-[1.5px] border-[#D5E0DD] select-none">
      <button
        type="button"
        onClick={() => navigateTo('dictate')}
        aria-current={isDictate ? 'page' : undefined}
        className={`flex-1 box-border min-h-[72px] flex flex-col items-center justify-center gap-0.5 text-[14px] transition-colors ${
          isDictate
            ? 'text-[#0B6B5F] font-bold border-t-4 border-[#0B6B5F]'
            : 'text-[#4A5A58] font-semibold border-t-4 border-transparent hover:text-[#0B6B5F]'
        }`}
      >
        <MicIcon className="w-6 h-6" stroke={isDictate ? '#0B6B5F' : '#4A5A58'} strokeWidth={2} />
        <span>{t.navDictate}</span>
      </button>

      <button
        type="button"
        onClick={() => navigateTo('history')}
        aria-current={isPatients ? 'page' : undefined}
        className={`flex-1 box-border min-h-[72px] flex flex-col items-center justify-center gap-0.5 text-[14px] transition-colors ${
          isPatients
            ? 'text-[#0B6B5F] font-bold border-t-4 border-[#0B6B5F]'
            : 'text-[#4A5A58] font-semibold border-t-4 border-transparent hover:text-[#0B6B5F]'
        }`}
      >
        <UserIcon className="w-6 h-6" stroke={isPatients ? '#0B6B5F' : '#4A5A58'} strokeWidth={2} />
        <span>{t.navPatients}</span>
      </button>
    </nav>
  );
}
