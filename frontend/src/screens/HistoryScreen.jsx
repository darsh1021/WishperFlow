import React from 'react';
import { usePrescription } from '../context/PrescriptionContext';
import { MicIcon, SpeakerIcon, ChevronRightIcon } from '../components/Icons';
import BottomNav from '../components/BottomNav';

export default function HistoryScreen() {
  const { t, patients, selectedPatient, setSelectedPatient, isReadingAloudHistory, toggleHistoryAudio, navigateTo } = usePrescription();

  const activePatient = selectedPatient || (patients.length > 0 ? patients[0] : null);

  return (
    <div className="w-full h-full bg-[#F3F6F5] text-[#10201E] flex flex-col overflow-hidden font-sans">
      {/* Header */}
      <div className="flex-shrink-0 px-6 pt-5 pb-1">
        <div className="text-[28px] font-bold text-[#10201E]">{t.patients}</div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 min-h-0 overflow-y-auto px-6 py-2 pb-4 flex flex-col gap-3.5">
        {/* Ask By Voice Banner */}
        <div className="flex items-center gap-3.5 p-3.5 sm:px-4 sm:py-3.5 bg-white border-[1.5px] border-[#C9DAD6] rounded-[20px] shadow-sm">
          <button
            type="button"
            onClick={() => navigateTo('listening')}
            aria-label="Ask a question by voice"
            className="w-16 h-16 rounded-full bg-[#0B6B5F] hover:bg-[#08534A] flex items-center justify-center flex-shrink-0 shadow-md active:scale-95 transition-all"
          >
            <MicIcon className="w-[30px] h-[30px]" stroke="#FFFFFF" strokeWidth={1.9} />
          </button>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-bold tracking-[0.06em] uppercase text-[#4A5A58]">
              {t.askByVoice}
            </div>
            <div className="text-[17px] sm:text-[18px] font-semibold leading-[1.35] text-[#10201E]">
              {activePatient ? t.whatDidIGivePrompt.replace('{name}', activePatient.name) : t.askByVoicePlaceholder}
            </div>
          </div>
        </div>

        {/* Highlighted Patient Visit Card */}
        {activePatient ? (
          <div className="bg-white border-2 border-[#0B6B5F] rounded-[22px] p-4 sm:px-[18px] sm:py-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[24px] font-bold leading-tight text-[#10201E]">{activePatient.name}</div>
                <div className="text-[16px] text-[#4A5A58]">{t.lastVisit} · {activePatient.lastVisitDate}</div>
              </div>
              <button
                type="button"
                onClick={toggleHistoryAudio}
                aria-label={isReadingAloudHistory ? 'Stop reading aloud' : 'Read this aloud'}
                aria-pressed={isReadingAloudHistory}
                className={`w-[52px] h-[52px] rounded-full border-2 border-[#0B6B5F] flex items-center justify-center flex-shrink-0 transition-all ${
                  isReadingAloudHistory ? 'bg-[#0B6B5F] text-white' : 'bg-white text-[#0B6B5F] hover:bg-[#EAF4F1]'
                }`}
              >
                <SpeakerIcon className="w-[26px] h-[26px]" stroke={isReadingAloudHistory ? '#FFFFFF' : '#0B6B5F'} strokeWidth={2} />
              </button>
            </div>

            {/* Past Medicines */}
            {activePatient.lastMeds && activePatient.lastMeds.length > 0 && (
              <div className="mt-3 flex flex-col gap-2">
                {activePatient.lastMeds.map((med, idx) => (
                  <div key={idx} className="p-2.5 sm:px-3 sm:py-2.5 bg-[#F3F6F5] rounded-[12px]">
                    <div className="text-[19px] sm:text-[20px] font-bold text-[#10201E]">
                      {med.name} <span className="text-[#0B6B5F]">{med.dose}</span>
                    </div>
                    <div className="text-[16px] sm:text-[17px] text-[#10201E]">{med.how}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Vitals */}
            <div className="mt-3 flex gap-2.5">
              <div className="flex-1 p-2 sm:px-3 sm:py-2 bg-[#F3F6F5] rounded-[12px]">
                <div className="text-[13px] font-semibold text-[#4A5A58]">{t.bloodPressure}</div>
                <div className="text-[18px] font-bold text-[#10201E]">{activePatient.bp || '—'}</div>
              </div>
              <div className="flex-1 p-2 sm:px-3 sm:py-2 bg-[#F3F6F5] rounded-[12px]">
                <div className="text-[13px] font-semibold text-[#4A5A58]">{t.sugar}</div>
                <div className="text-[18px] font-bold text-[#10201E]">{activePatient.sugar || '—'}</div>
              </div>
            </div>

            <div className="mt-2.5 text-[14px] text-[#4A5A58]">
              {t.shownExactly}
            </div>
          </div>
        ) : (
          <div className="p-6 bg-white border border-dashed border-[#C9DAD6] rounded-[20px] text-center text-sm text-[#4A5A58]">
            {t.noPatientRecordsYet}
          </div>
        )}

        {/* All Patients List */}
        <div>
          <div className="text-[15px] font-bold text-[#4A5A58] mb-1.5">{t.allPatients}</div>
          {patients.length > 0 ? (
            patients.map((p) => {
              const isSelected = p.id === activePatient?.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPatient(p)}
                  className={`w-full text-left flex items-center gap-3 min-h-[64px] border-t-[1.5px] border-[#D5E0DD] px-1 hover:bg-white/70 rounded-lg transition-colors ${
                    isSelected ? 'bg-white/80' : ''
                  }`}
                >
                  <div className="w-11 h-11 rounded-full bg-[#DDEFEB] text-[#0B6B5F] font-bold text-[16px] flex items-center justify-center flex-shrink-0">
                    {p.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[18px] sm:text-[19px] font-semibold text-[#10201E] truncate">{p.name}</div>
                    <div className="text-[14px] text-[#4A5A58] truncate">{p.meta}</div>
                  </div>
                  <ChevronRightIcon className="w-5 h-5 text-[#4A5A58]" stroke="#4A5A58" strokeWidth={2.2} />
                </button>
              );
            })
          ) : (
            <div className="py-3 text-xs text-[#4A5A58] text-center">
              {t.noRecentPatients}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
