import Doctor from '../models/Doctor.js';
import { isDbConnected } from '../config/db.js';
import { doctors as memoryDoctors } from '../models/memoryStore.js';

// POST /api/auth/login
export async function loginDoctor(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide both email and password'
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    let doctor = null;

    if (isDbConnected()) {
      doctor = await Doctor.findOne({ email: cleanEmail }).lean();
    } else {
      doctor = memoryDoctors.find((d) => d.email && d.email.toLowerCase() === cleanEmail);
    }

    if (!doctor || doctor.password !== password.trim()) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    // Generate session token
    const token = `token_${doctor.id}_${Date.now()}`;

    // Exclude password from response
    const { password: _, _id, __v, ...doctorProfile } = doctor;

    res.json({
      success: true,
      message: 'Login successful',
      token,
      doctor: doctorProfile
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, error: 'Internal login error' });
  }
}

// POST /api/auth/signup
export async function signupDoctor(req, res) {
  try {
    const {
      name,
      email,
      password,
      title = 'MD (General Medicine)',
      role = 'General Physician',
      regNo = '',
      clinicName = '',
      department = '',
      phone = '',
      experience = '5 years',
      preferredLanguage = 'mr',
      bio = ''
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Doctor name, email, and password are required'
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    let existing = null;

    if (isDbConnected()) {
      existing = await Doctor.findOne({ email: cleanEmail });
    } else {
      existing = memoryDoctors.find((d) => d.email && d.email.toLowerCase() === cleanEmail);
    }

    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'A doctor account with this email address already exists'
      });
    }

    const id = `dr-${Date.now()}`;
    const tenantId = `tenant-${Date.now()}`;
    const cleanName = name.trim().startsWith('Dr.') ? name.trim() : `Dr. ${name.trim()}`;
    const initials = cleanName
      .replace(/^Dr\.\s*/i, '')
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'DR';

    const newDoctorData = {
      id,
      tenantId,
      email: cleanEmail,
      password: password.trim(),
      name: cleanName,
      title: title.trim(),
      role: role.trim(),
      regNo: regNo.trim() || `MCI-${Math.floor(10000 + Math.random() * 90000)}`,
      initials,
      clinicName: clinicName.trim() || 'Private Clinical Practice',
      department: department.trim() || role.trim(),
      phone: phone.trim(),
      experience: experience.trim(),
      preferredLanguage,
      bio: bio.trim()
    };

    let createdDoc = newDoctorData;
    if (isDbConnected()) {
      const doc = await Doctor.create(newDoctorData);
      createdDoc = doc.toObject();
    }
    memoryDoctors.push(newDoctorData);

    const token = `token_${newDoctorData.id}_${Date.now()}`;
    const { password: _, _id, __v, ...doctorProfile } = createdDoc;

    res.status(201).json({
      success: true,
      message: 'Doctor account created successfully',
      token,
      doctor: doctorProfile
    });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ success: false, error: 'Internal signup error' });
  }
}

// GET /api/auth/me
export async function getCurrentDoctor(req, res) {
  try {
    const authHeader = req.headers.authorization;
    const doctorIdHeader = req.headers['x-doctor-id'];

    let doctorId = doctorIdHeader;
    if (!doctorId && authHeader && authHeader.startsWith('Bearer token_')) {
      const parts = authHeader.replace('Bearer ', '').split('_');
      if (parts.length >= 2) {
        doctorId = parts[1];
      }
    }

    if (!doctorId) {
      return res.status(401).json({ success: false, error: 'Unauthorized: No doctor session found' });
    }

    let doctor = null;
    if (isDbConnected()) {
      doctor = await Doctor.findOne({ id: doctorId }).lean();
    } else {
      doctor = memoryDoctors.find((d) => d.id === doctorId);
    }

    if (!doctor) {
      return res.status(404).json({ success: false, error: 'Doctor account not found' });
    }

    const { password: _, _id, __v, ...doctorProfile } = doctor;
    res.json({ success: true, doctor: doctorProfile });
  } catch (err) {
    console.error('getCurrentDoctor error:', err);
    res.status(500).json({ success: false, error: 'Internal error' });
  }
}

// GET /api/auth/seed-accounts
export async function getSeedDoctors(req, res) {
  try {
    let docs = [];
    if (isDbConnected()) {
      docs = await Doctor.find().limit(3).lean();
    }
    if (!docs || docs.length === 0) {
      docs = memoryDoctors.slice(0, 3);
    }

    const seedAccounts = docs.slice(0, 3).map((d) => ({
      id: d.id,
      name: d.name,
      email: d.email,
      password: d.password,
      role: d.role,
      clinicName: d.clinicName
    }));

    res.json({ success: true, data: seedAccounts, accounts: seedAccounts });
  } catch (err) {
    console.error('getSeedDoctors error:', err);
    res.status(500).json({ success: false, error: 'Internal error' });
  }
}
