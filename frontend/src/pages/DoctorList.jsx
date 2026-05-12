import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  Stethoscope, 
  Search, 
  Plus, 
  Mail, 
  MapPin,
  ChevronRight
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';

const DoctorList = () => {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await api.get(`/api/doctors?search=${search}`);
        setDoctors(res.data);
      } catch (error) {
        console.error('Error fetching doctors', error);
      }
    };
    fetchDoctors();
  }, [search]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-[--color-natural-text-dark]">Medical Staff</h2>
          <p className="text-[--color-natural-text-muted]">Clinic physicians and specialists registry</p>
        </div>
        {user?.role === 'Admin' && (
          <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-full font-bold flex items-center gap-2 transition-all shadow-lg shadow-indigo-100">
            <Plus className="w-5 h-5" />
            Add Doctor
          </button>
        )}
      </div>

      <div className="relative">
        <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
          <Search className="w-5 h-5 text-[--color-natural-text-light]" />
        </div>
        <input 
          type="text" 
          placeholder="Search staff by name or specialty..."
          className="w-full pl-16 pr-6 py-5 bg-white border border-[--color-natural-border] rounded-full shadow-sm focus:ring-4 focus:ring-indigo-50 outline-none transition-all text-lg font-medium text-[--color-natural-text-dark]"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {doctors.map((doctor, index) => (
          <motion.div 
            key={doctor.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-white p-8 rounded-[2rem] border border-[--color-natural-border] shadow-sm flex flex-col items-center text-center group hover:-translate-y-2 transition-all transition-duration-300"
          >
            <div className="relative mb-6">
               <div className="w-24 h-24 rounded-full bg-[#E5F1EE] p-1 border-2 border-white shadow-md">
                  <div className="w-full h-full rounded-full bg-[#E8E3D9] text-[--color-natural-primary] flex items-center justify-center font-black text-2xl group-hover:bg-[--color-natural-primary] group-hover:text-white transition-all duration-300">
                    {doctor.fullName.split(' ').pop()?.charAt(0)}
                  </div>
               </div>
               <div className="absolute bottom-1 right-1 w-5 h-5 bg-green-500 border-2 border-white rounded-full shadow-sm"></div>
            </div>
            
            <div className="flex-1 space-y-2">
              <h4 className="text-xl font-bold text-[--color-natural-text-dark] group-hover:text-[--color-natural-primary] transition-colors">{doctor.fullName}</h4>
              <span className="inline-block px-4 py-1 rounded-full bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest">
                {doctor.specialization}
              </span>
              <p className="text-[--color-natural-text-light] font-bold text-[10px] uppercase tracking-widest pt-2 flex items-center justify-center gap-1">
                <MapPin className="w-3 h-3" />
                {doctor.department}
              </p>
            </div>

            <div className="w-full h-[1px] bg-[#F0F2F0] my-6"></div>
            
            <div className="w-full flex items-center justify-center gap-4 text-[--color-natural-text-light]">
               <button className="p-3 hover:bg-[--color-natural-bg] hover:text-[--color-natural-primary] rounded-full transition-all">
                  <Mail className="w-5 h-5" />
               </button>
               <button className="p-3 bg-[--color-natural-bg] text-[--color-natural-text-dark] px-6 rounded-full font-bold text-xs hover:bg-slate-100 transition-all">
                  Profile
               </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default DoctorList;
