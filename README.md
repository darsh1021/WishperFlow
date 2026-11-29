# Bolo-Rx (Volo RX) — Voice-First AI Prescription Platform

> **Exact reproduction of Bolo-Rx UI/UX for doctors & patients.**  
> Built with **React 18**, **Tailwind CSS**, **Vite**, and **Node.js Express**, containerized with **Docker Compose**.

---

## 📋 Overview

Bolo-Rx enables physicians to record clinical prescriptions via speech in **Marathi (मराठी)**, **Hindi (हिन्दी)**, and **English**, and instantly parses medication names, dosages, timings, and test reminders. Patients receive clear regional language instructions along with an audio voice note on WhatsApp.

### Responsive Design & Architecture

The application renders a clean desktop doctor platform without any dummy data that is fully responsive:
- **Clean Initial State**: No pre-populated fake patients or dummy prescriptions. Starts clean and populates dynamically as you dictate or enter prescriptions.
- **Audio Upload & Speech-to-Text Pipeline**:
  - Live microphone dictation with **MediaRecorder** (Opus 16kHz WebM compression, lightweight ~60KB).
  - Audio file upload support (`.mp3`, `.wav`, `.m4a`, `.webm`, `.ogg`).
  - Code-mixed clinical speech recognition in **Hindi**, **Marathi**, and **English** with drug name preservation.
  - **Offline Resilience**: Local buffer queue with automatic background synchronization when internet connectivity resumes.
- **Desktop & Laptops**: A multi-column clinical workstation displaying the voice dictation console, prescription check, patient WhatsApp view, and patient history side-by-side.
- **Tablets & Mobile Viewports**: The layout seamlessly collapses and stacks into an intuitive touch-friendly flow.
- **Mobile View Code Preserved**: The dedicated mobile application components and screens are preserved in [`frontend/src/screens/`](file:///c:/Users/darsh/Desktop/Projects/Wispher/frontend/src/screens/) and [`frontend/src/views/MobileAppView.jsx`](file:///c:/Users/darsh/Desktop/Projects/Wispher/frontend/src/views/MobileAppView.jsx) for mobile app builds or future packaging.

---

### Core Sections & Features:

1. **Voice Dictation Console**:
   - Header with Bolo-Rx branding & Doctor identity.
   - Interactive language pills: `हिन्दी`, `मराठी`, `English` (dynamically updates all copies).
   - Live dictation mode with animated 28-frequency waveform bars.
   - Dictation input/transcript with `Done` confirmation.
   - Dynamic prompt helper ("Say it like this" with regional examples).

2. **Check Prescription & Verification**:
   - Patient header with editable name, age, and date.
   - Vitals cards: `Blood pressure` and `Sugar`.
   - Structured medication cards with dosage, frequency, and timing grids with quick "+ Add Medicine" capability.
   - Follow-up test and reminder inputs.
   - Duration selector (`30 days`, `60 days`, `90 days`, `Ongoing`).
   - Actions: `Speak a correction`, `Confirm and send to patient`, and `Clear / New`.

3. **Patient Prescription Copy**:
   - "What the patient gets" badge with regional Marathi translation.
   - Patient prescription card with medication breakdown, dosage, and duration.
   - Follow-up test alert in Marathi.
   - Interactive voice note player with progress bar (`ऐका — सोप्या शब्दांत सांगितले · 0:24`).
   - Actions: `Send on WhatsApp`.

4. **Patients & Voice History**:
   - "Ask by voice" query prompt for reviewing patient history.
   - Active patient record with read-aloud audio capability.
   - Previous medications, dosages, and recorded vitals.
   - Patient directory list that dynamically stores all confirmed prescriptions.

5. **Separate Doctor Profiles, Gender & Isolated Workspaces**:
   - **Doctor Portal Selection Screen**: Select from separate clinical profiles or create a new doctor profile with Gender (`Male` / `Female` / `Other`), qualifications, and medical registration number.
   - **Strict Doctor Isolation**: Each doctor operates inside their own private clinical workspace. No mixing or bleeding of prescriptions, recordings, or patient drafts between doctors.
   - **Dedicated Doctor Profile Page**: Edit personal credentials, gender, department, clinic name, contact information, and bio.
   - **Dedicated Audio Vault per Doctor**:
     - Real-time in-browser audio player with soundwave animations, seekable progress slider, and duration counter.
     - Actions: ▶️ Play/Pause, 📋 Load Rx into Workstation, ⬇️ Download Audio (`.webm`), 🗑️ Delete Recording.
     - Search & filters (`All`, `Processed`, `Confirmed`).
   - **Instant Switch Doctor**: Switch between clinical workspaces with a single click.

---

## 🚀 Running the Project

### Method 1: Using Docker Compose (Recommended)

Run both the frontend (served via Nginx), backend API, and MongoDB:

```bash
docker compose up --build
```

The backend reads `GROQ_API_KEY` from `backend/.env` for audio transcription. If setting up a fresh checkout, create that file from the example and add your key before starting:

```powershell
Copy-Item backend\.env.example backend\.env
```

Once `backend/.env` is configured, start the whole app with the single `docker compose up --build` command above. Stop it with `Ctrl+C`; run `docker compose down` to remove the containers.

- **Frontend Application**: [http://localhost:3000](http://localhost:3000) or [http://localhost](http://localhost)
- **Backend API**: [http://localhost:5000](http://localhost:5000)
  - Health check: `http://localhost:5000/api/health`
  - Patients: `http://localhost:5000/api/patients`

---

### Method 2: Running Locally

#### Single Command (Runs both Backend & Frontend):
From the project root:
```bash
npm run dev
```
This automatically launches:
- Backend Express API on `http://localhost:5000`
- Frontend Vite Workstation on `http://localhost:3000`

#### Or Individually in Two Terminals:
1. **Backend**:
```bash
cd backend
npm start
```
2. **Frontend**:
```bash
cd frontend
npm run dev
```

---

## 📁 Directory Structure

```
Wispher/
├── docker-compose.yml           # Multi-container Docker Compose configuration
├── package.json                 # Root script to run both backend & frontend concurrently
├── README.md                    # Project documentation
├── backend/
│   ├── app.js                   # Express application setup, middlewares & API router
│   ├── server.js                # Server entry point & HTTP listener
│   ├── config/                  # Configuration & constants
│   │   ├── doctors.js           # Doctor profiles & metadata
│   │   └── multer.js            # Multer upload limits & in-memory storage
│   ├── controllers/             # Controller handlers for each domain
│   │   ├── audioController.js   # Speech-to-text & dictation simulation
│   │   ├── doctorController.js  # Doctor directory & statistics
│   │   ├── patientController.js # Patient records management
│   │   ├── prescriptionController.js # Prescription creation & verification
│   │   └── recordingController.js    # Doctor audio vault CRUD & streaming
│   ├── middlewares/             # Custom Express middlewares
│   │   ├── errorHandler.js      # Global error handler (prevents unhandled 500s)
│   │   └── uploadMiddleware.js  # Safe Multer file upload wrapper
│   ├── models/                  # Data layer
│   │   └── memoryStore.js       # In-memory stores for patients, prescriptions, recordings
│   ├── routes/                  # Modular route declarations
│   │   ├── audioRoutes.js       # /api/audio/transcribe & /api/dictate/simulate
│   │   ├── doctorRoutes.js      # /api/doctors & recordings vault
│   │   ├── patientRoutes.js     # /api/patients
│   │   ├── prescriptionRoutes.js# /api/prescriptions
│   │   ├── recordingRoutes.js   # /api/recordings/:id/audio
│   │   └── index.js             # Root API router (/api/health, etc.)
│   ├── services/                # Core AI & clinical parsing services
│   │   ├── clinicalParser.js    # Entity extractor for code-mixed Marathi/Hindi/English
│   │   └── speechService.js     # Whisper transcription & fallback processor
│   ├── package.json             # Backend dependencies (express, cors, multer)
│   └── Dockerfile               # Production Docker image for backend
└── frontend/
    ├── Dockerfile               # Multi-stage Docker build with Nginx
    ├── nginx.conf               # Nginx reverse proxy configuration
    ├── package.json             # React, Tailwind, Vite dependencies
    ├── vite.config.js           # Vite server configuration
    ├── tailwind.config.js       # Custom colors (#0B6B5F, #DDEFEB, #F3F6F5)
    ├── postcss.config.js
    ├── index.html               # Noto Sans & Noto Sans Devanagari fonts
    └── src/
        ├── App.jsx              # Main responsive app container
        ├── main.jsx             # React DOM entrypoint
        ├── index.css            # Tailwind & animation rules
        ├── context/
        │   └── PrescriptionContext.jsx  # Global prescription & audio state
        ├── data/
        │   └── mockData.js      # Multilingual text and soundwave data
        ├── components/
        │   ├── Icons.jsx        # SVG icons matching exact designs
        │   ├── BottomNav.jsx    # Preserved mobile bottom navigation
        │   └── DeviceFrame.jsx  # Preserved device frame wrapper
        ├── screens/             # Preserved individual mobile screen modules
        │   ├── DictateScreen.jsx
        │   ├── ListeningScreen.jsx
        │   ├── ConfirmScreen.jsx
        │   ├── PatientCopyScreen.jsx
        │   └── HistoryScreen.jsx
        └── views/
            ├── MobileAppView.jsx       # Preserved mobile app view
            └── WebPlatformView.jsx     # Comprehensive doctor web portal
```

---

## 🎨 Theme & Styling Specification

| Token | Hex Code | Usage |
|---|---|---|
| Primary Teal | `#0B6B5F` | Primary buttons, active tabs, header icons, key doses |
| Teal Accent | `#DDEFEB` | Patient avatars, highlight pills, soundwave fill |
| Background | `#F3F6F5` | App & card surface backgrounds |
| Surface Light | `#EAF4F1` | Soft circle backgrounds, edit pen backgrounds |
| Dark Text | `#10201E` | Primary typography |
| Muted Text | `#4A5A58` | Secondary labels, patient metadata |
| Amber Warning | `#FFF3DC` | Missing duration banner |
| Amber Border | `#B7791F` | Missing duration border |
| Amber Text | `#7A4A00` | Missing duration alert copy |
| Card Border | `#C9DAD6` | Container borders |
| Divider Border | `#D5E0DD` | Horizontal list separators |
