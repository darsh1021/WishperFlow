import React, { useState, useEffect, useRef, useMemo } from 'react';
import { usePrescription } from '../context/PrescriptionContext';
import { LANGUAGES, SOUND_WAVE_HEIGHTS } from '../data/mockData';
import {
  MicIcon,
  PlayIcon,
  PauseIcon,
  CheckIcon,
  ChevronRightIcon,
  UploadIcon
} from '../components/Icons';
import {
  AudioRecorder,
  uploadAudioForTranscription,
  setupOfflineSync
} from '../services/audioService';
import DoctorRecordingsSection from '../components/DoctorRecordingsSection';
import DoctorProfileSection from '../components/DoctorProfileSection';
import DoctorAuthPortal from '../components/DoctorAuthPortal';

export default function WebPlatformView() {
  const {
    t,
    isAuthenticated,
    logout,
    activeMainTab,
    setActiveMainTab,
    currentDoctor,
    doctorRecordings,
    addDoctorRecording,
    playRecordingAudio,
    playingRecordingId,
    language,
    setLanguage,
    setPrescription,
    activeRecordingId,
    setActiveRecordingId,
    setIsPrescriptionConfirmed,
    patients,
    setSelectedPatient,
    showToast
  } = usePrescription();

  // Audio Recording & Transcription state
  const [isRecording, setIsRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const [audioStatus, setAudioStatus] = useState('idle'); // 'idle' | 'recording' | 'uploading' | 'transcribing' | 'queued_offline' | 'error'
  const [statusMessage, setStatusMessage] = useState('');
  const [dictationText, setDictationText] = useState('');
  const [waveFactors, setWaveFactors] = useState(() => SOUND_WAVE_HEIGHTS.map(() => 1));

  // Search & Filter state for Patients sidebar
  const [patientSearch, setPatientSearch] = useState('');
  const [showHowWhatsAppWorks, setShowHowWhatsAppWorks] = useState(false);
  const [showDoctorDropdown, setShowDoctorDropdown] = useState(false);

  // Audio recorder reference
  const recorderRef = useRef(null);
  const fileInputRef = useRef(null);
  const timerIntervalRef = useRef(null);

  // Setup background offline synchronization
  useEffect(() => {
    setupOfflineSync((syncedData) => {
      if (syncedData?.parsed) {
        setPrescription(syncedData.parsed);
        if (syncedData.rawTranscript) setDictationText(syncedData.rawTranscript);
        setStatusMessage('Offline dictation synced successfully!');
      }
    });
  }, [setPrescription]);

  // Start Live Audio Recording
  const startRecordingAudio = async () => {
    try {
      const recorder = new AudioRecorder();
      recorderRef.current = recorder;
      setIsRecording(true);
      setAudioStatus('recording');
      setStatusMessage('');
      setDictationText('');
      setRecordDuration(0);

      timerIntervalRef.current = setInterval(() => {
        setRecordDuration((prev) => prev + 1);
      }, 1000);

      await recorder.start((levels) => {
        setWaveFactors(levels.map((lvl) => Math.max(0.2, lvl / 128)));
      });
    } catch (err) {
      console.error('Failed to access microphone:', err);
      setIsRecording(false);
      setAudioStatus('idle');
      showToast('Microphone access denied or not available. Please check permissions or upload an audio file.', 'error');
    }
  };

  // Stop Recording and Process Speech-to-Text
  const stopRecordingAudio = async () => {
    if (!recorderRef.current || !isRecording) return;

    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }

    setIsRecording(false);
    const audioResult = await recorderRef.current.stop();

    if (audioResult?.blob) {
      await processAudioFile(audioResult.blob, dictationText);
    } else {
      setAudioStatus('idle');
    }
  };

  // Process and Upload Audio
  const processAudioFile = async (blob, liveTypedTranscript = '') => {
    setAudioStatus('uploading');
    setStatusMessage(t.uploadingAudio || 'Uploading audio...');

    const result = await uploadAudioForTranscription(
      blob,
      language,
      liveTypedTranscript,
      currentDoctor.id,
      (stage) => {
        if (stage === 'uploading') setStatusMessage(t.uploadingAudio || 'Uploading audio...');
        if (stage === 'transcribing') setStatusMessage(t.transcribingAudio || 'Transcribing with Groq Whisper & LLaMA...');
        if (stage === 'queued_offline') {
          setAudioStatus('queued_offline');
          setStatusMessage(t.offlineQueued || 'Offline: queued for sync.');
        }
      }
    );

    if (result.success && result.data) {
      setAudioStatus('idle');
      setStatusMessage('');
      const { rawTranscript, parsed } = result.data;
      if (rawTranscript) setDictationText(rawTranscript);
      if (parsed) setPrescription(parsed);

      const savedRec = addDoctorRecording({
        id: result.data.recording?.id,
        audioBlob: blob,
        audioUrl: result.data.recording?.audioUrl || null,
        rawTranscript: rawTranscript || '',
        patientName: parsed?.patientName || 'New Patient',
        patientInitials: parsed?.initials || 'PT',
        bp: parsed?.bp || '—',
        sugar: parsed?.sugar || '—',
        parsed,
        language,
        durationSec: recordDuration || 24,
        durationFormatted: `0:${recordDuration > 9 ? recordDuration : `0${recordDuration || 24}`}`
      });

      setActiveRecordingId(savedRec?.id || null);
      setIsPrescriptionConfirmed(false);
      showToast('✓ Audio transcribed! Recording saved to vault.', 'success');
    } else if (result.offline) {
      setAudioStatus('queued_offline');
      setStatusMessage(t.offlineQueued || 'Offline: queued for sync.');
      showToast('Offline: Dictation queued locally and will sync when reconnected.', 'warning');
    } else {
      setAudioStatus('error');
      setStatusMessage(result.error || 'Audio transcription is not working.');
      showToast(result.error || 'Audio transcription failed. Please try again.', 'error');
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('audio/') && !/\.(mp3|wav|m4a|webm|ogg)$/i.test(file.name)) {
      showToast('Please upload an audio file (.mp3, .wav, .m4a, .webm, or .ogg)', 'warning');
      return;
    }

    setDictationText('');
    setRecordDuration(0);
    showToast('Uploading audio file for clinical transcription...', 'info');
    await processAudioFile(file, '');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const formattedRecordTimer = `${Math.floor(recordDuration / 60)
    .toString()
    .padStart(2, '0')}:${(recordDuration % 60).toString().padStart(2, '0')}`;

  // Filtered patients for sidebar
  const filteredPatients = useMemo(() => {
    if (!patientSearch.trim()) return patients;
    const q = patientSearch.toLowerCase();
    return patients.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.phone?.toLowerCase().includes(q) ||
        p.meta?.toLowerCase().includes(q)
    );
  }, [patients, patientSearch]);

  const latestRecordingDate = useMemo(() => {
    if (doctorRecordings.length === 0) return '';
    return doctorRecordings[0].dateFormatted || 'Today';
  }, [doctorRecordings]);

  // Auth Gate
  if (!isAuthenticated || !currentDoctor) {
    return <DoctorAuthPortal />;
  }

  return (
    <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-5 font-sans bg-[#FBFDFD] min-h-screen flex flex-col justify-between">
      <div>
        {/* ─── Top Header ─── */}
        <header className="bg-white rounded-2xl border border-[#E3ECE9] px-5 py-3 mb-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
          {/* Logo & Portal Pill */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0B6B5F] flex items-center justify-center shadow-xs">
              <MicIcon className="w-5 h-5" stroke="#FFFFFF" strokeWidth={2} />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-tight text-[#10201E]">Bolo-Rx</span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#EAF4F1] text-[#0B6B5F]">
                {t.doctorPortal || 'Doctor Portal'}
              </span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1 bg-[#F4F7F6] p-1 rounded-2xl border border-[#E3ECE9]">
            <button
              type="button"
              onClick={() => setActiveMainTab('workstation')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
                activeMainTab === 'workstation'
                  ? 'bg-[#0B6B5F] text-white shadow-xs'
                  : 'text-[#4A5A58] hover:text-[#10201E]'
              }`}
            >
              <MicIcon className="w-3.5 h-3.5" />
              <span>{t.clinicalWorkstation || 'Clinical Workstation'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveMainTab('recordings')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
                activeMainTab === 'recordings'
                  ? 'bg-[#0B6B5F] text-white shadow-xs'
                  : 'text-[#4A5A58] hover:text-[#10201E]'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 100-6 3 3 0 000 6z" />
              </svg>
              <span>{t.recordingsTab || t.doctorRecordings || 'Recordings'}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  activeMainTab === 'recordings' ? 'bg-white text-[#0B6B5F]' : 'bg-[#DDEFEB] text-[#0B6B5F]'
                }`}
              >
                {doctorRecordings.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveMainTab('profile')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
                activeMainTab === 'profile'
                  ? 'bg-[#0B6B5F] text-white shadow-xs'
                  : 'text-[#4A5A58] hover:text-[#10201E]'
              }`}
            >
              <span>👤</span>
              <span>{t.profileTab || t.doctorProfile || 'Profile'}</span>
            </button>
          </div>

          {/* Doctor Profile Badge & Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowDoctorDropdown(!showDoctorDropdown)}
              className="flex items-center gap-2.5 p-1.5 pr-2.5 rounded-xl hover:bg-[#F3F6F5] transition-colors"
            >
              <div className="w-9 h-9 rounded-full font-bold text-xs flex items-center justify-center shrink-0 bg-[#DDEFEB] text-[#0B6B5F] border border-[#B8DDD5]">
                {currentDoctor.initials}
              </div>
              <div className="text-left hidden sm:block">
                <div className="text-xs font-bold text-[#10201E] flex items-center gap-1">
                  <span>{currentDoctor.name}</span>
                  <span className="text-[10px] text-[#7A8A88]">▾</span>
                </div>
                <div className="text-[11px] text-[#7A8A88]">{currentDoctor.role}</div>
              </div>
            </button>

            {showDoctorDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-[#E3ECE9] py-1.5 z-50">
                <div className="px-3.5 py-2 border-b border-[#F0F4F3]">
                  <div className="text-xs font-bold text-[#10201E]">{currentDoctor.name}</div>
                  <div className="text-[10px] text-[#7A8A88] truncate">{currentDoctor.email}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowDoctorDropdown(false);
                    setActiveMainTab('profile');
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#4A5A58] hover:bg-[#F4F7F6]"
                >
                  👤 Doctor Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDoctorDropdown(false);
                    logout();
                    showToast('Logged out of doctor session.', 'info');
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-1.5 border-t border-[#F0F4F3]"
                >
                  <span>🚪</span>
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {/* ─── Conditionally Render: Recordings | Profile | Workstation ─── */}
        {activeMainTab === 'recordings' ? (
          <DoctorRecordingsSection />
        ) : activeMainTab === 'profile' ? (
          <DoctorProfileSection />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* ─── Left Column (8 cols): Dictation Hub ─── */}
            <div className="lg:col-span-8 flex flex-col gap-5">
              <section className="bg-white rounded-3xl border border-[#E3ECE9] p-6 sm:p-8 shadow-xs relative">
                {/* Header: Voice Dictation + Language Selector */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-6">
                  <div>
                    <span className="text-[11px] font-bold tracking-wider uppercase text-[#0B6B5F] block">
                      {t.voiceDictation || 'VOICE DICTATION'}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-[#10201E] tracking-tight mt-0.5">
                      {t.tapToSpeakTitle || t.micLabel || 'Tap to speak'}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF4F1] border border-[#B8DDD5] text-[#0B6B5F] text-xs font-bold">
                      <span className="w-2 h-2 rounded-full bg-[#0B6B5F]" />
                      <span>English Dictation</span>
                    </span>
                  </div>
                </div>

                {/* Status or Error Banner */}
                {statusMessage && (
                  <div
                    className={`mb-5 p-3 rounded-xl text-xs font-semibold flex items-center justify-between ${
                      audioStatus === 'queued_offline'
                        ? 'bg-[#FFF3DC] border border-[#B7791F] text-[#7A4A00]'
                        : audioStatus === 'error'
                        ? 'bg-red-50 border border-red-200 text-red-700'
                        : 'bg-[#DDEFEB] border border-[#0B6B5F] text-[#0B6B5F]'
                    }`}
                  >
                    <span>{statusMessage}</span>
                    {audioStatus === 'uploading' || audioStatus === 'transcribing' ? (
                      <span className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin ml-2" />
                    ) : null}
                  </div>
                )}

                {/* Central Microphone Dictation Hero */}
                <div className="flex flex-col items-center justify-center py-6 sm:py-8 text-center">
                  {/* Big Circular Pulsing Button */}
                  <div className="relative mb-5 flex items-center justify-center">
                    <div
                      className={`w-32 h-32 sm:w-36 sm:h-36 rounded-full flex items-center justify-center transition-all ${
                        isRecording
                          ? 'bg-red-100 animate-ping opacity-75'
                          : 'bg-[#E3F2EE]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={isRecording ? stopRecordingAudio : startRecordingAudio}
                      className={`absolute w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center transition-transform active:scale-95 shadow-md ${
                        isRecording
                          ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
                          : 'bg-[#0B6B5F] hover:bg-[#08534A] text-white'
                      }`}
                      aria-label={isRecording ? 'Stop recording' : 'Start dictation'}
                    >
                      <MicIcon className="w-10 h-10 sm:w-11 sm:h-11" stroke="#FFFFFF" strokeWidth={2.2} />
                    </button>
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold text-[#10201E]">
                    {isRecording
                      ? `${t.listening || 'Listening…'} (${formattedRecordTimer})`
                      : (t.tapMicInstruction || 'Tap the mic and say the prescription')}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#7A8A88] max-w-md mt-1 mb-5">
                    Speak the prescription clearly in English. Drug names, dosages, and patient details are captured automatically.
                  </p>

                  {/* Upload file button & live stop button */}
                  <div className="flex items-center gap-3">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept="audio/*,.mp3,.wav,.m4a,.webm,.ogg"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-[#0B6B5F] bg-white text-xs font-bold text-[#0B6B5F] hover:bg-[#EAF4F1] transition-colors shadow-xs"
                    >
                      <UploadIcon className="w-3.5 h-3.5 text-[#0B6B5F]" />
                      <span>{t.uploadAudioFileInstead || t.uploadAudioFile || 'Upload an audio file instead'}</span>
                    </button>

                    {isRecording && (
                      <button
                        type="button"
                        onClick={stopRecordingAudio}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0B6B5F] text-white text-xs font-bold hover:bg-[#08534A] transition-colors shadow-xs"
                      >
                        <CheckIcon className="w-3.5 h-3.5" stroke="#FFFFFF" strokeWidth={2.4} />
                        <span>{t.doneSpeaking || t.done || 'Done Speaking'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Real-time wave animation when recording */}
                {isRecording && (
                  <div className="mb-6 p-4 rounded-2xl bg-[#F8FAF9] border border-[#E3ECE9] flex flex-col gap-2.5">
                    <div className="flex items-center justify-between text-xs font-bold text-[#0B6B5F]">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#0B6B5F] animate-ping" />
                        {t.listeningToDoctor || 'Listening to doctor...'}
                      </span>
                      <span className="text-[#7A8A88] font-mono">{formattedRecordTimer}</span>
                    </div>
                    <div className="h-10 flex items-center justify-center gap-1.5">
                      {SOUND_WAVE_HEIGHTS.map((baseH, idx) => {
                        const factor = waveFactors[idx % waveFactors.length] || 1;
                        const dynamicH = Math.min(38, Math.max(6, Math.round(baseH * 0.45 * factor)));
                        return (
                          <div
                            key={idx}
                            className="w-1.5 rounded-full bg-[#0B6B5F] transition-all duration-150"
                            style={{ height: `${dynamicH}px` }}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Example Box: Say it like this */}
                <div className="p-4 sm:p-5 rounded-2xl bg-[#F8FAF9] border border-[#E3ECE9]">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A88] block mb-1.5">
                    {t.sayItLikeThis || 'SAY IT LIKE THIS'}
                  </span>
                  <p className="text-xs sm:text-sm font-medium text-[#10201E] leading-relaxed italic">
                    {t.sampleDictationPrompt || '“Ramesh Patil, BP 150/90, sugar 210. Telma 40 once daily, Metformin 500 twice daily after food, sugar again in two weeks.”'}
                  </p>
                </div>

                {/* 3-Step Process Indicator at Bottom */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#F0F4F3] mt-6">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-[#0B6B5F] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#10201E]">{t.step1Speak || 'Speak'}</h4>
                      <p className="text-[11px] text-[#7A8A88] mt-0.5 leading-snug">
                        {t.step1Desc || 'Say it once, the way you normally would.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-[#0B6B5F] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#10201E]">{t.step2Check || 'Check'}</h4>
                      <p className="text-[11px] text-[#7A8A88] mt-0.5 leading-snug">
                        {t.step2Desc || 'Fix anything flagged, then confirm.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-[#0B6B5F] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#10201E]">{t.step3Send || 'Send'}</h4>
                      <p className="text-[11px] text-[#7A8A88] mt-0.5 leading-snug">
                        Translate &amp; send prescription to WhatsApp in English, Marathi, or Hindi.
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Notification Banner when a recording has been saved */}
              {activeRecordingId && (
                <div className="bg-white rounded-2xl border-2 border-[#0B6B5F] p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B6B5F] block">
                      ✓ {t.statusProcessed || 'Recording Processed'}
                    </span>
                    <div className="text-sm font-bold text-[#10201E] mt-0.5">
                      {t.recordingSavedVault || 'Voice note saved to your Recordings vault.'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveMainTab('recordings')}
                    className="px-4 py-2 rounded-xl bg-[#0B6B5F] hover:bg-[#08534A] text-white text-xs font-bold transition-colors shrink-0"
                  >
                    {t.openInRecordingsReview || 'Open in Recordings to Review & Accept →'}
                  </button>
                </div>
              )}
            </div>

            {/* ─── Right Column (4 cols): Patients & Recordings ─── */}
            <div className="lg:col-span-4 flex flex-col gap-5">
              {/* Top Card: Patients List */}
              <section className="bg-white rounded-3xl border border-[#E3ECE9] p-5 sm:p-6 shadow-xs flex flex-col gap-4">
                <div className="pb-1">
                  <h3 className="text-lg font-bold text-[#10201E]">{t.patients || 'Patients'}</h3>
                </div>

                {/* Search Bar */}
                <div className="relative w-full">
                  <input
                    type="text"
                    value={patientSearch}
                    onChange={(e) => setPatientSearch(e.target.value)}
                    placeholder={t.searchPatientsPlaceholder || 'Search patients'}
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-full border border-[#D5E0DD] bg-[#F8FAF9] focus:bg-white focus:outline-none focus:border-[#0B6B5F] text-[#10201E]"
                  />
                  <svg
                    className="w-3.5 h-3.5 text-[#7A8A88] absolute left-3 top-2.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>

                {/* Patient Items List */}
                <div className="flex flex-col divide-y divide-[#F0F4F3] pt-1">
                  {filteredPatients.length > 0 ? (
                    filteredPatients.slice(0, 4).map((p) => {
                      const isShared = p.whatsappStatus === 'Shared';
                      return (
                        <div
                          key={p.id}
                          onClick={() => {
                            setSelectedPatient(p);
                            setActiveMainTab('recordings');
                          }}
                          className="py-3 flex items-center justify-between gap-3 hover:bg-[#F9FCFB] rounded-xl px-1.5 transition-colors cursor-pointer group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-full bg-[#EAF4F1] text-[#0B6B5F] font-bold text-xs flex items-center justify-center shrink-0">
                              {p.initials || 'PT'}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#10201E] group-hover:text-[#0B6B5F] transition-colors truncate">
                                {p.name}
                              </div>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                {isShared ? (
                                  <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-emerald-50 text-emerald-700">
                                    {t.whatsAppVerified || '✓ WhatsApp verified'}
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-medium px-2 py-0.2 rounded-full border border-[#E3ECE9] text-[#7A8A88]">
                                    {t.noWhatsAppYet || 'No WhatsApp yet'}
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-[#7A8A88] mt-0.5 truncate">
                                {p.phone || '+91 98...'}
                              </div>
                              <div className="text-[10px] text-[#A0AFAA] truncate">
                                {p.meta || `${p.age || '—'} · ${t.lastVisit || 'Last visit'} ${p.lastVisitDate || (t.todaySuffix || 'Today')}`}
                              </div>
                            </div>
                          </div>
                          <ChevronRightIcon className="w-4 h-4 text-[#C9DAD6] group-hover:text-[#0B6B5F] transition-colors shrink-0" />
                        </div>
                      );
                    })
                  ) : (
                    <div className="py-6 text-center text-xs text-[#7A8A88]">
                      {t.noPatientRecordsYet || 'No patient records found.'}
                    </div>
                  )}
                </div>
              </section>

              {/* Bottom Card: Your Recordings */}
              <section className="bg-white rounded-3xl border border-[#E3ECE9] p-5 shadow-xs flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#EAF4F1] text-[#0B6B5F] flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 100-6 3 3 0 000 6z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#10201E]">
                      {t.yourRecordingsCard || t.yourRecordings || 'Your recordings'}
                    </h4>
                    <p className="text-xs text-[#7A8A88]">
                      {doctorRecordings.length} {t.saved || 'saved'} · {latestRecordingDate}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveMainTab('recordings')}
                  className="text-xs font-bold text-[#0B6B5F] hover:underline px-2 py-1"
                >
                  {t.manageLabel || 'Manage'}
                </button>
              </section>
            </div>
          </div>
        )}
      </div>

      {/* ─── Footer ─── */}
      <footer className="mt-8 pt-4 border-t border-[#EAEFEF] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#7A8A88]">
        <div>{t.legalDisclaimer || 'Bolo-Rx records what you say. It gives no medical advice and never suggests a medicine.'}</div>
        <button
          type="button"
          onClick={() => setShowHowWhatsAppWorks(true)}
          className="text-[#0B6B5F] font-semibold hover:underline"
        >
          {t.howWhatsAppSharingWorksLink || 'How WhatsApp sharing works'}
        </button>
      </footer>

      {/* How WhatsApp Works Modal */}
      {showHowWhatsAppWorks && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-[#E3ECE9]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-[#10201E]">How WhatsApp Sharing Works</h3>
              <button
                type="button"
                onClick={() => setShowHowWhatsAppWorks(false)}
                className="text-[#7A8A88] hover:text-[#10201E] text-sm font-bold"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-[#4A5A58] leading-relaxed mb-4">
              When you record a prescription, Groq extracts the patient details and medicines into your Recordings vault. In the Recordings section, click <strong>Review &amp; Accept</strong> to verify everything, enter the patient&apos;s WhatsApp number, and click <strong>Send on WhatsApp</strong>.
            </p>
            <div className="text-xs text-[#0B6B5F] font-bold">
              ✓ Direct via WhatsApp Web / App &middot; Strictly doctor verified &middot; Encrypted
            </div>
            <button
              type="button"
              onClick={() => setShowHowWhatsAppWorks(false)}
              className="mt-5 w-full py-2.5 rounded-xl bg-[#0B6B5F] text-white font-bold text-xs"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
