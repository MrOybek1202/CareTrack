import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { 
  ArrowLeft, 
  Activity, 
  Calendar, 
  Clock, 
  Stethoscope, 
  User,
  Plus,
  Edit2,
  Phone,
  Hash,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';

const PatientProfilePage = () => {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        const res = await api.get(`/api/patients/${id}`);
        setPatient(res.data);
      } catch (error) {
        console.error('Error fetching patient details', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPatient();
  }, [id]);

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[--color-natural-primary]"></div>
    </div>
  );

  if (!patient) return (
    <div className="text-center py-20 bg-white rounded-[2rem] border border-[--color-natural-border]">
      <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
      <h3 className="text-2xl font-bold text-[--color-natural-text-dark]">Patient Record Not Found</h3>
      <Link to="/patients" className="mt-6 inline-block text-[--color-natural-primary] font-bold hover:underline">
        Return to Registry
      </Link>
    </div>
  );

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <Link to="/patients" className="inline-flex items-center gap-2 text-[--color-natural-text-muted] hover:text-[--color-natural-primary] transition-colors font-bold group">
          <div className="p-2 bg-white rounded-full border border-[--color-natural-border] group-hover:bg-[--color-natural-bg] transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </div>
          Registry
        </Link>
        <div className="flex gap-4">
           {['Admin', 'Clinician'].includes(user?.role) && (
             <button className="px-6 py-2.5 bg-white border border-[--color-natural-border] text-[--color-natural-text-dark] rounded-full font-bold text-sm flex items-center gap-2 hover:bg-[--color-natural-bg] transition-colors">
               <Edit2 className="w-4 h-4" />
               Edit Profile
             </button>
           )}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left Column: Personal Info Widget */}
        <div className="lg:w-1/3 flex flex-col gap-8">
          <div className="bg-white p-8 rounded-[2rem] border border-[--color-natural-border] shadow-sm">
            <div className="flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-[2rem] bg-[--color-natural-primary] text-white flex items-center justify-center font-bold text-4xl mb-6 shadow-xl shadow-[#4C7C70]/20">
                {patient.fullName.charAt(0)}
              </div>
              <h2 className="text-2xl font-bold text-[--color-natural-text-dark] mb-1">{patient.fullName}</h2>
              <div className="flex items-center gap-2 text-[--color-natural-text-light] font-bold text-xs uppercase tracking-widest mb-6">
                <Hash className="w-3 h-3" />
                ID-{patient.id.slice(0, 8)}
              </div>
              
              <div className="grid grid-cols-2 w-full gap-4 pt-6 border-t border-[#F0F2F0]">
                <div className="text-left p-4 bg-[--color-natural-bg] rounded-2xl">
                  <p className="text-[10px] text-[--color-natural-text-light] font-black uppercase tracking-widest mb-1">Age</p>
                  <p className="font-bold text-[--color-natural-text-dark]">{patient.age} years</p>
                </div>
                <div className="text-left p-4 bg-[--color-natural-bg] rounded-2xl">
                  <p className="text-[10px] text-[--color-natural-text-light] font-black uppercase tracking-widest mb-1">Gender</p>
                  <p className="font-bold text-[--color-natural-text-dark]">{patient.gender}</p>
                </div>
              </div>

              <div className="w-full mt-6 space-y-4 text-left">
                 <div className="flex items-center gap-4 text-[--color-natural-text-muted]">
                    <div className="w-10 h-10 rounded-full bg-[--color-natural-bg] flex items-center justify-center text-[--color-natural-text-light]">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] text-[--color-natural-text-light] font-bold uppercase tracking-widest">Mobile Contact</p>
                      <p className="font-bold text-[--color-natural-text-dark]">{patient.phone}</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-4 text-[--color-natural-text-muted]">
                    <div className="w-10 h-10 rounded-full bg-[--color-natural-bg] flex items-center justify-center text-[--color-natural-text-light]">
                      <Stethoscope className="w-4 h-4" />
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <p className="text-[10px] text-[--color-natural-text-light] font-bold uppercase tracking-widest">Primary Care</p>
                      <p className="font-bold text-[--color-natural-text-dark] truncate">Dr. {patient.assignedDoctor?.fullName || 'Not Assigned'}</p>
                    </div>
                 </div>
              </div>
            </div>
          </div>

          <div className="bg-indigo-600 p-8 rounded-[2rem] text-white shadow-xl shadow-indigo-100">
             <h4 className="font-bold mb-4 flex items-center gap-2">
               <AlertCircle className="w-5 h-5 opacity-50" />
               Quick Actions
             </h4>
             <div className="space-y-3">
                <button className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-bold transition-all text-left px-4">
                   Schedule Appointment
                </button>
                <button className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-bold transition-all text-left px-4">
                   Upload Document
                </button>
                <button className="w-full py-3 bg-white text-indigo-600 rounded-xl text-sm font-black transition-all hover:bg-slate-50">
                   New Diagnosis
                </button>
             </div>
          </div>
        </div>

        {/* Right Column: Diagnosis History (Timeline) */}
        <div className="lg:flex-1">
          <div className="bg-white p-10 rounded-[2rem] border border-[--color-natural-border] shadow-sm">
            <div className="flex justify-between items-center mb-10">
              <div>
                <h4 className="text-2xl font-black text-[--color-natural-text-dark] tracking-tight">Clinical History</h4>
                <p className="text-sm text-[--color-natural-text-muted]">Patient longitudinal diagnosis map</p>
              </div>
            </div>

            <div className="relative pl-8">
              {/* Timeline Line */}
              <div className="absolute left-0 top-2 bottom-8 w-1 bg-[--color-natural-bg] rounded-full"></div>

              {patient.diagnoses.length > 0 ? (
                <div className="space-y-12">
                  {patient.diagnoses.sort((a,b) => new Date(b.date) - new Date(a.date)).map((diag, index) => (
                    <motion.div 
                      key={diag.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="relative"
                    >
                      {/* Timeline Node */}
                      <div className={`absolute -left-[36px] top-1.5 w-4 h-4 rounded-full border-4 border-white ring-4 ring-[--color-natural-bg] ${
                        diag.severity === 'Severe' ? 'bg-[#9C4B4B]' : 
                        diag.severity === 'Moderate' ? 'bg-[#8B7E5E]' : 
                        'bg-[--color-natural-primary]'
                      }`}></div>

                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-3 text-[10px] font-bold text-[--color-natural-text-light] uppercase tracking-widest mb-2">
                           <Calendar className="w-3 h-3" />
                           {new Date(diag.date).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}
                           <span className="w-1 h-1 bg-[--color-natural-text-light] rounded-full mx-1"></span>
                           <Clock className="w-3 h-3" />
                           {new Date(diag.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        
                        <div className="p-6 rounded-3xl bg-[--color-natural-bg]/40 border border-[#F0F2F0] hover:bg-white hover:shadow-md transition-all group">
                           <div className="flex justify-between items-start mb-4">
                             <div>
                                <h5 className="text-xl font-bold text-[--color-natural-text-dark] mb-1">{diag.description}</h5>
                                <span className="text-[10px] font-mono font-bold text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded uppercase">
                                   ICD Code: {diag.icdCode}
                                </span>
                             </div>
                             <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider ${
                               diag.severity === 'Severe' ? 'text-[#9C4B4B] bg-[#FDF1F1]' : 
                               diag.severity === 'Moderate' ? 'text-[#8B7E5E] bg-[#FDF9F3]' : 
                               'text-[--color-natural-primary] bg-[#EAF2ED]'
                             }`}>
                               {diag.severity}
                             </span>
                           </div>
                           <p className="text-sm text-[--color-natural-text-muted] leading-relaxed">
                             Clinical assessment and diagnostic record finalized by attending physician. ICD classification applies to healthcare verification and billing.
                           </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center flex flex-col items-center">
                  <Activity className="w-16 h-16 text-[--color-natural-text-light] mb-4 opacity-20" />
                  <p className="text-[--color-natural-text-muted] font-medium italic">No clinical history recorded for this patient.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientProfilePage;
