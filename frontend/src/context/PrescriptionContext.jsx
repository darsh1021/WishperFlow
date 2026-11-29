import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { INITIAL_PRESCRIPTION, INITIAL_PATIENTS } from '../data/mockData';
import { UI_TRANSLATIONS } from '../data/translations';
import { apiUrl } from '../services/api';

const PrescriptionContext = createContext(null);

export function PrescriptionProvider({ children }) {
  // ─── Global Toasts ────────────────────────────────────────────────────────
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'info', durationMs = 4000) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    setToasts((prev) => [...prev, { id, message, type }]);

    if (durationMs > 0) {
      setTimeout(() => {
        dismissToast(id);
      }, durationMs);
    }
    return id;
  }, [dismissToast]);

  // ─── Auth State ───────────────────────────────────────────────────────────
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentDoctor, setCurrentDoctor] = useState(null);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // ─── UI State ─────────────────────────────────────────────────────────────
  const [currentScreen, setCurrentScreen] = useState('dictate');
  const [activeMainTab, setActiveMainTab] = useState('workstation');

  // ─── Recordings ───────────────────────────────────────────────────────────
  const [doctorRecordings, setDoctorRecordings] = useState([]);
  const [playingRecordingId, setPlayingRecordingId] = useState(null);
  const [playbackProgress, setPlaybackProgress] = useState(0);
  const audioPlayerRef = useRef(null);

  // ─── Language ─────────────────────────────────────────────────────────────
  // Doctor Portal & Clinical UI is 100% English
  const [language, setLanguage] = useState('en');
  // Patient Message translation (English, Marathi, Hindi)
  const [patientLanguage, setPatientLanguage] = useState('mr');

  // ─── Prescription ─────────────────────────────────────────────────────────
  const [prescription, setPrescription] = useState(INITIAL_PRESCRIPTION);
  const [duration, setDuration] = useState(null);
  const [activeRecordingId, setActiveRecordingId] = useState(null);
  const [isPrescriptionConfirmed, setIsPrescriptionConfirmed] = useState(false);

  // ─── Audio playback simulation ────────────────────────────────────────────
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);

  // ─── Patients ─────────────────────────────────────────────────────────────
  const [patients, setPatients] = useState(INITIAL_PATIENTS);
  const [selectedPatient, setSelectedPatient] = useState(null);

  const [isReadingAloudHistory, setIsReadingAloudHistory] = useState(false);

  // ─── Restore session on mount ─────────────────────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem('bolorx_token');
    const doctorRaw = localStorage.getItem('bolorx_doctor');
    if (token && doctorRaw) {
      try {
        const doc = JSON.parse(doctorRaw);
        setCurrentDoctor(doc);
        setIsAuthenticated(true);
        if (doc.preferredLanguage) setPatientLanguage(doc.preferredLanguage);
      } catch (e) {
        localStorage.removeItem('bolorx_token');
        localStorage.removeItem('bolorx_doctor');
      }
    }
  }, []);

  // ─── Load data when doctor changes ────────────────────────────────────────
  useEffect(() => {
    if (currentDoctor?.id) {
      fetchDoctorRecordings(currentDoctor.id);
      fetchDoctorPatients(currentDoctor.id);
    } else {
      setDoctorRecordings([]);
      setPatients(INITIAL_PATIENTS);
    }
  }, [currentDoctor?.id]);

  // ─── Auth: Login ──────────────────────────────────────────────────────────
  const login = async (email, password) => {
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const result = await res.json();
      if (result.success && result.doctor) {
        localStorage.setItem('bolorx_token', result.token);
        localStorage.setItem('bolorx_doctor', JSON.stringify(result.doctor));
        setCurrentDoctor(result.doctor);
        setIsAuthenticated(true);
        if (result.doctor.preferredLanguage) setPatientLanguage(result.doctor.preferredLanguage);
        setPrescription(null);
        setSelectedPatient(null);
        setDuration(null);
        setActiveMainTab('workstation');
        setAuthLoading(false);
        return { success: true };
      } else {
        setAuthError(result.error || 'Login failed');
        setAuthLoading(false);
        return { success: false, error: result.error };
      }
    } catch (e) {
      const msg = 'Server unreachable. Please try again.';
      setAuthError(msg);
      setAuthLoading(false);
      return { success: false, error: msg };
    }
  };

  // ─── Auth: Signup ─────────────────────────────────────────────────────────
  const signup = async (formData) => {
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch(apiUrl('/api/auth/signup'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const result = await res.json();
      if (result.success && result.doctor) {
        localStorage.setItem('bolorx_token', result.token);
        localStorage.setItem('bolorx_doctor', JSON.stringify(result.doctor));
        setCurrentDoctor(result.doctor);
        setIsAuthenticated(true);
        if (result.doctor.preferredLanguage) setPatientLanguage(result.doctor.preferredLanguage);
        setPrescription(null);
        setSelectedPatient(null);
        setDuration(null);
        setActiveMainTab('workstation');
        setAuthLoading(false);
        return { success: true };
      } else {
        setAuthError(result.error || 'Signup failed');
        setAuthLoading(false);
        return { success: false, error: result.error };
      }
    } catch (e) {
      const msg = 'Server unreachable. Please try again.';
      setAuthError(msg);
      setAuthLoading(false);
      return { success: false, error: msg };
    }
  };

  // ─── Auth: Logout ─────────────────────────────────────────────────────────
  const logout = () => {
    localStorage.removeItem('bolorx_token');
    localStorage.removeItem('bolorx_doctor');
    setIsAuthenticated(false);
    setCurrentDoctor(null);
    setAuthError('');
    setDoctorRecordings([]);
    setPatients(INITIAL_PATIENTS);
    setPrescription(null);
    setSelectedPatient(null);
    setDuration(null);
    setPlayingRecordingId(null);
    setPlaybackProgress(0);
    setActiveMainTab('workstation');
    setCurrentScreen('dictate');
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current = null;
    }
  };

  // ─── Doctor profile update ────────────────────────────────────────────────
  const updateCurrentDoctorProfile = async (updatedFields) => {
    if (!currentDoctor) return;
    try {
      const token = localStorage.getItem('bolorx_token');
      const res = await fetch(apiUrl(`/api/doctors/${currentDoctor.id}`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updatedFields)
      });
      if (res.ok) {
        const result = await res.json();
        if (result.success && result.data) {
          setCurrentDoctor(result.data);
          localStorage.setItem('bolorx_doctor', JSON.stringify(result.data));
          return result.data;
        }
      }
    } catch (e) {
      console.warn('Could not save doctor profile to server:', e);
    }
    // Local fallback
    const merged = { ...currentDoctor, ...updatedFields };
    setCurrentDoctor(merged);
    localStorage.setItem('bolorx_doctor', JSON.stringify(merged));
    return merged;
  };

  // ─── Patients ─────────────────────────────────────────────────────────────
  const fetchDoctorPatients = async (docId) => {
    try {
      const token = localStorage.getItem('bolorx_token');
      const res = await fetch(apiUrl(`/api/doctors/${docId}/patients`), {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const result = await res.json();
        if (result.success && Array.isArray(result.data)) {
          setPatients(result.data);
          return;
        }
      }
    } catch (e) {
      console.warn('Could not fetch doctor patients from API:', e.message);
    }
  };

  // ─── Recordings ───────────────────────────────────────────────────────────
  const fetchDoctorRecordings = async (docId) => {
    try {
      const token = localStorage.getItem('bolorx_token');
      const res = await fetch(apiUrl(`/api/doctors/${docId}/recordings`), {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const result = await res.json();
        if (result.success && Array.isArray(result.data)) {
          setDoctorRecordings(result.data);
          return;
        }
      }
    } catch (err) {
      console.warn('Could not fetch doctor recordings from backend:', err.message);
    }
    // Fallback localStorage
    const saved = localStorage.getItem(`bolo_rx_recordings_${docId}`);
    if (saved) {
      try { setDoctorRecordings(JSON.parse(saved)); } catch (e) { setDoctorRecordings([]); }
    } else {
      setDoctorRecordings([]);
    }
  };

  const addDoctorRecording = (newRec) => {
    const recordingItem = {
      id: newRec.id || `rec-${Date.now()}`,
      doctorId: currentDoctor?.id,
      doctorName: currentDoctor?.name,
      createdAt: new Date().toISOString(),
      timestampFormatted: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      dateFormatted: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      language: newRec.language || language,
      durationSec: newRec.durationSec || 24,
      durationFormatted: newRec.durationFormatted || '0:24',
      sizeBytes: newRec.sizeBytes || 0,
      filename: newRec.filename || 'recording.webm',
      hasAudioFile: !!newRec.hasAudioFile || !!newRec.audioUrl || !!newRec.audioBlob,
      audioUrl: newRec.audioUrl || null,
      audioBlobUrl: newRec.audioBlob ? URL.createObjectURL(newRec.audioBlob) : null,
      rawTranscript: newRec.rawTranscript || '',
      patientName: newRec.patientName || newRec.parsed?.patientName || 'New Patient',
      patientInitials: newRec.patientInitials || newRec.parsed?.initials || 'PT',
      bp: newRec.bp || newRec.parsed?.bp || '—',
      sugar: newRec.sugar || newRec.parsed?.sugar || '—',
      medicinesCount: (newRec.parsed?.medicines || []).length,
      status: newRec.status || 'Processed',
      parsed: newRec.parsed || null
    };

    setDoctorRecordings((prev) => {
      const updated = [recordingItem, ...prev];
      if (currentDoctor?.id) {
        localStorage.setItem(`bolo_rx_recordings_${currentDoctor.id}`, JSON.stringify(updated));
      }
      return updated;
    });
    return recordingItem;
  };

  const deleteDoctorRecording = async (recordingId) => {
    if (playingRecordingId === recordingId && audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      setPlayingRecordingId(null);
    }
    try {
      const token = localStorage.getItem('bolorx_token');
      await fetch(apiUrl(`/api/doctors/${currentDoctor?.id}/recordings/${recordingId}`), {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (err) {
      console.warn('Failed to delete on server, removing locally', err);
    }
    setDoctorRecordings((prev) => {
      const updated = prev.filter((r) => r.id !== recordingId);
      if (currentDoctor?.id) {
        localStorage.setItem(`bolo_rx_recordings_${currentDoctor.id}`, JSON.stringify(updated));
      }
      return updated;
    });
  };

  const loadRecordingIntoPrescription = (recording) => {
    const fallbackParsed = {
      patientName: recording.patientName || 'New Patient',
      initials: recording.patientInitials || 'PT',
      age: '',
      date: recording.dateFormatted || new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      bp: recording.bp && recording.bp !== '—' ? recording.bp : '',
      sugar: recording.sugar && recording.sugar !== '—' ? recording.sugar : '',
      medicines: []
    };
    setPrescription(recording.parsed || fallbackParsed);
    setActiveRecordingId(recording.id || null);
    setIsPrescriptionConfirmed(recording.status === 'Confirmed' || recording.status === 'Accepted');
    setActiveMainTab('recordings');
  };

  const playRecordingAudio = (recording) => {
    if (playingRecordingId === recording.id) {
      if (audioPlayerRef.current) audioPlayerRef.current.pause();
      setPlayingRecordingId(null);
      return;
    }
    const soundSource = recording.audioBlobUrl || recording.audioUrl;
    if (soundSource) {
      if (!audioPlayerRef.current) audioPlayerRef.current = new Audio();
      audioPlayerRef.current.src = soundSource;
      audioPlayerRef.current.play().catch((e) => console.warn('Audio play prevented', e));
      audioPlayerRef.current.ontimeupdate = () => {
        if (audioPlayerRef.current && audioPlayerRef.current.duration) {
          const prog = Math.round((audioPlayerRef.current.currentTime / audioPlayerRef.current.duration) * 100);
          setPlaybackProgress(prog);
        }
      };
      audioPlayerRef.current.onended = () => {
        setPlayingRecordingId(null);
        setPlaybackProgress(0);
      };
      setPlayingRecordingId(recording.id);
    } else {
      setPlayingRecordingId(recording.id);
      setPlaybackProgress(15);
      const intv = setInterval(() => {
        setPlaybackProgress((prev) => {
          if (prev >= 100) { clearInterval(intv); setPlayingRecordingId(null); return 0; }
          return prev + 15;
        });
      }, 500);
    }
  };

  const pauseRecordingAudio = () => {
    if (audioPlayerRef.current) audioPlayerRef.current.pause();
    setPlayingRecordingId(null);
  };

  // ─── Navigation ───────────────────────────────────────────────────────────
  const navigateTo = (screen) => {
    setCurrentScreen(screen);
    if (screen !== 'patient-copy') { setIsPlayingAudio(false); setAudioProgress(0); }
    if (screen !== 'history') setIsReadingAloudHistory(false);
  };

  const selectDuration = (val) => {
    setDuration(val);
    if (prescription) {
      setPrescription((prev) => ({
        ...prev,
        duration: val,
        medicines: (prev.medicines || []).map((m) => ({ ...m, forHowLong: val }))
      }));
    }
  };

  const toggleAudio = () => {
    if (isPlayingAudio) { setIsPlayingAudio(false); }
    else { setIsPlayingAudio(true); setAudioProgress(45); }
  };

  const toggleHistoryAudio = () => setIsReadingAloudHistory((prev) => !prev);

  const updateMedicine = (index, updatedFields) => {
    if (!prescription) return;
    setPrescription((prev) => {
      const updatedMeds = [...(prev.medicines || [])];
      updatedMeds[index] = { ...updatedMeds[index], ...updatedFields };
      return { ...prev, medicines: updatedMeds };
    });
  };

  const addMedicine = (medicine) => {
    setPrescription((prev) => {
      const current = prev || {
        patientName: '', initials: 'PT', age: '',
        date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
        bp: '', sugar: '', medicines: []
      };
      const num = (current.medicines || []).length + 1;
      return { ...current, medicines: [...(current.medicines || []), { num, ...medicine }] };
    });
  };

  const removeMedicine = (index) => {
    if (!prescription) return;
    setPrescription((prev) => ({
      ...prev,
      medicines: (prev.medicines || []).filter((_, i) => i !== index)
    }));
  };

  const updatePrescriptionField = (field, value) => {
    setPrescription((prev) => {
      const current = prev || {
        patientName: '', initials: 'PT', age: '',
        date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
        bp: '', sugar: '', medicines: []
      };
      let initials = current.initials;
      if (field === 'patientName' && typeof value === 'string') {
        initials = value.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase() || 'PT';
      }
      return { ...current, [field]: value, initials };
    });
  };

  const confirmAndSavePrescription = async (phoneOverride) => {
    if (!prescription || !prescription.patientName) return null;
    const patientName = prescription.patientName.trim();
    const initials = prescription.initials || patientName.split(/\s+/).map((n) => n[0]).join('').substring(0, 2).toUpperCase() || 'PT';
    const phone = (phoneOverride !== undefined ? phoneOverride : prescription.phone) || selectedPatient?.phone || '';

    const payload = {
      doctorId: currentDoctor?.id,
      recordingId: activeRecordingId,
      patientId: selectedPatient?.id || null,
      patientName,
      initials,
      age: prescription.age || '—',
      phone,
      bp: prescription.bp || '—',
      sugar: prescription.sugar || '—',
      duration: duration || prescription.duration || '30 days',
      medicines: prescription.medicines || [],
      followUp: prescription.followUp || null
    };

    let savedPatient = null;
    try {
      const token = localStorage.getItem('bolorx_token');
      const res = await fetch(apiUrl('/api/prescriptions'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const result = await res.json();
        if (result.success && result.patient) {
          savedPatient = result.patient;
        }
      }
    } catch (e) {
      console.warn('Could not persist prescription to backend, updating locally:', e.message);
    }

    const patientRecord = savedPatient || {
      id: selectedPatient?.id || `pat-${Date.now()}`,
      doctorId: currentDoctor?.id,
      initials,
      name: patientName,
      phone,
      whatsappStatus: selectedPatient?.whatsappStatus || 'Not Shared',
      lastSharedAt: selectedPatient?.lastSharedAt || null,
      age: prescription.age || '—',
      meta: `${prescription.age ? `${prescription.age} · ` : ''}Last visit ${prescription.date || 'Today'}`,
      lastVisitDate: prescription.date || 'Today',
      bp: prescription.bp || '—',
      sugar: prescription.sugar || '—',
      lastMeds: (prescription.medicines || []).map((m) => ({
        name: m.name,
        dose: m.dose || '—',
        how: m.howOften || '—'
      }))
    };

    setPatients((prev) => {
      const cleanPhone = phone.replace(/\D/g, '');
      const existingIdx = prev.findIndex((p) => {
        if (p.id === patientRecord.id) return true;
        const pPhone = (p.phone || '').replace(/\D/g, '');
        if (cleanPhone && pPhone && cleanPhone.slice(-10) === pPhone.slice(-10)) return true;
        return p.name.toLowerCase() === patientName.toLowerCase();
      });
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = { ...updated[existingIdx], ...patientRecord, id: updated[existingIdx].id };
        return updated;
      }
      return [patientRecord, ...prev];
    });

    if (activeRecordingId) {
      setDoctorRecordings((prev) => {
        const updated = prev.map((r) =>
          r.id === activeRecordingId
            ? { ...r, status: 'Confirmed', patientName, bp: payload.bp, sugar: payload.sugar, medicinesCount: payload.medicines.length }
            : r
        );
        if (currentDoctor?.id) {
          localStorage.setItem(`bolo_rx_recordings_${currentDoctor.id}`, JSON.stringify(updated));
        }
        return updated;
      });
    }

    setPrescription((prev) => (prev ? { ...prev, phone } : prev));
    setSelectedPatient(patientRecord);
    setIsPrescriptionConfirmed(true);
    return patientRecord;
  };

  const markPatientWhatsAppShared = async (patientId, phone) => {
    const sharedAt = new Date().toLocaleString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    if (patientId) {
      try {
        const token = localStorage.getItem('bolorx_token');
        await fetch(apiUrl(`/api/patients/${patientId}`), {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            phone,
            whatsappStatus: 'Shared',
            lastSharedAt: sharedAt
          })
        });
      } catch (e) {
        console.warn('Failed to update WhatsApp share status on server:', e.message);
      }
    }

    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId ? { ...p, phone: phone || p.phone, whatsappStatus: 'Shared', lastSharedAt: sharedAt } : p
      )
    );
    setSelectedPatient((prev) =>
      prev && prev.id === patientId
        ? { ...prev, phone: phone || prev.phone, whatsappStatus: 'Shared', lastSharedAt: sharedAt }
        : prev
    );
    setPrescription((prev) =>
      prev ? { ...prev, phone: phone || prev.phone, whatsappStatus: 'Shared', lastSharedAt: sharedAt } : prev
    );
    return sharedAt;
  };

  const resetToNewPatient = () => {
    setPrescription(null);
    setDuration(null);
    setActiveRecordingId(null);
    setIsPrescriptionConfirmed(false);
    setSelectedPatient(null);
    setIsPlayingAudio(false);
    setAudioProgress(0);
    setCurrentScreen('dictate');
  };

  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en;

  return (
    <PrescriptionContext.Provider
      value={{
        // Auth
        isAuthenticated,
        currentDoctor,
        authError,
        authLoading,
        login,
        signup,
        logout,
        updateCurrentDoctorProfile,
        // UI
        t,
        currentScreen,
        navigateTo,
        activeMainTab,
        setActiveMainTab,
        // Recordings
        doctorRecordings,
        addDoctorRecording,
        deleteDoctorRecording,
        loadRecordingIntoPrescription,
        playRecordingAudio,
        pauseRecordingAudio,
        playingRecordingId,
        playbackProgress,
        // Language
        language,
        setLanguage,
        patientLanguage,
        setPatientLanguage,
        // Prescription
        prescription,
        setPrescription,
        duration,
        selectDuration,
        activeRecordingId,
        setActiveRecordingId,
        isPrescriptionConfirmed,
        setIsPrescriptionConfirmed,
        isPlayingAudio,
        audioProgress,
        toggleAudio,
        // Patients
        patients,
        setPatients,
        selectedPatient,
        setSelectedPatient,
        isReadingAloudHistory,
        toggleHistoryAudio,
        updateMedicine,
        addMedicine,
        removeMedicine,
        updatePrescriptionField,
        confirmAndSavePrescription,
        markPatientWhatsAppShared,
        resetToNewPatient,
        // Toasts
        toasts,
        showToast,
        dismissToast
      }}
    >
      {children}
    </PrescriptionContext.Provider>
  );
}

export function usePrescription() {
  const context = useContext(PrescriptionContext);
  if (!context) throw new Error('usePrescription must be used within a PrescriptionProvider');
  return context;
}
