import React, { useState, useEffect } from 'react';
import { usePrescription } from '../context/PrescriptionContext';
import { SOUND_WAVE_HEIGHTS, LANGUAGES } from '../data/mockData';
import { ChevronLeftIcon, CheckIcon } from '../components/Icons';

export default function ListeningScreen() {
  const { t, language, navigateTo } = usePrescription();
  const [waveFactors, setWaveFactors] = useState(() => SOUND_WAVE_HEIGHTS.map(() => 1));

  // Dynamic animated waveform fluctuation
  useEffect(() => {
    const interval = setInterval(() => {
      setWaveFactors(
        SOUND_WAVE_HEIGHTS.map(() => 0.5 + Math.random() * 0.75)
      );
    }, 150);
    return () => clearInterval(interval);
  }, []);

  const langLabel = LANGUAGES.find(l => l.id === language)?.label || 'मराठी';

  return (
    <div className="w-full h-full bg-[#F3F6F5] text-[#10201E] flex flex-col overflow-hidden font-sans">
      {/* Top Header */}
      <div className="flex-shrink-0 flex items-center justify-between px-6 pt-5 pb-1">
        <button
          type="button"
          onClick={() => navigateTo('dictate')}
          className="flex items-center gap-1.5 min-h-[48px] text-[18px] font-semibold text-[#4A5A58] hover:text-[#10201E] transition-colors"
        >
          <ChevronLeftIcon className="w-[22px] h-[22px]" stroke="#4A5A58" strokeWidth={2.2} />
          <span>{t.cancel}</span>
        </button>
        <span className="text-[16px] font-semibold text-[#4A5A58]">{langLabel}</span>
      </div>

      {/* Status Pill & Subtitle */}
      <div className="flex-shrink-0 px-6 pt-2 text-center">
        <div className="inline-flex items-center gap-2.5 px-[18px] py-2 rounded-[24px] bg-[#DDEFEB]">
          <span className="w-3 h-3 rounded-full bg-[#0B6B5F] animate-ping" />
          <span className="text-[20px] font-bold text-[#0B6B5F]">{t.listening}</span>
        </div>
        <div className="mt-3 text-[18px] text-[#4A5A58]">
          {t.speakFullPrescription}
        </div>
      </div>

      {/* Soundwave Bars */}
      <div
        aria-hidden="true"
        className="flex-shrink-0 h-[120px] mx-6 mt-4 flex items-center justify-center gap-[5px]"
      >
        {SOUND_WAVE_HEIGHTS.map((baseH, idx) => {
          const factor = waveFactors[idx] || 1;
          const dynamicH = Math.min(100, Math.max(12, Math.round(baseH * factor)));
          const opacity = 0.45 + 0.55 * (dynamicH / 96);
          return (
            <div
              key={idx}
              className="w-[6px] rounded-[3px] bg-[#0B6B5F] transition-all duration-150"
              style={{
                height: `${dynamicH}px`,
                opacity: opacity
              }}
            />
          );
        })}
      </div>

      {/* What I Heard Card */}
      <div className="flex-1 min-h-0 px-6 pt-3">
        <div className="h-full box-border p-[18px] bg-white border-[1.5px] border-[#C9DAD6] rounded-[20px] overflow-hidden flex flex-col shadow-sm">
          <div className="text-[13px] font-bold tracking-[0.06em] uppercase text-[#4A5A58]">
            {t.whatIHeard}
          </div>
          <div className="mt-2.5 text-[20px] sm:text-[22px] leading-[1.55] font-medium text-[#10201E]" aria-live="polite">
            {t.whatIHeardPlaceholder}
            <span className="inline-block w-[3px] h-[24px] bg-[#0B6B5F] align-text-bottom ml-1 animate-pulse" />
          </div>
        </div>
      </div>

      {/* Highlight Disclaimer */}
      <div className="flex-shrink-0 px-6 py-2.5 text-[13px] leading-[1.4] text-[#4A5A58] text-center">
        {t.disclaimer}
      </div>

      {/* Done Button */}
      <div className="flex-shrink-0 px-6 pb-7">
        <button
          type="button"
          onClick={() => navigateTo('confirm')}
          className="w-full flex items-center justify-center gap-2.5 min-h-[72px] rounded-[36px] bg-[#0B6B5F] hover:bg-[#08534A] text-white text-[24px] font-bold shadow-md active:scale-[0.98] transition-all"
        >
          <CheckIcon className="w-7 h-7" stroke="#FFFFFF" strokeWidth={2.6} />
          <span>{t.done}</span>
        </button>
      </div>
    </div>
  );
}
