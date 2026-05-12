import { patients, doctors, diagnoses } from '../data/mockDb.js';

export const getPatients = (req, res) => {
  const { search } = req.query;
  let filteredPatients = patients.map(p => {
    const doctor = doctors.find(d => d.id === p.assignedDoctorId);
    return { ...p, doctorName: doctor ? doctor.fullName : 'Unassigned' };
  });

  if (search) {
    filteredPatients = filteredPatients.filter(p => 
      p.fullName.toLowerCase().includes(search.toLowerCase()) ||
      p.phone.includes(search)
    );
  }

  res.json(filteredPatients);
};

export const getPatientById = (req, res) => {
  const { id } = req.params;
  const patient = patients.find(p => p.id === id);
  
  if (!patient) {
    return res.status(404).json({ message: 'Patient not found' });
  }

  const doctor = doctors.find(d => d.id === patient.assignedDoctorId);
  const patientDiagnoses = diagnoses.filter(d => d.patientId === id);

  res.json({
    ...patient,
    assignedDoctor: doctor || null,
    diagnoses: patientDiagnoses
  });
};

export const createPatient = (req, res) => {
  const { fullName, age, gender, phone, assignedDoctorId } = req.body;
  
  if (!fullName || !phone) {
    return res.status(400).json({ message: 'Full name and phone are required' });
  }

  const newPatient = {
    id: Date.now().toString(),
    fullName,
    age,
    gender,
    phone,
    assignedDoctorId
  };

  patients.push(newPatient);
  res.status(201).json(newPatient);
};

export const updatePatient = (req, res) => {
  const { id } = req.params;
  const { fullName, age, gender, phone, assignedDoctorId } = req.body;

  const index = patients.findIndex(p => p.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Patient not found' });
  }

  patients[index] = {
    ...patients[index],
    fullName: fullName || patients[index].fullName,
    age: age || patients[index].age,
    gender: gender || patients[index].gender,
    phone: phone || patients[index].phone,
    assignedDoctorId: assignedDoctorId || patients[index].assignedDoctorId
  };

  res.json(patients[index]);
};

export const deletePatient = (req, res) => {
  const { id } = req.params;
  const index = patients.findIndex(p => p.id === id);
  
  if (index === -1) {
    return res.status(404).json({ message: 'Patient not found' });
  }

  const deletedPatient = patients.splice(index, 1);
  res.json({ message: 'Patient deleted successfully', patient: deletedPatient[0] });
};
