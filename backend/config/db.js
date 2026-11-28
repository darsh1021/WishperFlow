import mongoose from 'mongoose';
import { SEED_DOCTORS } from './doctors.js';

let isConnected = false;

export async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bolorx';

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log(`🍃 MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);

    // Auto-seed initial doctors & sample records if empty
    await seedDatabase();
  } catch (error) {
    console.warn(`⚠️ MongoDB connection error: ${error.message}`);
    console.warn('ℹ️ Running with fallback memory store or waiting for MongoDB service to start.');
  }
}

async function seedDatabase() {
  try {
    const { default: Doctor } = await import('../models/Doctor.js');
    const { default: Patient } = await import('../models/Patient.js');
    const { default: Recording } = await import('../models/Recording.js');

    const doctorCount = await Doctor.countDocuments();
    if (doctorCount === 0) {
      console.log('🌱 Seeding initial doctors into MongoDB...');
      await Doctor.insertMany(SEED_DOCTORS);
      console.log('✓ Seed doctors inserted.');
    }

    const patientCount = await Patient.countDocuments();
    if (patientCount === 0) {
      console.log('🌱 Seeding sample patients into MongoDB...');
      await Patient.insertMany([
        {
          id: 'pat-deshmukh-1',
          doctorId: 'dr-deshmukh',
          initials: 'RP',
          name: 'Ramesh Patil',
          phone: '+91 98230 11223',
          whatsappStatus: 'Shared',
          lastSharedAt: '24 Nov 2026, 09:42 AM',
          age: '58 yrs',
          meta: '58 yrs · Last visit 24 Nov 2026',
          lastVisitDate: '24 Nov 2026',
          bp: '138/86',
          sugar: '148',
          lastMeds: [
            { name: 'Metformin', dose: '500mg', how: 'Twice daily' },
            { name: 'Amlodipine', dose: '5mg', how: 'Once daily' }
          ]
        },
        {
          id: 'pat-deshmukh-2',
          doctorId: 'dr-deshmukh',
          initials: 'SJ',
          name: 'Sunita Jadhav',
          phone: '+91 98225 44556',
          whatsappStatus: 'Not Shared',
          lastSharedAt: null,
          age: '49 yrs',
          meta: '49 yrs · Last visit 22 Nov 2026',
          lastVisitDate: '22 Nov 2026',
          bp: '124/80',
          sugar: '112',
          lastMeds: [
            { name: 'Telmisartan', dose: '40mg', how: 'Once daily' }
          ]
        },
        {
          id: 'pat-kulkarni-1',
          doctorId: 'dr-kulkarni',
          initials: 'AP',
          name: 'Anjali Pawar',
          phone: '+91 98901 77889',
          whatsappStatus: 'Shared',
          lastSharedAt: '25 Nov 2026, 11:25 AM',
          age: '29 yrs',
          meta: '29 yrs · Last visit 25 Nov 2026',
          lastVisitDate: '25 Nov 2026',
          bp: '116/76',
          sugar: '98',
          lastMeds: [
            { name: 'Folic Acid', dose: '5mg', how: 'Once daily' },
            { name: 'Ferrous Ascorbate', dose: '100mg', how: 'Once daily' }
          ]
        },
        {
          id: 'pat-joshi-1',
          doctorId: 'dr-joshi',
          initials: 'MK',
          name: 'Mahesh Kulkarni',
          phone: '+91 97650 33445',
          whatsappStatus: 'Not Shared',
          lastSharedAt: null,
          age: '64 yrs',
          meta: '64 yrs · Last visit 26 Nov 2026',
          lastVisitDate: '26 Nov 2026',
          bp: '144/90',
          sugar: '132',
          lastMeds: [
            { name: 'Atorvastatin', dose: '20mg', how: 'Once daily' },
            { name: 'Ecosprin', dose: '75mg', how: 'Once daily' }
          ]
        }
      ]);
      console.log('✓ Seed patients inserted.');
    }

    const recordingCount = await Recording.countDocuments();
    if (recordingCount === 0) {
      console.log('🌱 Seeding sample recordings into MongoDB...');
      await Recording.insertMany([
        {
          id: 'rec-deshmukh-1',
          doctorId: 'dr-deshmukh',
          doctorName: 'Dr. Anand Deshmukh',
          createdAt: new Date('2026-11-24T09:30:00.000Z'),
          timestampFormatted: '09:30 AM',
          dateFormatted: '24 Nov 2026',
          language: 'mr',
          durationSec: 28,
          durationFormatted: '0:28',
          sizeBytes: 0,
          filename: 'ramesh_patil_consult.webm',
          hasAudioFile: false,
          audioUrl: null,
          rawTranscript: 'रमेश पाटील, वय ५८ वर्षे. बीपी १३८/८६, शुगर १४८. मेटफॉर्मिन ५०० मिलीग्राम दिवसातून दोनदा आणि अमलोडिपीन ५ मिलीग्राम रोज सकाळी.',
          patientName: 'Ramesh Patil',
          patientInitials: 'RP',
          bp: '138/86',
          sugar: '148',
          medicinesCount: 2,
          status: 'Confirmed',
          parsed: {
            patientName: 'Ramesh Patil',
            initials: 'RP',
            age: '58 yrs',
            date: '24 Nov 2026',
            bp: '138/86',
            sugar: '148',
            medicines: [
              { num: 1, name: 'Metformin', dose: '500mg', howOften: 'Twice daily', when: 'After food', forHowLong: '30 days' },
              { num: 2, name: 'Amlodipine', dose: '5mg', howOften: 'Once daily', when: 'Before food', forHowLong: '30 days' }
            ]
          }
        },
        {
          id: 'rec-kulkarni-1',
          doctorId: 'dr-kulkarni',
          doctorName: 'Dr. Priya Kulkarni',
          createdAt: new Date('2026-11-25T11:15:00.000Z'),
          timestampFormatted: '11:15 AM',
          dateFormatted: '25 Nov 2026',
          language: 'mr',
          durationSec: 22,
          durationFormatted: '0:22',
          sizeBytes: 0,
          filename: 'anjali_pawar_anc.webm',
          hasAudioFile: false,
          audioUrl: null,
          rawTranscript: 'अंजली पवार, वय २९ वर्षे. बीपी ११६/७६. फॉलिक अॅसिड ५ मिलीग्राम आणि आयर्न टॅबलेट रोज एकदा जेवणानंतर.',
          patientName: 'Anjali Pawar',
          patientInitials: 'AP',
          bp: '116/76',
          sugar: '98',
          medicinesCount: 2,
          status: 'Confirmed',
          parsed: {
            patientName: 'Anjali Pawar',
            initials: 'AP',
            age: '29 yrs',
            date: '25 Nov 2026',
            bp: '116/76',
            sugar: '98',
            medicines: [
              { num: 1, name: 'Folic Acid', dose: '5mg', howOften: 'Once daily', when: 'After food', forHowLong: '30 days' },
              { num: 2, name: 'Ferrous Ascorbate', dose: '100mg', howOften: 'Once daily', when: 'After food', forHowLong: '30 days' }
            ]
          }
        },
        {
          id: 'rec-joshi-1',
          doctorId: 'dr-joshi',
          doctorName: 'Dr. Rajesh Joshi',
          createdAt: new Date('2026-11-26T10:05:00.000Z'),
          timestampFormatted: '10:05 AM',
          dateFormatted: '26 Nov 2026',
          language: 'hi',
          durationSec: 31,
          durationFormatted: '0:31',
          sizeBytes: 0,
          filename: 'mahesh_kulkarni_cardio.webm',
          hasAudioFile: false,
          audioUrl: null,
          rawTranscript: 'महेश कुलकर्णी, उम्र ६४ साल. बीपी १४४/९०, शुगर १३२. एटोरवास्टेटिन २० एमजी रात को सोते समय और इकोस्प्रिन ७५ एमजी रोज सुबह.',
          patientName: 'Mahesh Kulkarni',
          patientInitials: 'MK',
          bp: '144/90',
          sugar: '132',
          medicinesCount: 2,
          status: 'Confirmed',
          parsed: {
            patientName: 'Mahesh Kulkarni',
            initials: 'MK',
            age: '64 yrs',
            date: '26 Nov 2026',
            bp: '144/90',
            sugar: '132',
            medicines: [
              { num: 1, name: 'Atorvastatin', dose: '20mg', howOften: 'Once daily', when: 'At bedtime', forHowLong: '30 days' },
              { num: 2, name: 'Ecosprin', dose: '75mg', howOften: 'Once daily', when: 'After food', forHowLong: '30 days' }
            ]
          }
        }
      ]);
      console.log('✓ Seed recordings inserted.');
    }
  } catch (err) {
    console.warn('⚠️ Seeding error:', err.message);
  }
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}
