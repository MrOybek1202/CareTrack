import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

// In-memory data store for the starter project
export const users = [
  {
    id: uuidv4(),
    fullName: 'System Admin',
    email: 'admin@caretrack.com',
    password: await bcrypt.hash('admin123', 10),
    role: 'Admin'
  },
  {
    id: uuidv4(),
    fullName: 'Dr. Sarah Connor',
    email: 'clinician@caretrack.com',
    password: await bcrypt.hash('clinician123', 10),
    role: 'Clinician'
  },
  {
    id: uuidv4(),
    fullName: 'John Doe',
    email: 'receptionist@caretrack.com',
    password: await bcrypt.hash('receptionist123', 10),
    role: 'Receptionist'
  }
];

export const doctors = [
  {
    id: uuidv4(),
    fullName: 'Dr. Sarah Connor',
    specialization: 'Cardiology',
    department: 'Heart Center',
    contactInfo: 'sarah.connor@caretrack.com'
  },
  {
    id: uuidv4(),
    fullName: 'Dr. Gregory House',
    specialization: 'Diagnostic Medicine',
    department: 'Internal Medicine',
    contactInfo: 'g.house@caretrack.com'
  }
];

export const patients = [
  {
    id: uuidv4(),
    fullName: 'James T. Kirk',
    age: 35,
    gender: 'Male',
    phone: '555-0101',
    assignedDoctorId: doctors[0].id
  },
  {
    id: uuidv4(),
    fullName: 'Ellen Ripley',
    age: 42,
    gender: 'Female',
    phone: '555-0102',
    assignedDoctorId: doctors[1].id
  }
];

export const diagnoses = [
  {
    id: uuidv4(),
    icdCode: 'I10',
    description: 'Essential (primary) hypertension',
    severity: 'Moderate',
    patientId: patients[0].id,
    date: new Date().toISOString()
  },
  {
    id: uuidv4(),
    icdCode: 'J00',
    description: 'Acute nasopharyngitis [common cold]',
    severity: 'Mild',
    patientId: patients[1].id,
    date: new Date().toISOString()
  }
];
