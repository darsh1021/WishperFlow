import React from 'react';
import { usePrescription } from '../context/PrescriptionContext';
import { ChevronLeftIcon, CalendarIcon, PlayIcon, PauseIcon, WhatsAppIcon } from '../components/Icons';

export default function PatientCopyScreen() {
  const { t, prescription, duration, isPlayingAudio, audioProgress, toggleAudio, resetToNewPatient, navigateTo } = usePrescription();

  const formattedDuration = duration || t.dur30Days;
  const rx = prescription || {
    patientName: t.patientNamePlaceholder,
    medicines: [],
    followUp: {
      marathiTest: t.recheckSugar,
      marathiDate: t.followUpDate
    }
  };

  return (
    <div className="w-full h-full bg-[#F3F6F5] text-[#10201E] flex flex-col overflow-hidden font-sans">
      {/* Top Header */}
      <div className="flex-shrink-0 flex items-center justify-between px-6 pt-4 pb-2">
        <button
          type="button"
          onClick={() => navigateTo('confirm')}
          className="flex items-center gap-1.5 min-h-[48px] text-[16px] font-semibold text-[#4A5A58] hover:text-[#10201E] transition-colors"
        >
          <ChevronLeftIcon className="w-5 h-5" stroke="#4A5A58" strokeWidth={2.2} />
          <span>{t.doctorView}</span>
        </button>
        <span className="text-[13px] font-bold tracking-[0.06em] uppercase text-[#4A5A58] px-3 py-1.5 border-[1.5px] border-[#C9DAD6] rounded-[16px] bg-white shadow-xs">
          {t.whatThePatientGets}
        </span>
      </div>

      {/* Scrollable Patient Copy */}
      <div className="flex-1 min-h-0 overflow-y-auto px-6 pb-4 flex flex-col gap-3.5">
        {/* Main Prescription Card */}
        <div className="bg-white border-[1.5px] border-[#C9DAD6] rounded-[24px] p-4 sm:p-[18px] pb-2 shadow-sm">
          <div className="text-[15px] font-semibold text-[#4A5A58]">
            {t.doctorName}
          </div>
          <div className="text-[28px] sm:text-[30px] font-bold leading-[1.25] mt-0.5 text-[#10201E]">
            {rx.patientName || t.patientNamePlaceholder}, {t.yourMedicines}
          </div>

          {(rx.medicines || []).length > 0 ? (
            rx.medicines.map((m, idx) => (
              <div key={idx} className="mt-3.5 pt-3.5 pb-3.5 border-t-[1.5px] border-[#D5E0DD]">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="text-[28px] sm:text-[30px] font-bold text-[#10201E]">{m.name}</div>
                  <div className="text-[22px] font-bold text-[#0B6B5F]">{m.dose || '—'}</div>
                </div>
                <div className="mt-1.5 text-[22px] sm:text-[24px] font-semibold leading-[1.35] text-[#10201E]">
                  {m.howOften || '—'}
                </div>
                <div className="mt-0.5 text-[19px] sm:text-[20px] text-[#4A5A58] leading-[1.35]">
                  {formattedDuration}
                </div>
              </div>
            ))
          ) : (
            <div className="py-4 text-center text-sm text-[#4A5A58]">
              {t.noMedicinesYet}
            </div>
          )}
        </div>

        {/* Followup Reminder */}
        <div className="flex items-center gap-3.5 p-4 sm:px-[18px] sm:py-4 bg-[#DDEFEB] rounded-[20px] shadow-xs">
          <CalendarIcon className="w-[34px] h-[34px] text-[#0B6B5F] flex-shrink-0" stroke="#0B6B5F" strokeWidth={2} />
          <div className="flex-1">
            <div className="text-[18px] text-[#10201E]">{rx.followUp?.marathiTest || t.recheckSugar}</div>
            <div className="text-[24px] sm:text-[26px] font-bold text-[#0B6B5F]">{rx.followUp?.marathiDate || t.followUpDate}</div>
          </div>
        </div>

        {/* Audio Note Player */}
        <div className="p-3.5 sm:p-[18px] bg-white border-[1.5px] border-[#C9DAD6] rounded-[20px] shadow-sm">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={toggleAudio}
              aria-label={isPlayingAudio ? 'Pause voice note' : 'Play voice note'}
              className="w-[68px] h-[68px] rounded-full bg-[#0B6B5F] hover:bg-[#08534A] flex items-center justify-center flex-shrink-0 shadow-md active:scale-95 transition-all"
            >
              {isPlayingAudio ? (
                <PauseIcon className="w-[30px] h-[30px]" fill="#FFFFFF" />
              ) : (
                <PlayIcon className="w-[30px] h-[30px] ml-1" fill="#FFFFFF" />
              )}
            </button>
            <div className="flex-1 min-w-0">
              <div className="text-[22px] font-bold text-[#10201E]">{t.listen}</div>
              <div className="text-[16px] text-[#4A5A58]">{t.explainedSimpleWords}</div>
            </div>
          </div>

          {/* Progress bar */}
          <div aria-hidden="true" className="mt-3 h-2 rounded-[4px] bg-[#DDEFEB] overflow-hidden">
            <div
              className="h-2 rounded-[4px] bg-[#0B6B5F] transition-all duration-300"
              style={{ width: `${audioProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Action Buttons */}
      <div className="flex-shrink-0 px-6 py-3 pb-6 bg-white border-t-[1.5px] border-[#D5E0DD] flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => {
            alert('Prescription voice note prepared for WhatsApp sharing!');
          }}
          className="w-full flex items-center justify-center gap-2.5 min-h-[64px] rounded-[32px] bg-[#0B6B5F] hover:bg-[#08534A] text-white text-[20px] font-bold shadow-md active:scale-[0.98] transition-all"
        >
          <WhatsAppIcon className="w-6 h-6" stroke="#FFFFFF" strokeWidth={2} />
          <span>{t.sendOnWhatsApp}</span>
        </button>

        <button
          type="button"
          onClick={resetToNewPatient}
          className="w-full flex items-center justify-center min-h-[52px] rounded-[26px] border-2 border-[#0B6B5F] bg-white hover:bg-[#EAF4F1] text-[#0B6B5F] text-[18px] font-bold transition-colors"
        >
          {t.nextPatient}
        </button>
      </div>
    </div>
  );
}
