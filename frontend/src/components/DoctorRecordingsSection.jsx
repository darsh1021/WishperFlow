import React, { useState, useMemo, useEffect, useRef } from 'react';
import { usePrescription } from '../context/PrescriptionContext';
import {
  MicIcon,
  PlayIcon,
  PauseIcon,
  CalendarIcon,
  CheckIcon,
  ChevronRightIcon,
  WhatsAppIcon
} from './Icons';

export default function DoctorRecordingsSection() {
  const {
    t,
    currentDoctor,
    logout,
    doctorRecordings,
    deleteDoctorRecording,
    loadRecordingIntoPrescription,
    playRecordingAudio,
    playingRecordingId,
    playbackProgress,
    setActiveMainTab,
    activeRecordingId,
    setActiveRecordingId,
    prescription,
    duration,
    selectDuration,
    isPrescriptionConfirmed,
    setIsPrescriptionConfirmed,
    updatePrescriptionField,
    addMedicine,
    removeMedicine,
    confirmAndSavePrescription,
    markPatientWhatsAppShared,
    selectedPatient,
    language,
    patientLanguage,
    setPatientLanguage,
    resetToNewPatient,
    showToast
  } = usePrescription();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedTranscriptId, setExpandedTranscriptId] = useState(null);

  // Check & Accept editor local state & input refs
  const patientNameInputRef = useRef(null);
  const phoneInputRef = useRef(null);
  const [formErrors, setFormErrors] = useState({ patientName: false, phone: false });
  const [patientPhone, setPatientPhone] = useState('');
  const [whatsappError, setWhatsappError] = useState('');
  const [acceptNotice, setAcceptNotice] = useState('');
  const [showAddMedForm, setShowAddMedForm] = useState(false);
  const [newMedName, setNewMedName] = useState('');
  const [newMedDose, setNewMedDose] = useState('');
  const [newMedFreq, setNewMedFreq] = useState('Once daily');
  const [newMedWhen, setNewMedWhen] = useState('After food');

  const durationOptions = [
    { id: '30 days', label: t.dur30Days },
    { id: '60 days', label: t.dur60Days },
    { id: '90 days', label: t.dur90Days },
    { id: 'Ongoing', label: t.durOngoing }
  ];

  const frequencyOptions = [
    { id: 'Once daily', label: t.freqOnceDaily },
    { id: 'Twice daily', label: t.freqTwiceDaily },
    { id: 'Thrice daily', label: t.freqThriceDaily },
    { id: 'When needed', label: t.freqWhenNeeded }
  ];

  const timingOptions = [
    { id: 'After food', label: t.timingAfterFood },
    { id: 'Before food', label: t.timingBeforeFood },
    { id: 'Empty stomach', label: t.timingEmptyStomach },
    { id: 'At bedtime', label: t.timingAtBedtime },
    { id: 'Not said', label: t.timingNotSaid }
  ];

  const activeRecording = useMemo(
    () => doctorRecordings.find((r) => r.id === activeRecordingId) || null,
    [doctorRecordings, activeRecordingId]
  );

  useEffect(() => {
    if (prescription?.phone) {
      setPatientPhone(prescription.phone);
    } else if (selectedPatient?.phone && prescription?.patientName?.toLowerCase() === selectedPatient?.name?.toLowerCase()) {
      setPatientPhone(selectedPatient.phone);
    } else {
      setPatientPhone('');
    }
    setWhatsappError('');
    setAcceptNotice('');
  }, [activeRecordingId, prescription?.phone]);

  // Filter recordings
  const filteredRecordings = useMemo(() => {
    return doctorRecordings.filter((rec) => {
      const matchesSearch =
        !searchTerm.trim() ||
        rec.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rec.rawTranscript?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (rec.parsed?.medicines || []).some((m) =>
          m.name?.toLowerCase().includes(searchTerm.toLowerCase())
        );

      const matchesStatus =
        statusFilter === 'all' ||
        rec.status?.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [doctorRecordings, searchTerm, statusFilter]);

  const totalDurationMinutes = useMemo(() => {
    const sec = doctorRecordings.reduce((sum, r) => sum + (r.durationSec || 24), 0);
    return Math.max(1, Math.round(sec / 60));
  }, [doctorRecordings]);

  const translateFrequency = (freq) => {
    const match = frequencyOptions.find((f) => f.id === freq);
    return match ? match.label : freq;
  };

  const translateTiming = (when) => {
    const match = timingOptions.find((w) => w.id === when);
    return match ? match.label : when;
  };

  const translateDurationVal = (dur) => {
    if (!dur) return t.notSaid;
    const match = durationOptions.find((d) => d.id === dur);
    return match ? match.label : dur;
  };

  const normalizeWhatsAppNumber = (raw = '') => {
    const digits = raw.replace(/\D/g, '');
    if (digits.length === 10) return `91${digits}`;
    if (digits.length >= 11 && digits.length <= 15) return digits;
    return null;
  };

  const handleOpenRecording = (rec) => {
    loadRecordingIntoPrescription(rec);
    setAcceptNotice('');
    setWhatsappError('');
  };

  const handleAddMedicineSubmit = (e) => {
    e.preventDefault();
    if (!newMedName.trim()) {
      showToast('⚠️ Please enter a medicine name.', 'warning');
      return;
    }
    addMedicine({
      name: newMedName.trim(),
      dose: newMedDose.trim() || '—',
      howOften: newMedFreq,
      when: newMedWhen,
      forHowLong: duration || t.notSaid
    });
    showToast(`Added ${newMedName.trim()} to prescription.`, 'success');
    setNewMedName('');
    setNewMedDose('');
    setShowAddMedForm(false);
    setIsPrescriptionConfirmed(false);
  };

  const validatePrescriptionForm = () => {
    const patientName = prescription?.patientName?.trim();
    if (!patientName) {
      setFormErrors((prev) => ({ ...prev, patientName: true }));
      showToast('⚠️ Patient Name is missing. Please enter the patient name.', 'error');
      patientNameInputRef.current?.focus();
      return null;
    }

    const cleanPhone = patientPhone.trim();
    if (!cleanPhone) {
      setFormErrors((prev) => ({ ...prev, phone: true }));
      showToast('⚠️ WhatsApp mobile number is missing. Please enter the patient\'s mobile number.', 'error');
      phoneInputRef.current?.focus();
      return null;
    }

    const waNumber = normalizeWhatsAppNumber(cleanPhone);
    if (!waNumber) {
      setFormErrors((prev) => ({ ...prev, phone: true }));
      showToast('⚠️ Invalid mobile number. Please enter a valid 10-digit WhatsApp number (e.g. 9822012345).', 'error');
      phoneInputRef.current?.focus();
      return null;
    }

    setFormErrors({ patientName: false, phone: false });
    return { patientName, cleanPhone, waNumber };
  };

  const handleConfirmAndSend = async () => {
    const validated = validatePrescriptionForm();
    if (!validated) return;

    const { patientName, cleanPhone, waNumber } = validated;

    if (!duration) {
      selectDuration('30 days');
      showToast('Prescription duration defaulted to 30 days.', 'info');
    }

    if (!prescription.medicines || prescription.medicines.length === 0) {
      showToast('Notice: No medicines are recorded in this prescription.', 'warning');
    }

    try {
      const activePatient = await confirmAndSavePrescription(cleanPhone);
      showToast(`✓ Prescription confirmed & saved for ${patientName}`, 'success');

      const message = generatePatientWhatsAppMessage(patientLanguage);
      window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
      const sharedAt = await markPatientWhatsAppShared(activePatient?.id, cleanPhone);

      const langName = patientLanguage === 'mr' ? 'Marathi' : patientLanguage === 'hi' ? 'Hindi' : 'English';
      showToast(`✓ WhatsApp opened with ${langName} prescription for +${waNumber}`, 'success');
      setAcceptNotice(`Shared on WhatsApp in ${langName} to +${waNumber} at ${sharedAt}`);
    } catch (err) {
      showToast(`Failed to confirm prescription: ${err.message}`, 'error');
    }
  };

  const generatePatientWhatsAppMessage = (targetLang = patientLanguage) => {
    if (!prescription) return '';
    const dateStr = prescription.date || new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const clinic = currentDoctor?.clinicName || 'Bolo-Rx Clinic';
    const doctorName = currentDoctor?.name || 'Dr. Deshmukh';
    const docRole = currentDoctor?.role || 'Physician';

    if (targetLang === 'mr') {
      const freqMr = {
        'Once daily': 'दिवसातून एकदा (Once daily)',
        'Twice daily': 'दिवसातून दोनदा (Twice daily)',
        'Thrice daily': 'दिवसातून तीनदा (Thrice daily)',
        'When needed': 'गरज असल्यास (When needed)'
      };
      const whenMr = {
        'After food': 'जेवणानंतर (After food)',
        'Before food': 'जेवणापूर्वी (Before food)',
        'Empty stomach': 'उपाशीपोटी (Empty stomach)',
        'At bedtime': 'झोपताना (At bedtime)',
        'Not said': 'सांगितल्यानुसार'
      };
      const durMr = {
        '30 days': '३० दिवस (30 days)',
        '60 days': '६० दिवस (60 days)',
        '90 days': '९० दिवस (90 days)',
        'Ongoing': 'सुरू ठेवा (Ongoing)'
      };

      const medsLines = (prescription.medicines || [])
        .map((m, i) => `${i + 1}. *${m.name}* (${m.dose || '—'})\n   ▶ वेळ: ${freqMr[m.howOften] || m.howOften}, ${whenMr[m.when] || m.when}\n   ▶ कालावधी: ${durMr[duration || m.forHowLong] || duration || m.forHowLong || '३० दिवस'}`)
        .join('\n\n');

      return [
        `🏥 *${clinic}*`,
        `👨‍⚕️ *${doctorName}* (${docRole})`,
        `📅 तारीख: ${dateStr}`,
        `────────────────────`,
        `👤 *रुग्णाचे नाव:* ${prescription.patientName}${prescription.age ? ` (वय: ${prescription.age} वर्षे)` : ''}`,
        `🩺 *रक्तदाब (BP):* ${prescription.bp || '—'}  |  *साखर (Sugar):* ${prescription.sugar || '—'}`,
        `────────────────────`,
        `💊 *औषधांचा तपशील (Prescribed Medicines):*`,
        medsLines || 'कोणतीही औषधे नोंदवली नाहीत',
        `────────────────────`,
        prescription?.followUp?.test
          ? `📅 *पुढील तपासणी (Follow-up):*\n${prescription.followUp.test} — ${prescription.followUp.date || 'दोन आठवड्यांत'}`
          : `📅 *पुढील तपासणी:* दोन आठवड्यांत पुन्हा भेटा`,
        `────────────────────`,
        `ℹ️ _कृपया डॉक्टरांच्या सल्ल्यानुसार औषधे वेळेवर घ्या. काही अडचण असल्यास क्लिनिकशी त्वरित संपर्क साधा._`
      ].filter(Boolean).join('\n');
    }

    if (targetLang === 'hi') {
      const freqHi = {
        'Once daily': 'दिन में एक बार (Once daily)',
        'Twice daily': 'दिन में दो बार (Twice daily)',
        'Thrice daily': 'दिन में तीन बार (Thrice daily)',
        'When needed': 'जरूरत पड़ने पर (When needed)'
      };
      const whenHi = {
        'After food': 'खाने के बाद (After food)',
        'Before food': 'खाने से पहले (Before food)',
        'Empty stomach': 'खाली पेट (Empty stomach)',
        'At bedtime': 'सोते समय (At bedtime)',
        'Not said': 'बताए अनुसार'
      };
      const durHi = {
        '30 days': '30 दिन (30 days)',
        '60 days': '60 दिन (60 days)',
        '90 days': '90 दिन (90 days)',
        'Ongoing': 'जारी रखें (Ongoing)'
      };

      const medsLines = (prescription.medicines || [])
        .map((m, i) => `${i + 1}. *${m.name}* (${m.dose || '—'})\n   ▶ समय: ${freqHi[m.howOften] || m.howOften}, ${whenHi[m.when] || m.when}\n   ▶ अवधि: ${durHi[duration || m.forHowLong] || duration || m.forHowLong || '30 दिन'}`)
        .join('\n\n');

      return [
        `🏥 *${clinic}*`,
        `👨‍⚕️ *${doctorName}* (${docRole})`,
        `📅 दिनांक: ${dateStr}`,
        `────────────────────`,
        `👤 *मरीज़ का नाम:* ${prescription.patientName}${prescription.age ? ` (उम्र: ${prescription.age} वर्ष)` : ''}`,
        `🩺 *रक्तचाप (BP):* ${prescription.bp || '—'}  |  *शुगर (Sugar):* ${prescription.sugar || '—'}`,
        `────────────────────`,
        `💊 *दवाइयों का विवरण (Prescribed Medicines):*`,
        medsLines || 'कोई दवा दर्ज नहीं है',
        `────────────────────`,
        prescription?.followUp?.test
          ? `📅 *अगली जांच (Follow-up):*\n${prescription.followUp.test} — ${prescription.followUp.date || 'दो सप्ताह में'}`
          : `📅 *अगली जांच:* दो सप्ताह में पुनः संपर्क करें`,
        `────────────────────`,
        `ℹ️ _कृपया डॉक्टर की सलाह के अनुसार दवाइयां समय पर लें। कोई परेशानी होने पर तुरंत क्लिनिक से संपर्क करें।_`
      ].filter(Boolean).join('\n');
    }

    // Default: English
    const medsLines = (prescription.medicines || [])
      .map((m, i) => `${i + 1}. *${m.name}* (${m.dose || '—'})\n   ▶ Timing: ${m.howOften || 'Once daily'}, ${m.when || 'After food'}\n   ▶ Duration: ${duration || m.forHowLong || '30 days'}`)
      .join('\n\n');

    return [
      `🏥 *${clinic}*`,
      `👨‍⚕️ *${doctorName}* (${docRole})`,
      `📅 Date: ${dateStr}`,
      `────────────────────`,
      `👤 *Patient:* ${prescription.patientName}${prescription.age ? ` (Age: ${prescription.age})` : ''}`,
      `🩺 *BP:* ${prescription.bp || '—'}  |  *Sugar:* ${prescription.sugar || '—'}`,
      `────────────────────`,
      `💊 *Prescribed Medicines:*`,
      medsLines || 'No medicines listed',
      `────────────────────`,
      prescription?.followUp?.test
        ? `📅 *Follow-up:*\n${prescription.followUp.test} — ${prescription.followUp.date || 'In two weeks'}`
        : `📅 *Follow-up:* In two weeks`,
      `────────────────────`,
      `ℹ️ _Take medicines as advised by doctor. Contact clinic for any queries._`
    ].filter(Boolean).join('\n');
  };

  const handleShareOnWhatsApp = async () => {
    if (!prescription?.patientName) return;
    setWhatsappError('');

    const waNumber = normalizeWhatsAppNumber(patientPhone);
    if (!waNumber) {
      setWhatsappError('Please enter a valid 10-digit WhatsApp mobile number (e.g. 9822012345).');
      return;
    }

    let activePatient = selectedPatient;
    if (!isPrescriptionConfirmed || !activePatient || activePatient.name.toLowerCase() !== prescription.patientName.trim().toLowerCase()) {
      activePatient = await confirmAndSavePrescription(patientPhone.trim());
    }

    const message = generatePatientWhatsAppMessage(patientLanguage);

    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    const sharedAt = await markPatientWhatsAppShared(activePatient?.id, patientPhone.trim());
    setAcceptNotice(`Shared on WhatsApp in ${patientLanguage === 'mr' ? 'मराठी' : patientLanguage === 'hi' ? 'हिन्दी' : 'English'} to +${waNumber} at ${sharedAt}`);
  };

  const handleDelete = (id, e) => {
    e.stopPropagation();
    if (window.confirm(t.confirmDeleteRecording)) {
      if (activeRecordingId === id) setActiveRecordingId(null);
      deleteDoctorRecording(id);
    }
  };

  const handleDownload = (rec, e) => {
    e.stopPropagation();
    const source = rec.audioBlobUrl || rec.audioUrl;
    if (source) {
      const a = document.createElement('a');
      a.href = source;
      a.download = `${rec.patientName || 'recording'}_${rec.dateFormatted || 'bolo-rx'}.webm`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else {
      const blob = new Blob([rec.rawTranscript || ''], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${rec.patientName || 'recording'}_transcript.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const toggleExpandTranscript = (id, e) => {
    e.stopPropagation();
    setExpandedTranscriptId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="flex flex-col gap-6">
      {/* 1. Specific Doctor Profile Banner */}
      <div className="bg-white rounded-2xl border border-[#C9DAD6] p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-5 border-b border-[#D5E0DD]">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl bg-[#DDEFEB] text-[#0B6B5F] text-xl font-bold flex items-center justify-center border border-[#B8DDD5] shadow-xs">
                {currentDoctor.initials}
              </div>
              <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full"></span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-[#10201E]">
                  {currentDoctor.name}
                </h1>
                <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-[#DDEFEB] text-[#0B6B5F]">
                  {currentDoctor.regNo}
                </span>
              </div>
              <p className="text-xs text-[#4A5A58] mt-0.5">
                {currentDoctor.title} · {currentDoctor.role}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#C9DAD6] bg-[#F3F6F5] hover:bg-[#E3ECE9] text-xs font-bold text-[#4A5A58] hover:text-[#10201E] transition-colors"
            >
              <span>🚪</span>
              <span>{t.logoutBtn || 'Logout'}</span>
            </button>
          </div>
        </div>

        {/* Doctor Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5">
          <div className="bg-[#F8FAF9] p-3.5 rounded-xl border border-[#E3ECE9]">
            <div className="text-xs font-semibold text-[#4A5A58]">{t.recordingsVault}</div>
            <div className="text-xl font-black text-[#0B6B5F] mt-1">
              {doctorRecordings.length}{' '}
              <span className="text-xs font-normal text-[#4A5A58]">files</span>
            </div>
          </div>

          <div className="bg-[#F8FAF9] p-3.5 rounded-xl border border-[#E3ECE9]">
            <div className="text-xs font-semibold text-[#4A5A58]">{t.totalDurationLabel}</div>
            <div className="text-xl font-black text-[#10201E] mt-1">
              ~{totalDurationMinutes}{' '}
              <span className="text-xs font-normal text-[#4A5A58]">min</span>
            </div>
          </div>

          <div className="bg-[#F8FAF9] p-3.5 rounded-xl border border-[#E3ECE9]">
            <div className="text-xs font-semibold text-[#4A5A58]">Primary Languages</div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-white border border-[#D5E0DD] text-[#0B6B5F]">मराठी</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-white border border-[#D5E0DD] text-[#0B6B5F]">हिन्दी</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-white border border-[#D5E0DD] text-[#0B6B5F]">EN</span>
            </div>
          </div>

          <div className="bg-[#F8FAF9] p-3.5 rounded-xl border border-[#E3ECE9] flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-[#4A5A58]">New Recording</div>
              <div className="text-xs text-[#0B6B5F] font-bold mt-1">Ready in Workstation</div>
            </div>
            <button
              type="button"
              onClick={() => setActiveMainTab('workstation')}
              className="p-2 rounded-lg bg-[#0B6B5F] text-white hover:bg-[#08534A] transition-colors"
              title="Open Dictation Workstation"
            >
              <MicIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Check & Accept Prescription Interface (Opened when a recording is clicked) */}
      {activeRecording && prescription && (
        <section className="bg-white rounded-2xl border-2 border-[#0B6B5F] p-5 sm:p-6 shadow-md flex flex-col gap-5">
          {/* Review Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#D5E0DD]">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setActiveRecordingId(null)}
                className="px-3 py-1.5 rounded-lg bg-[#F3F6F5] hover:bg-[#E3ECE9] text-xs font-bold text-[#4A5A58]"
              >
                ← Close Review
              </button>
              <span className={`text-xs px-3 py-1 rounded-full font-bold ${
                isPrescriptionConfirmed
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-[#FFF3DC] text-[#7A4A00]'
              }`}>
                {isPrescriptionConfirmed ? '✓ Accepted & Confirmed' : '⏳ Check Format · Pending Accept'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => playRecordingAudio(activeRecording)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#DDEFEB] text-[#0B6B5F] text-xs font-bold hover:bg-[#C9E5DF]"
            >
              {playingRecordingId === activeRecording.id ? (
                <><PauseIcon className="w-3.5 h-3.5" /><span>Pause Audio</span></>
              ) : (
                <><PlayIcon className="w-3.5 h-3.5" /><span>Play Recording ({activeRecording.durationFormatted || '0:24'})</span></>
              )}
            </button>
          </div>

          {/* Raw Transcript Reference */}
          {activeRecording.rawTranscript && (
            <div className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#D5E0DD]">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#0B6B5F] mb-1">
                Groq Whisper Transcript ({activeRecording.language?.toUpperCase()})
              </div>
              <p className="text-xs text-[#10201E] leading-relaxed font-mono">{activeRecording.rawTranscript}</p>
            </div>
          )}

          {/* Patient Header & WhatsApp Phone */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D5E0DD] pb-3">
            <div className="flex items-center gap-3 flex-1 min-w-[240px]">
              <div className="w-11 h-11 rounded-full bg-[#DDEFEB] text-[#0B6B5F] font-bold text-base flex items-center justify-center shrink-0">
                {prescription.initials || 'PT'}
              </div>
              <div className="flex-1 min-w-[180px]">
                <input
                  ref={patientNameInputRef}
                  type="text"
                  value={prescription.patientName || ''}
                  onChange={(e) => {
                    updatePrescriptionField('patientName', e.target.value);
                    if (e.target.value.trim()) setFormErrors((prev) => ({ ...prev, patientName: false }));
                    setIsPrescriptionConfirmed(false);
                  }}
                  placeholder={t.patientNamePlaceholder || 'Patient Name *'}
                  className={`text-xl font-bold text-[#10201E] bg-transparent border-b outline-none w-full transition-colors ${
                    formErrors.patientName
                      ? 'border-red-500 bg-red-50/60 px-2 py-0.5 rounded text-red-900 placeholder:text-red-400'
                      : 'border-transparent hover:border-[#C9DAD6] focus:border-[#0B6B5F]'
                  }`}
                />
                {formErrors.patientName && (
                  <span className="text-[11px] font-bold text-red-600 block mt-0.5">
                    ⚠️ Patient name is required
                  </span>
                )}
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <input
                    type="text"
                    value={prescription.age || ''}
                    onChange={(e) => updatePrescriptionField('age', e.target.value)}
                    placeholder={t.agePlaceholder || 'Age (e.g. 45 yrs)'}
                    className="text-xs text-[#4A5A58] bg-transparent border-b border-transparent hover:border-[#C9DAD6] focus:border-[#0B6B5F] outline-none w-24"
                  />
                  <span className="text-xs text-[#4A5A58]">·</span>
                  <div className="flex flex-col">
                    <input
                      ref={phoneInputRef}
                      type="tel"
                      value={patientPhone}
                      onChange={(e) => {
                        setPatientPhone(e.target.value);
                        updatePrescriptionField('phone', e.target.value);
                        if (e.target.value.trim()) setFormErrors((prev) => ({ ...prev, phone: false }));
                        setWhatsappError('');
                      }}
                      placeholder="WhatsApp No. (+91 98...)"
                      className={`text-xs font-semibold px-2.5 py-1 rounded border outline-none w-48 transition-colors ${
                        formErrors.phone
                          ? 'border-red-500 bg-red-50 text-red-700 placeholder:text-red-400'
                          : 'border-[#C9DAD6] focus:border-[#0B6B5F] bg-[#F3F6F5] text-[#0B6B5F]'
                      }`}
                    />
                    {formErrors.phone && (
                      <span className="text-[10px] font-bold text-red-600 mt-0.5">
                        ⚠️ 10-digit number required
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-[#4A5A58]">·</span>
                  <span className="text-xs text-[#4A5A58]">{prescription.date || activeRecording.dateFormatted}</span>
                </div>
              </div>
            </div>
            <span className="text-xs font-bold px-3 py-1 bg-[#DDEFEB] text-[#0B6B5F] rounded-full">
              {t.checkPrescription}
            </span>
          </div>

          {/* Vitals */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="p-3.5 bg-[#F3F6F5] rounded-xl border border-[#D5E0DD]">
              <label className="block text-xs font-semibold text-[#4A5A58]">{t.bloodPressure}</label>
              <input
                type="text"
                value={prescription.bp || ''}
                onChange={(e) => updatePrescriptionField('bp', e.target.value)}
                placeholder="e.g. 120/80"
                className="text-2xl font-bold text-[#10201E] bg-transparent outline-none w-full mt-0.5 placeholder:text-gray-300 placeholder:text-lg"
              />
            </div>
            <div className="p-3.5 bg-[#F3F6F5] rounded-xl border border-[#D5E0DD]">
              <label className="block text-xs font-semibold text-[#4A5A58]">{t.sugar}</label>
              <input
                type="text"
                value={prescription.sugar || ''}
                onChange={(e) => updatePrescriptionField('sugar', e.target.value)}
                placeholder="e.g. 140"
                className="text-2xl font-bold text-[#10201E] bg-transparent outline-none w-full mt-0.5 placeholder:text-gray-300 placeholder:text-lg"
              />
            </div>
          </div>

          {/* Medicines */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#10201E]">
                {t.medicines} ({prescription.medicines?.length || 0})
              </span>
              <button
                type="button"
                onClick={() => setShowAddMedForm(!showAddMedForm)}
                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-[#EAF4F1] text-[#0B6B5F] hover:bg-[#DDEFEB] transition-colors"
              >
                {showAddMedForm ? t.cancelBtn : t.addMedicine}
              </button>
            </div>

            {showAddMedForm && (
              <form onSubmit={handleAddMedicineSubmit} className="p-4 rounded-xl border border-[#0B6B5F] bg-[#F8FAF9] flex flex-col gap-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#0B6B5F]">{t.newMedicineEntry}</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#4A5A58] mb-1">{t.medicineName}</label>
                    <input
                      type="text"
                      required
                      value={newMedName}
                      onChange={(e) => setNewMedName(e.target.value)}
                      placeholder="e.g. Paracetamol"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#C9DAD6] rounded-lg outline-none focus:border-[#0B6B5F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4A5A58] mb-1">{t.dose}</label>
                    <input
                      type="text"
                      value={newMedDose}
                      onChange={(e) => setNewMedDose(e.target.value)}
                      placeholder={t.dosePlaceholder}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#C9DAD6] rounded-lg outline-none focus:border-[#0B6B5F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4A5A58] mb-1">{t.frequency}</label>
                    <select
                      value={newMedFreq}
                      onChange={(e) => setNewMedFreq(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#C9DAD6] rounded-lg outline-none focus:border-[#0B6B5F]"
                    >
                      {frequencyOptions.map((opt) => <option key={opt.id} value={opt.id}>{opt.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4A5A58] mb-1">{t.timing}</label>
                    <select
                      value={newMedWhen}
                      onChange={(e) => setNewMedWhen(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#C9DAD6] rounded-lg outline-none focus:border-[#0B6B5F]"
                    >
                      {timingOptions.map((opt) => <option key={opt.id} value={opt.id}>{opt.label}</option>)}
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2 mt-1">
                  <button type="button" onClick={() => setShowAddMedForm(false)} className="px-3 py-1.5 text-xs font-semibold text-[#4A5A58]">{t.cancelBtn}</button>
                  <button type="submit" className="px-4 py-1.5 text-xs font-bold bg-[#0B6B5F] text-white rounded-lg hover:bg-[#08534A]">{t.add}</button>
                </div>
              </form>
            )}

            {prescription.medicines && prescription.medicines.length > 0 ? (
              prescription.medicines.map((med, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-[#C9DAD6] bg-white shadow-2xs">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0B6B5F]">{t.medicine} {idx + 1}</span>
                    <button type="button" onClick={() => removeMedicine(idx)} className="text-xs text-red-500 hover:text-red-700 font-semibold">{t.remove}</button>
                  </div>
                  <div className="text-xl font-bold text-[#10201E]">{med.name}</div>
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="p-2 sm:p-2.5 bg-[#F3F6F5] rounded-lg">
                      <span className="text-xs text-[#4A5A58] font-semibold">{t.dose}</span>
                      <div className="text-base font-bold text-[#10201E]">{med.dose || '—'}</div>
                    </div>
                    <div className="p-2 sm:p-2.5 bg-[#F3F6F5] rounded-lg">
                      <span className="text-xs text-[#4A5A58] font-semibold">{t.howOften}</span>
                      <div className="text-base font-bold text-[#10201E]">{translateFrequency(med.howOften)}</div>
                    </div>
                    <div className="p-2 sm:p-2.5 bg-[#F3F6F5] rounded-lg">
                      <span className="text-xs text-[#4A5A58] font-semibold">{t.when}</span>
                      <div className="text-base font-bold text-[#10201E]">{translateTiming(med.when)}</div>
                    </div>
                    <div className={`p-2 sm:p-2.5 rounded-lg transition-colors ${duration ? 'bg-[#F3F6F5]' : 'bg-[#FFF3DC]'}`}>
                      <span className={`text-xs font-semibold ${duration ? 'text-[#4A5A58]' : 'text-[#7A4A00]'}`}>{t.forHowLong}</span>
                      <div className={`text-base font-bold ${duration ? 'text-[#10201E]' : 'text-[#7A4A00]'}`}>{translateDurationVal(duration || med.forHowLong)}</div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 rounded-xl border border-dashed border-[#C9DAD6] bg-[#F8FAF9] text-center">
                <p className="text-sm text-[#4A5A58]">{t.noMedicinesYet}</p>
              </div>
            )}
          </div>

          {/* Follow-up */}
          <div className="flex items-center gap-3 p-3.5 bg-white border border-[#C9DAD6] rounded-xl">
            <CalendarIcon className="w-6 h-6 text-[#0B6B5F] flex-shrink-0" />
            <div className="flex-1">
              <input
                type="text"
                value={prescription?.followUp?.test || ''}
                onChange={(e) => updatePrescriptionField('followUp', { ...prescription?.followUp, test: e.target.value })}
                placeholder={t.followUpPlaceholder}
                className="text-sm text-[#4A5A58] bg-transparent outline-none w-full"
              />
              <input
                type="text"
                value={prescription?.followUp?.date || ''}
                onChange={(e) => updatePrescriptionField('followUp', { ...prescription?.followUp, date: e.target.value })}
                placeholder={t.followUpDate}
                className="text-base font-bold text-[#10201E] bg-transparent outline-none w-full"
              />
            </div>
          </div>

          {/* Duration Selector */}
          <div className="p-4 sm:p-5 bg-[#FFF3DC] border-2 border-[#B7791F] rounded-xl shadow-xs">
            <div className="text-xs font-bold uppercase tracking-wider text-[#7A4A00]">{t.duration}</div>
            <p className="text-base sm:text-lg font-bold text-[#10201E] mt-0.5">{t.durationQuestionShort}</p>
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
              {durationOptions.map((opt) => {
                const isSelected = duration === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => selectDuration(opt.id)}
                    className={`py-2 px-3 rounded-xl border-2 font-bold text-sm transition-all ${
                      isSelected
                        ? 'bg-[#0B6B5F] text-white border-[#0B6B5F] shadow-xs'
                        : 'bg-white text-[#10201E] border-[#7A4A00] hover:bg-[#FFF8EE]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Alerts */}
          {whatsappError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {whatsappError}
            </div>
          )}
          {acceptNotice && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
              ✓ {acceptNotice}
            </div>
          )}

          {/* Patient WhatsApp Message Translation Box */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#F8FAF9] border border-[#C9DAD6] flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B6B5F] block">
                  Translate Prescription for Patient
                </span>
                <p className="text-xs text-[#4A5A58] mt-0.5">
                  Choose the language for the patient&apos;s WhatsApp prescription &amp; instructions:
                </p>
              </div>

              {/* Language Pills: English | Marathi | Hindi */}
              <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-[#D5E0DD] shadow-2xs self-start sm:self-auto">
                {[
                  { id: 'en', label: 'English' },
                  { id: 'mr', label: 'मराठी (Marathi)' },
                  { id: 'hi', label: 'हिन्दी (Hindi)' }
                ].map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setPatientLanguage(l.id)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                      patientLanguage === l.id
                        ? 'bg-[#0B6B5F] text-white shadow-xs'
                        : 'text-[#4A5A58] hover:text-[#10201E] hover:bg-[#F3F6F5]'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Live WhatsApp Message Preview */}
            <div className="bg-white rounded-xl border border-[#D5E0DD] p-3 text-xs text-[#10201E] font-mono whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
              {generatePatientWhatsAppMessage(patientLanguage)}
            </div>
          </div>

          {/* Action Buttons: Confirm & Send on WhatsApp | New Patient */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-[#F0F4F3]">
            <button
              type="button"
              onClick={handleConfirmAndSend}
              className="flex-1 py-3.5 px-6 rounded-xl bg-[#0B6B5F] hover:bg-[#08534A] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <CheckIcon className="w-4 h-4" stroke="#FFFFFF" strokeWidth={2.4} />
              <span>
                Confirm &amp; Send on WhatsApp ({patientLanguage === 'mr' ? 'मराठी' : patientLanguage === 'hi' ? 'हिन्दी' : 'English'})
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                resetToNewPatient();
                setActiveRecordingId(null);
                setActiveMainTab('workstation');
                showToast('Started new patient session.', 'info');
              }}
              className="px-6 py-3.5 rounded-xl border border-[#D5E0DD] bg-white hover:bg-[#F3F6F5] text-[#4A5A58] font-bold text-xs flex items-center justify-center transition-colors shrink-0"
            >
              <span>New Patient</span>
            </button>
          </div>
        </section>
      )}

      {/* 3. Recordings Manager Header & Filters */}
      <div className="bg-white rounded-2xl border border-[#C9DAD6] p-5 sm:p-6 shadow-xs flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#10201E] flex items-center gap-2">
              <span>{t.doctorRecordings}</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#DDEFEB] text-[#0B6B5F]">
                {filteredRecordings.length}
              </span>
            </h2>
            <p className="text-xs text-[#4A5A58] mt-0.5">
              Click any patient recording below to review Groq-extracted details, fix missing fields, and click Accept &amp; Proceed.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveMainTab('workstation')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F3F6F5] hover:bg-[#E3ECE9] text-xs font-bold text-[#0B6B5F] transition-colors self-start sm:self-auto"
          >
            <MicIcon className="w-3.5 h-3.5" />
            <span>Open Dictation Workstation</span>
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <div className="flex-1 relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.searchRecordingsPlaceholder}
              className="w-full px-4 py-2.5 pl-9 rounded-xl border border-[#C9DAD6] bg-[#F8FAF9] text-xs text-[#10201E] placeholder-[#7A8A88] focus:outline-none focus:ring-2 focus:ring-[#0B6B5F] focus:bg-white"
            />
            <svg className="w-4 h-4 text-[#7A8A88] absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            {searchTerm && (
              <button type="button" onClick={() => setSearchTerm('')} className="absolute right-3 top-2.5 text-xs text-[#7A8A88] hover:text-[#10201E]">
                ✕
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {['all', 'processed', 'confirmed'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-2 text-xs font-bold rounded-xl transition-colors whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-[#0B6B5F] text-white'
                    : 'bg-[#F3F6F5] text-[#4A5A58] hover:text-[#10201E] border border-[#D5E0DD]'
                }`}
              >
                {st === 'all' ? t.statusAll : st === 'processed' ? t.statusProcessed : 'Accepted / Confirmed'}
              </button>
            ))}
          </div>
        </div>

        {/* Recordings List */}
        {filteredRecordings.length === 0 ? (
          <div className="text-center py-12 px-4 bg-[#F8FAF9] rounded-2xl border border-dashed border-[#C9DAD6]">
            <div className="w-14 h-14 rounded-full bg-[#DDEFEB] text-[#0B6B5F] flex items-center justify-center mx-auto mb-3">
              <MicIcon className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-[#10201E]">{t.noRecordingsTitle}</h3>
            <p className="text-xs text-[#4A5A58] max-w-md mx-auto mt-1 mb-5">{t.noRecordingsSubtitle}</p>
            <button
              type="button"
              onClick={() => setActiveMainTab('workstation')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B6B5F] hover:bg-[#08534A] text-white font-bold text-xs transition-colors shadow-xs"
            >
              <MicIcon className="w-4 h-4" />
              <span>Record New Prescription</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filteredRecordings.map((rec) => {
              const isPlaying = playingRecordingId === rec.id;
              const isExpanded = expandedTranscriptId === rec.id;
              const isSelectedForReview = activeRecordingId === rec.id;

              return (
                <div
                  key={rec.id}
                  onClick={() => handleOpenRecording(rec)}
                  className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer ${
                    isSelectedForReview
                      ? 'border-2 border-[#0B6B5F] bg-[#F7FBF9] shadow-xs'
                      : isPlaying
                      ? 'border-[#0B6B5F] bg-[#F7FBF9] shadow-xs'
                      : 'border-[#D5E0DD] bg-white hover:border-[#0B6B5F]'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5 flex-1">
                      <div className="w-10 h-10 rounded-full bg-[#DDEFEB] text-[#0B6B5F] font-bold text-sm flex items-center justify-center shrink-0 mt-0.5">
                        {rec.patientInitials || 'PT'}
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm sm:text-base font-bold text-[#10201E]">{rec.patientName}</h4>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                            rec.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-800' : 'bg-[#DDEFEB] text-[#0B6B5F]'
                          }`}>
                            {rec.status === 'Confirmed' ? 'Accepted ✓' : rec.status}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded bg-[#F3F6F5] text-[#4A5A58] font-bold uppercase">
                            {rec.language}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-[#4A5A58] mt-1">
                          <span className="flex items-center gap-1">
                            <CalendarIcon className="w-3.5 h-3.5 text-[#7A8A88]" />
                            {rec.dateFormatted} · {rec.timestampFormatted}
                          </span>
                          {rec.bp && rec.bp !== '—' && <span className="px-1.5 py-0.5 rounded bg-gray-100 font-medium">BP: {rec.bp}</span>}
                          {rec.sugar && rec.sugar !== '—' && <span className="px-1.5 py-0.5 rounded bg-gray-100 font-medium">Sugar: {rec.sugar}</span>}
                          {rec.medicinesCount > 0 && <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 font-medium">{rec.medicinesCount} meds</span>}
                        </div>
                      </div>
                    </div>

                    {/* Audio Player */}
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-3 bg-[#F8FAF9] px-3.5 py-2 rounded-xl border border-[#E3ECE9] min-w-[220px]"
                    >
                      <button
                        type="button"
                        onClick={() => playRecordingAudio(rec)}
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-transform shrink-0 ${
                          isPlaying ? 'bg-[#0B6B5F] text-white animate-pulse' : 'bg-white border border-[#C9DAD6] text-[#0B6B5F] hover:bg-[#DDEFEB]'
                        }`}
                        title={isPlaying ? t.pauseAudioBtn : t.playAudioBtn}
                      >
                        {isPlaying ? <PauseIcon className="w-4 h-4" /> : <PlayIcon className="w-4 h-4 ml-0.5" />}
                      </button>
                      <div className="flex-1 flex flex-col gap-1">
                        <div className="flex items-center justify-between text-2xs text-[#4A5A58] font-mono">
                          <span>{isPlaying ? 'Playing...' : 'Audio note'}</span>
                          <span>{rec.durationFormatted || '0:24'}</span>
                        </div>
                        <div className="w-full bg-[#D5E0DD] h-1.5 rounded-full overflow-hidden">
                          <div className="bg-[#0B6B5F] h-full transition-all duration-300" style={{ width: isPlaying ? `${playbackProgress}%` : '0%' }}></div>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 self-end md:self-center">
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); handleOpenRecording(rec); }}
                        className="flex items-center gap-1 px-3 py-2 rounded-xl bg-[#0B6B5F] hover:bg-[#08534A] text-white text-xs font-bold transition-colors shadow-xs"
                      >
                        <CheckIcon className="w-3.5 h-3.5" />
                        <span>{isSelectedForReview ? 'Reviewing' : 'Review & Accept'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => handleDownload(rec, e)}
                        className="p-2 rounded-xl border border-[#C9DAD6] bg-white hover:bg-[#F3F6F5] text-[#4A5A58] hover:text-[#10201E] transition-colors"
                        title={t.downloadAudioBtn}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => handleDelete(rec.id, e)}
                        className="p-2 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-500 hover:text-red-700 transition-colors"
                        title={t.deleteRecordingBtn}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {rec.rawTranscript && (
                    <div className="mt-3 pt-3 border-t border-[#E3ECE9]">
                      <button
                        type="button"
                        onClick={(e) => toggleExpandTranscript(rec.id, e)}
                        className="text-xs font-bold text-[#0B6B5F] hover:underline flex items-center gap-1"
                      >
                        <span>{isExpanded ? 'Hide Dictated Transcript' : 'View Dictated Transcript'}</span>
                        <ChevronRightIcon className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                      </button>
                      {isExpanded && (
                        <div className="mt-2 p-3 rounded-xl bg-[#F8FAF9] border border-[#E3ECE9] text-xs text-[#10201E] font-mono leading-relaxed">
                          {rec.rawTranscript}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
