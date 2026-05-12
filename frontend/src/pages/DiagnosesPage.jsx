import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { 
  Plus, 
  Search, 
  Activity, 
  Filter,
  Calendar,
  ChevronRight,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';

const DiagnosesPage = () => {
  const [diagnoses, setDiagnoses] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const { user } = useAuth();

  useEffect(() => {
    const fetchDiagnoses = async () => {
      try {
        const res = await api.get('/api/diagnoses');
        setDiagnoses(res.data);
      } catch (error) {
        console.error('Error fetching diagnoses', error);
      }
    };
    fetchDiagnoses();
  }, []);

  const filteredDiagnoses = diagnoses.filter(d => {
    const matchesSearch = d.description.toLowerCase().includes(search.toLowerCase()) || 
                          d.icdCode.toLowerCase().includes(search.toLowerCase());
    const matchesSeverity = filter === 'All' || d.severity === filter;
    return matchesSearch && matchesSeverity;
  });

  const severityChips = ['All', 'Severe', 'Moderate', 'Mild'];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-[--color-natural-text-dark]">Clinical Diagnoses</h2>
          <p className="text-[--color-natural-text-muted]">Central registry of ICD-10 medical classifications</p>
        </div>
        {['Admin', 'Clinician'].includes(user?.role) && (
          <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-full font-bold flex items-center gap-2 transition-all shadow-lg shadow-indigo-100">
            <Plus className="w-5 h-5" />
            New Diagnosis
          </button>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-6 items-center">
        <div className="flex-1 relative w-full">
           <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-[--color-natural-text-light] w-5 h-5" />
           <input 
             type="text" 
             placeholder="Search by description or ICD code..."
             className="w-full pl-16 pr-6 py-4 bg-white border border-[--color-natural-border] rounded-full shadow-sm focus:ring-4 focus:ring-indigo-50 outline-none transition-all"
             value={search}
             onChange={(e) => setSearch(e.target.value)}
           />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto">
           {severityChips.map(chip => (
             <button
               key={chip}
               onClick={() => setFilter(chip)}
               className={`px-6 py-2.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                 filter === chip 
                   ? 'bg-indigo-500 text-white shadow-md shadow-indigo-100' 
                   : 'bg-white border border-[--color-natural-border] text-[--color-natural-text-muted] hover:bg-[--color-natural-bg]'
               }`}
             >
               {chip}
             </button>
           ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredDiagnoses.map((diag, index) => (
          <motion.div 
            key={diag.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`bg-white rounded-[2rem] border border-[--color-natural-border] shadow-sm overflow-hidden flex relative hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}
          >
            {/* Severity Strip */}
            <div className={`w-3 h-full absolute left-0 ${
              diag.severity === 'Severe' ? 'bg-[#9C4B4B]' : 
              diag.severity === 'Moderate' ? 'bg-[#D4A017]' : 
              'bg-[--color-natural-primary]'
            }`}></div>
            
            <div className="p-8 pl-10 w-full flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-2 rounded-xl ${
                    diag.severity === 'Severe' ? 'bg-[#FDF1F1] text-[#9C4B4B]' : 
                    'bg-[--color-natural-bg] text-indigo-500'
                  }`}>
                    {diag.severity === 'Severe' ? <AlertTriangle className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                  </div>
                  <span className="text-[10px] font-mono font-bold text-white bg-indigo-500 px-3 py-1 rounded-full uppercase tracking-tighter">
                    {diag.icdCode}
                  </span>
                </div>
                <h4 className="text-xl font-bold text-[--color-natural-text-dark] mb-2 leading-snug">{diag.description}</h4>
              </div>

              <div className="mt-8 pt-6 border-t border-[#F0F2F0] flex justify-between items-center">
                 <div className="flex items-center gap-2 text-[--color-natural-text-light]">
                    <Calendar className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">{new Date(diag.date).toLocaleDateString()}</span>
                 </div>
                 <button className="text-[--color-natural-primary] p-2 hover:bg-[--color-natural-bg] rounded-full transition-colors">
                    <ChevronRight className="w-5 h-5" />
                 </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      
      {filteredDiagnoses.length === 0 && (
         <div className="py-20 text-center bg-white rounded-[2rem] border border-[--color-natural-border]">
           <Activity className="w-16 h-16 text-[--color-natural-text-light] mx-auto mb-4 opacity-30" />
           <p className="text-[--color-natural-text-muted] font-medium">No matching diagnoses found in registry.</p>
         </div>
      )}
    </div>
  );
};

export default DiagnosesPage;
