// Seed Doctors Configuration with Email & Password Authentication (No Gender)
export const SEED_DOCTORS = [
  {
    id: 'dr-deshmukh',
    tenantId: 'tenant-deshmukh',
    email: 'anand.deshmukh@bolorx.in',
    password: 'doctor123',
    name: 'Dr. Anand Deshmukh',
    title: 'MD (Internal Medicine)',
    role: 'General Physician',
    regNo: 'MCI-48291',
    initials: 'AD',
    clinicName: 'Deshmukh Health Clinic',
    department: 'Internal Medicine & Diabetology',
    phone: '+91 98220 12345',
    experience: '14 years',
    preferredLanguage: 'mr',
    bio: 'Specialist in chronic disease management, diabetes, and hypertension in adults and senior patients.'
  },
  {
    id: 'dr-kulkarni',
    tenantId: 'tenant-kulkarni',
    email: 'priya.kulkarni@bolorx.in',
    password: 'doctor123',
    name: 'Dr. Priya Kulkarni',
    title: 'MBBS, DGO (Obstetrics & Gynecology)',
    role: 'Consultant Gynecologist',
    regNo: 'MCI-51820',
    initials: 'PK',
    clinicName: 'Kulkarni Women & Maternity Clinic',
    department: 'Obstetrics & Gynecology',
    phone: '+91 98220 54321',
    experience: '11 years',
    preferredLanguage: 'mr',
    bio: 'Specialist in maternal healthcare, prenatal care, women health consultations, and preventive medicine.'
  },
  {
    id: 'dr-joshi',
    tenantId: 'tenant-joshi',
    email: 'rajesh.joshi@bolorx.in',
    password: 'doctor123',
    name: 'Dr. Rajesh Joshi',
    title: 'MD, DM (Cardiology)',
    role: 'Senior Cardiologist',
    regNo: 'MCI-39104',
    initials: 'RJ',
    clinicName: 'Apex Heart Care Center',
    department: 'Department of Cardiology',
    phone: '+91 98220 99887',
    experience: '18 years',
    preferredLanguage: 'hi',
    bio: 'Senior cardiologist focusing on cardiac preventive protocols, post-angioplasty care, and hypertension.'
  }
];

export function getDoctorById(id, doctorsList = SEED_DOCTORS) {
  return doctorsList.find(d => d.id === id) || doctorsList[0];
}
