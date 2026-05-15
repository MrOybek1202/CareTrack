import { diagnoses, patients } from '../data/mockDb.js';

const addPatientInfo = (diagnosis) => {
  const patient = patients.find((item) => item.id === diagnosis.patientId);

  return {
    ...diagnosis,
    patient: patient || null
  };
};

export const getDiagnoses = (req, res) => {
  const severity = req.query.severity || '';

  const result = diagnoses
    .filter((diagnosis) => !severity || diagnosis.severity.toLowerCase() === severity.toLowerCase())
    .map(addPatientInfo);

  res.json(result);
};

export const getDiagnosisById = (req, res) => {
  const diagnosis = diagnoses.find((item) => item.id === req.params.id);

  if (!diagnosis) {
    return res.status(404).json({ message: 'Diagnosis not found' });
  }

  res.json(addPatientInfo(diagnosis));
};

export const createDiagnosis = (req, res) => {
  const { icdCode, description, severity, patientId } = req.body;

  if (!icdCode || !description || !severity || !patientId) {
    return res.status(400).json({ message: 'All diagnosis fields are required' });
  }

  const patientExists = patients.some((patient) => patient.id === patientId);

  if (!patientExists) {
    return res.status(400).json({ message: 'Patient does not exist' });
  }

  const diagnosis = {
    id: Date.now().toString(),
    icdCode,
    description,
    severity,
    patientId,
    createdAt: new Date().toISOString()
  };

  diagnoses.unshift(diagnosis);
  res.status(201).json(addPatientInfo(diagnosis));
};

export const updateDiagnosis = (req, res) => {
  const diagnosis = diagnoses.find((item) => item.id === req.params.id);

  if (!diagnosis) {
    return res.status(404).json({ message: 'Diagnosis not found' });
  }

  if (req.body.patientId) {
    const patientExists = patients.some((patient) => patient.id === req.body.patientId);

    if (!patientExists) {
      return res.status(400).json({ message: 'Patient does not exist' });
    }
  }

  diagnosis.icdCode = req.body.icdCode || diagnosis.icdCode;
  diagnosis.description = req.body.description || diagnosis.description;
  diagnosis.severity = req.body.severity || diagnosis.severity;
  diagnosis.patientId = req.body.patientId || diagnosis.patientId;

  res.json(addPatientInfo(diagnosis));
};

export const deleteDiagnosis = (req, res) => {
  const index = diagnoses.findIndex((item) => item.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ message: 'Diagnosis not found' });
  }

  diagnoses.splice(index, 1);
  res.json({ message: 'Diagnosis deleted successfully' });
};
