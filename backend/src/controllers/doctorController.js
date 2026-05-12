import { doctors } from '../data/mockDb.js';

export const getDoctors = (req, res) => {
  const { search } = req.query;
  let filteredDoctors = [...doctors];

  if (search) {
    filteredDoctors = filteredDoctors.filter(d => 
      d.fullName.toLowerCase().includes(search.toLowerCase()) ||
      d.specialization.toLowerCase().includes(search.toLowerCase())
    );
  }

  res.json(filteredDoctors);
};

export const createDoctor = (req, res) => {
  const { fullName, specialization, department, contactInfo } = req.body;
  
  if (!fullName || !specialization) {
    return res.status(400).json({ message: 'Full name and specialization are required' });
  }

  const newDoctor = {
    id: Date.now().toString(),
    fullName,
    specialization,
    department,
    contactInfo
  };

  doctors.push(newDoctor);
  res.status(201).json(newDoctor);
};

export const updateDoctor = (req, res) => {
  const { id } = req.params;
  const { fullName, specialization, department, contactInfo } = req.body;

  const index = doctors.findIndex(d => d.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Doctor not found' });
  }

  doctors[index] = {
    ...doctors[index],
    fullName: fullName || doctors[index].fullName,
    specialization: specialization || doctors[index].specialization,
    department: department || doctors[index].department,
    contactInfo: contactInfo || doctors[index].contactInfo
  };

  res.json(doctors[index]);
};

export const deleteDoctor = (req, res) => {
  const { id } = req.params;
  const index = doctors.findIndex(d => d.id === id);
  
  if (index === -1) {
    return res.status(404).json({ message: 'Doctor not found' });
  }

  const deletedDoctor = doctors.splice(index, 1);
  res.json({ message: 'Doctor deleted successfully', doctor: deletedDoctor[0] });
};
