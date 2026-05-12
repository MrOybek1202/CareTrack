import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  Plus, 
  Search, 
  MoreVertical, 
  UserPlus,
  Phone,
  Calendar,
  Filter,
  Users
} from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PatientList = () => {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const res = await api.get(`/api/patients?search=${search}`);
        setPatients(res.data);
      } catch (error) {
        console.error('Error fetching patients', error);
      }
    };
    fetchPatients();
  }, [search]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-[--color-natural-text-dark]">Patients</h2>
          <p className="text-[--color-natural-text-muted]">Comprehensive medical record index</p>
        </div>
        {['Admin', 'Receptionist'].includes(user?.role) && (
          <button className="bg-[--color-natural-primary] hover:bg-[#3D635A] text-white px-8 py-3 rounded-full font-bold flex items-center gap-2 transition-all shadow-lg shadow-[#4C7C70]/20">
            <Plus className="w-5 h-5" />
            Add Patient
          </button>
        )}
      </div>

      <div className="relative">
        <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
          <Search className="w-5 h-5 text-[--color-natural-text-light]" />
        </div>
        <input 
          type="text" 
          placeholder="Search patient by name, ID or mobile number..."
          className="w-full pl-16 pr-6 py-5 bg-white border border-[--color-natural-border] rounded-full shadow-sm focus:ring-4 focus:ring-[#EAF2ED] focus:border-[--color-natural-primary] outline-none transition-all text-lg font-medium text-[--color-natural-text-dark]"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-[2rem] border border-[--color-natural-border] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-[--color-natural-bg] text-[--color-natural-text-light] uppercase text-[10px] font-bold tracking-widest">
              <tr>
                <th className="px-8 py-5">Patient Name</th>
                <th className="px-8 py-5">Age / Gender</th>
                <th className="px-8 py-5">Assigned Doctor</th>
                <th className="px-8 py-5">Contact</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2F0]">
              {patients.map((patient, index) => (
                <tr 
                  key={patient.id} 
                  className="hover:bg-[--color-natural-bg]/50 transition-all cursor-pointer group"
                >
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-[#E8E3D9] text-[--color-natural-primary] flex items-center justify-center font-bold text-sm">
                        {patient.fullName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-[--color-natural-text-dark] group-hover:text-[--color-natural-primary] transition-colors">{patient.fullName}</p>
                        <p className="text-[10px] font-bold text-[--color-natural-text-light] uppercase tracking-widest">ID-{patient.id.slice(0, 8)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 font-medium text-[--color-natural-text-muted]">
                    {patient.age}y • {patient.gender}
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2 text-[--color-natural-text-dark] font-semibold">
                       <Stethoscope className="w-4 h-4 text-indigo-500" />
                       Dr. {patient.doctorName}
                    </div>
                  </td>
                  <td className="px-8 py-6 text-[--color-natural-text-muted] font-medium">
                    {patient.phone}
                  </td>
                  <td className="px-8 py-6 text-right">
                     <Link to={`/patients/${patient.id}`} className="p-3 text-[--color-natural-text-light] hover:text-[--color-natural-primary] transition-colors inline-block">
                        <ChevronRight className="w-5 h-5" />
                     </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {patients.length === 0 && (
            <div className="py-20 text-center">
              <div className="bg-[--color-natural-bg] w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-10 h-10 text-[--color-natural-text-light]" />
              </div>
              <h3 className="text-xl font-bold text-[--color-natural-text-dark] mb-1">No clinical records found</h3>
              <p className="text-[--color-natural-text-muted]">Try searching with a different keyword</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientList;
