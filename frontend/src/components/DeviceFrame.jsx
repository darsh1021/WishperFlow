import React from 'react';

export default function DeviceFrame({ children, currentScreenTitle, onScreenSelect, activeScreenId }) {
  const screens = [
    { id: 'dictate', title: '1. Dictate' },
    { id: 'listening', title: '2. Listening' },
    { id: 'confirm', title: '3. Check & Confirm' },
    { id: 'patient-copy', title: '4. Patient Copy' },
    { id: 'history', title: '5. Patients & Voice' }
  ];

  return (
    <div className="flex flex-col items-center justify-center p-2 sm:p-4">
      {/* Screen Quick Jumper for quick review */}
      <div className="mb-4 flex flex-wrap items-center justify-center gap-1.5 bg-white/90 backdrop-blur-md p-1.5 rounded-full border border-[#C9DAD6] shadow-sm max-w-full">
        {screens.map(s => {
          const isActive = s.id === activeScreenId;
          return (
            <button
              key={s.id}
              onClick={() => onScreenSelect(s.id)}
              className={`px-3 py-1 text-[13px] font-semibold rounded-full transition-all ${
                isActive
                  ? 'bg-[#0B6B5F] text-white shadow-xs'
                  : 'text-[#4A5A58] hover:text-[#10201E] hover:bg-[#F3F6F5]'
              }`}
            >
              {s.title}
            </button>
          );
        })}
      </div>

      {/* Realistic Mobile Device Container (390 x 844 px standard iPhone/Android) */}
      <div className="relative w-[390px] h-[844px] max-h-[90vh] bg-black rounded-[48px] p-3 shadow-2xl ring-1 ring-black/10">
        {/* Dynamic Island / Speaker Notch */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-30 pointer-events-none flex items-center justify-center">
          <div className="w-2.5 h-2.5 rounded-full bg-[#111] mr-3" />
          <div className="w-2 h-2 rounded-full bg-[#0a1826]" />
        </div>

        {/* Screen Bezel & Content Area */}
        <div className="relative w-full h-full bg-[#F3F6F5] rounded-[38px] overflow-hidden flex flex-col">
          {children}
        </div>
      </div>
    </div>
  );
}
