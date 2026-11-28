import React, { useState } from 'react';
import { usePrescription } from '../context/PrescriptionContext';
import { ChevronLeftIcon, CheckIcon, EditPenIcon, CalendarIcon, MicIcon } from '../components/Icons';

export default function ConfirmScreen() {
  const { t, prescription, duration, selectDuration, navigateTo } = usePrescription();
  const [editingMed, setEditingMed] = useState(null);

  const durationOptions = [
    { id: '30 days', label: t.dur30Days },
    { id: '60 days', label: t.dur60Days },
    { id: '90 days', label: t.dur90Days },
    { id: 'Ongoing', label: t.durOngoing }
  ];

  const durValue = duration ? (durationOptions.find(d => d.id === duration)?.label || duration) : t.notSaid;

  const rx = prescription || {
    initials: 'PT',
    patientName: t.patientNamePlaceholder,
    age: '—',
    date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
    bp: '—',
    sugar: '—',
    medicines: [],
    followUp: {
      test: t.followUpTest,
      date: t.followUpDate,
      note: t.reminderToPatient
    }
  };

  return (
    <div className="w-full h-full bg-[#F3F6F5] text-[#10201E] flex flex-col overflow-hidden font-sans">
      {/* Top Header */}
      <div className="flex-shrink-0 flex items-center gap-1 px-3 pt-4 pb-1">
        <button
          type="button"
          onClick={() => navigateTo('listening')}
          aria-label="Back to dictation"
          className="w-12 h-12 flex items-center justify-center text-[#10201E] hover:text-[#0B6B5F] transition-colors"
        >
          <ChevronLeftIcon className="w-6 h-6" stroke="#10201E" strokeWidth={2.2} />
        </button>
        <span className="text-[22px] font-bold text-[#10201E]">{t.checkPrescription}</span>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 min-h-0 overflow-y-auto px-6 py-1 flex flex-col gap-3.5">
        {/* Patient Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#DDEFEB] text-[#0B6B5F] font-bold text-[18px] flex items-center justify-center flex-shrink-0">
            {rx.initials || 'PT'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[24px] font-bold leading-tight text-[#10201E]">{rx.patientName || t.patientNamePlaceholder}</div>
            <div className="text-[16px] text-[#4A5A58]">{rx.age || '—'} · {rx.date}</div>
          </div>
        </div>

        {/* Vitals Row */}
        <div className="flex gap-2.5">
          <div className="flex-1 p-3 sm:p-3.5 bg-white border-[1.5px] border-[#C9DAD6] rounded-[16px] shadow-sm">
            <div className="text-[14px] font-semibold text-[#4A5A58]">{t.bloodPressure}</div>
            <div className="text-[26px] font-bold text-[#10201E]">{rx.bp || '—'}</div>
          </div>
          <div className="flex-1 p-3 sm:p-3.5 bg-white border-[1.5px] border-[#C9DAD6] rounded-[16px] shadow-sm">
            <div className="text-[14px] font-semibold text-[#4A5A58]">{t.sugar}</div>
            <div className="text-[26px] font-bold text-[#10201E]">{rx.sugar || '—'}</div>
          </div>
        </div>

        {/* Medicines */}
        {(rx.medicines || []).length > 0 ? (
          (rx.medicines || []).map((med, idx) => (
            <div key={med.num || idx} className="bg-white border-[1.5px] border-[#C9DAD6] rounded-[20px] p-3.5 sm:p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="text-[13px] font-bold tracking-[0.06em] uppercase text-[#0B6B5F]">
                  {t.medicine} {med.num || idx + 1}
                </div>
                <button
                  type="button"
                  onClick={() => setEditingMed(editingMed === idx ? null : idx)}
                  aria-label={`Edit ${med.name}`}
                  className="w-11 h-11 rounded-full bg-[#EAF4F1] flex items-center justify-center -mr-1.5 -my-1.5 hover:bg-[#DDEFEB] transition-colors"
                >
                  <EditPenIcon className="w-5 h-5" stroke="#0B6B5F" strokeWidth={2} />
                </button>
              </div>
              <div className="text-[26px] font-bold text-[#10201E] mt-0.5">{med.name}</div>

              {/* Fields Grid */}
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <div className="p-2 sm:px-2.5 sm:py-2 rounded-[12px] bg-[#F3F6F5]">
                  <div className="text-[13px] font-semibold text-[#4A5A58]">{t.dose}</div>
                  <div className="text-[18px] font-bold text-[#10201E]">{med.dose || '—'}</div>
                </div>

                <div className="p-2 sm:px-2.5 sm:py-2 rounded-[12px] bg-[#F3F6F5]">
                  <div className="text-[13px] font-semibold text-[#4A5A58]">{t.howOften}</div>
                  <div className="text-[18px] font-bold text-[#10201E]">{med.howOften || '—'}</div>
                </div>

                <div className="p-2 sm:px-2.5 sm:py-2 rounded-[12px] bg-[#F3F6F5]">
                  <div className="text-[13px] font-semibold text-[#4A5A58]">{t.when}</div>
                  <div className="text-[18px] font-bold text-[#10201E]">{med.when || '—'}</div>
                </div>

                <div className={`p-2 sm:px-2.5 sm:py-2 rounded-[12px] transition-colors ${
                  duration ? 'bg-[#F3F6F5]' : 'bg-[#FFF3DC]'
                }`}>
                  <div className={`text-[13px] font-semibold ${duration ? 'text-[#4A5A58]' : 'text-[#7A4A00]'}`}>
                    {t.forHowLong}
                  </div>
                  <div className={`text-[18px] font-bold ${duration ? 'text-[#10201E]' : 'text-[#7A4A00]'}`}>
                    {durValue}
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="p-4 bg-white border border-dashed border-[#C9DAD6] rounded-[16px] text-center text-sm text-[#4A5A58]">
            {t.noMedicinesYet}
          </div>
        )}

        {/* Come back for sugar test */}
        <div className="flex items-center gap-3 p-3 sm:px-4 sm:py-3 bg-white border-[1.5px] border-[#C9DAD6] rounded-[16px] shadow-sm">
          <CalendarIcon className="w-7 h-7 text-[#0B6B5F] flex-shrink-0" stroke="#0B6B5F" strokeWidth={2} />
          <div className="flex-1">
            <div className="text-[14px] font-semibold text-[#4A5A58]">{rx.followUp?.test || t.followUpTest}</div>
            <div className="text-[20px] font-bold text-[#10201E]">{rx.followUp?.date || t.followUpDate}</div>
            <div className="text-[14px] text-[#4A5A58]">{rx.followUp?.note || t.reminderToPatient}</div>
          </div>
        </div>

        {/* Duration Banner */}
        <div className="p-3.5 sm:p-4 bg-[#FFF3DC] border-2 border-[#B7791F] rounded-[20px] shadow-sm">
          <div className="text-[13px] font-bold tracking-[0.06em] uppercase text-[#7A4A00]">
            {t.duration}
          </div>
          <div className="mt-1 text-[18px] sm:text-[19px] font-bold text-[#10201E]">
            {t.durationQuestion}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {durationOptions.map((opt) => {
              const selected = duration === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => selectDuration(opt.id)}
                  className={`min-h-[52px] rounded-[26px] border-2 text-[18px] font-bold transition-all active:scale-[0.98] ${
                    selected
                      ? 'bg-[#0B6B5F] text-white border-[#0B6B5F] shadow-sm'
                      : 'bg-white text-[#10201E] border-[#7A4A00] hover:bg-[#FFF8EE]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Floating Actions */}
      <div className="flex-shrink-0 px-6 py-3 pb-6 bg-white border-t-[1.5px] border-[#D5E0DD] flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => navigateTo('listening')}
          className="w-full flex items-center justify-center gap-2.5 min-h-[52px] rounded-[26px] border-2 border-[#0B6B5F] bg-white text-[#0B6B5F] text-[18px] font-bold hover:bg-[#EAF4F1] transition-colors"
        >
          <MicIcon className="w-[22px] h-[22px]" stroke="#0B6B5F" strokeWidth={2} />
          <span>{t.speakCorrection}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (!duration) {
              selectDuration('30 days');
            }
            navigateTo('patient-copy');
          }}
          className="w-full flex items-center justify-center gap-2.5 min-h-[68px] rounded-[34px] bg-[#0B6B5F] hover:bg-[#08534A] text-white text-[22px] font-bold shadow-md active:scale-[0.98] transition-all"
        >
          <CheckIcon className="w-[26px] h-[26px]" stroke="#FFFFFF" strokeWidth={2.6} />
          <span>{t.confirmAndSend}</span>
        </button>
      </div>
    </div>
  );
}
