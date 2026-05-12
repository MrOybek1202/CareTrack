import { diagnoses } from '../data/mockDb.js';

export const getDiagnoses = (req, res) => {
  const { patientId } = req.query;
  let filteredDiagnoses = [...diagnoses];

  if (patientId) {
    filteredDiagnoses = filteredDiagnoses.filter(d => d.patientId === patientId);
  }

  res.json(filteredDiagnoses);
};

export const createDiagnosis = (req, res) => {
  const { icdCode, description, severity, patientId } = req.body;
  
  if (!icdCode || !patientId) {
    return res.status(400).json({ message: 'ICD Code and Patient ID are required' });
  }

  const newDiagnosis = {
    id: Date.now().toString(),
    icdCode,
    description,
    severity,
    patientId,
    date: new Date().toISOString()
  };

  diagnoses.push(newDiagnosis);
  res.status(201).json(newDiagnosis);
};

export const updateDiagnosis = (req, res) => {
  const { id } = req.params;
  const { icdCode, description, severity } = req.body;

  const index = diagnoses.findIndex(d => d.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Diagnosis not found' });
  }

  diagnoses[index] = {
    ...diagnoses[index],
    icdCode: icdCode || diagnoses[index].icdCode,
    description: description || diagnoses[index].description,
    severity: severity || diagnoses[index].severity,
    updatedAt: new Date().toISOString()
  };

  res.json(diagnoses[index]);
};

export const deleteDiagnosis = (req, res) => {
  const { id } = req.params;
  const index = diagnoses.findIndex(d => d.id === id);
  
  if (index === -1) {
    return res.status(404).json({ message: 'Diagnosis not found' });
  }

  const deletedDiagnosis = diagnoses.splice(index, 1);
  res.json({ message: 'Diagnosis deleted successfully', diagnosis: deletedDiagnosis[0] });
};
