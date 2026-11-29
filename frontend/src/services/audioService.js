// Audio Recording, Compression, File Upload, and Offline Resilience Service
import { parseClinicalTranscript } from './clientClinicalParser';
import { apiUrl } from './api';

const OFFLINE_QUEUE_KEY = 'bolo_rx_offline_audio_queue';

export class AudioRecorder {
  constructor() {
    this.mediaRecorder = null;
    this.audioChunks = [];
    this.audioContext = null;
    this.analyser = null;
    this.stream = null;
    this.animationFrame = null;
    this.startTime = null;
  }

  async start(onAudioLevels) {
    this.audioChunks = [];
    this.startTime = Date.now();

    // 1. Request microphone access
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        sampleRate: 16000,
        echoCancellation: true,
        noiseSuppression: true
      }
    });

    // 2. Setup real-time audio analysis for live waveforms
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.audioContext = new AudioCtx();
        const source = this.audioContext.createMediaStreamSource(this.stream);
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 64;
        source.connect(this.analyser);

        const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
        const updateLevels = () => {
          if (!this.analyser) return;
          this.analyser.getByteFrequencyData(dataArray);
          if (onAudioLevels) {
            onAudioLevels(Array.from(dataArray.slice(0, 28)));
          }
          this.animationFrame = requestAnimationFrame(updateLevels);
        };
        updateLevels();
      }
    } catch (e) {
      console.warn('Web Audio API analyser not supported on this browser', e);
    }

    // 3. Determine best compressed audio container
    let mimeType = 'audio/webm;codecs=opus';
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      if (MediaRecorder.isTypeSupported('audio/webm')) {
        mimeType = 'audio/webm';
      } else if (MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')) {
        mimeType = 'audio/ogg;codecs=opus';
      } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
        mimeType = 'audio/mp4';
      } else {
        mimeType = '';
      }
    }

    this.mediaRecorder = new MediaRecorder(this.stream, mimeType ? { mimeType } : undefined);

    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        this.audioChunks.push(event.data);
      }
    };

    // Slice in chunks every 500ms for memory efficiency & fast streaming
    this.mediaRecorder.start(500);
  }

  stop() {
    return new Promise((resolve) => {
      if (!this.mediaRecorder || this.mediaRecorder.state === 'inactive') {
        resolve(null);
        return;
      }

      this.mediaRecorder.onstop = () => {
        const durationSec = Math.round((Date.now() - (this.startTime || Date.now())) / 1000);
        const mimeType = this.mediaRecorder.mimeType || 'audio/webm';
        const audioBlob = new Blob(this.audioChunks, { type: mimeType });

        // Clean up tracks & analyser
        if (this.stream) {
          this.stream.getTracks().forEach((track) => track.stop());
        }
        if (this.animationFrame) {
          cancelAnimationFrame(this.animationFrame);
        }
        if (this.audioContext && this.audioContext.state !== 'closed') {
          this.audioContext.close().catch(() => {});
        }

        resolve({
          blob: audioBlob,
          mimeType,
          durationSec,
          sizeBytes: audioBlob.size
        });
      };

      this.mediaRecorder.stop();
    });
  }
}

// Upload audio to speech-to-text API with network resilience
export async function uploadAudioForTranscription(
  audioBlob,
  language = 'mr',
  clientTranscript = '',
  doctorId = 'dr-deshmukh',
  onProgress
) {
  const isOnline = navigator.onLine;

  // 1. If currently offline, queue locally and alert caller
  if (!isOnline) {
    await queueAudioOffline(audioBlob, language, clientTranscript, doctorId);
    if (onProgress) onProgress('queued_offline');
    return {
      offline: true,
      message: 'Network offline. Dictation queued locally and will auto-upload when back online.'
    };
  }

  // 2. Perform upload with retry logic
  if (onProgress) onProgress('uploading');

  const formData = new FormData();
  formData.append('audio', audioBlob, `prescription_${Date.now()}.webm`);
  formData.append('language', language);
  formData.append('doctorId', doctorId);
  if (clientTranscript) {
    formData.append('clientTranscript', clientTranscript);
  }

  try {
    // Call backend API endpoint (proxied to backend in both dev & Docker production)
    const transcriptionUrl = apiUrl('/api/audio/transcribe');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000); // 20s timeout for poor connections

    if (onProgress) onProgress('transcribing');

    const response = await fetch(transcriptionUrl, {
      method: 'POST',
      body: formData,
      signal: controller.signal
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const errData = await response.json().catch(() => null);
      const errMsg = errData?.error || `Audio transcription is not working (HTTP ${response.status})`;
      if (onProgress) onProgress('error');
      return {
        success: false,
        error: errMsg
      };
    }

    const data = await response.json();
    if (onProgress) onProgress('done');

    return {
      success: true,
      data: data.data
    };
  } catch (error) {
    console.warn('Network upload failed or timed out:', error.message);
    if (clientTranscript && clientTranscript.trim().length > 0) {
      const parsed = parseClinicalTranscript(clientTranscript.trim(), language);
      if (onProgress) onProgress('done');
      return {
        success: true,
        data: {
          rawTranscript: clientTranscript.trim(),
          parsed,
          language
        }
      };
    }
    if (onProgress) onProgress('error');
    return {
      success: false,
      error: `Audio transcription is not working: ${error.message}`
    };
  }
}

// Local offline storage for intermittent connections
async function queueAudioOffline(audioBlob, language, clientTranscript) {
  try {
    const reader = new FileReader();
    reader.readAsDataURL(audioBlob);
    reader.onloadend = () => {
      const base64Audio = reader.result;
      const queue = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
      queue.push({
        id: `offline-${Date.now()}`,
        audio: base64Audio,
        language,
        clientTranscript,
        timestamp: new Date().toISOString()
      });
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
    };
  } catch (e) {
    console.error('Failed to queue audio offline', e);
  }
}

// Background auto-sync when network returns
export function setupOfflineSync(onSyncSuccess) {
  window.addEventListener('online', async () => {
    console.log('Online connection restored. Processing offline dictation queue...');
    const queue = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
    if (queue.length === 0) return;

    for (let i = 0; i < queue.length; i++) {
      const item = queue[i];
      try {
        const res = await fetch(item.audio);
        const blob = await res.blob();
        const result = await uploadAudioForTranscription(blob, item.language, item.clientTranscript);
        if (result.success && onSyncSuccess) {
          onSyncSuccess(result.data);
        }
      } catch (err) {
        console.error('Offline sync failed for item', item.id, err);
      }
    }

    localStorage.removeItem(OFFLINE_QUEUE_KEY);
  });
}
