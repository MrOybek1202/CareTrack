import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { 
  Users, 
  Stethoscope, 
  Activity, 
  TrendingUp,
  Clock,
  ArrowRight,
  Plus
} from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

const StatCard = ({ title, value, icon: Icon, color, trend, trendDown }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white p-6 rounded-[2rem] border border-[--color-natural-border] shadow-sm hover:shadow-md transition-shadow"
  >
    <p className="text-[--color-natural-text-muted] text-[11px] font-bold uppercase tracking-widest mb-1">{title}</p>
    <div className="flex justify-between items-end">
      <h3 className="text-3xl font-bold text-[--color-natural-text-dark]">{value}</h3>
      <div className={`${color} p-2 rounded-xl text-white`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
    {trend && (
      <div className={`mt-3 flex items-center text-[10px] font-bold uppercase ${trendDown ? 'text-[#9C4B4B]' : 'text-[--color-natural-primary]'}`}>
        {trendDown ? (
          <TrendingUp className="w-3 h-3 mr-1 rotate-180" />
        ) : (
          <TrendingUp className="w-3 h-3 mr-1" />
        )}
        {trend} this month
      </div>
    )}
  </motion.div>
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    patients: 0,
    doctors: 0,
    diagnoses: 0
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes, dRes, dgRes] = await Promise.all([
          api.get('/api/patients'),
          api.get('/api/doctors'),
          api.get('/api/diagnoses')
        ]);
        setStats({
          patients: pRes.data.length,
          doctors: dRes.data.length,
          diagnoses: dgRes.data.length
        });
      } catch (error) {
        console.error('Error fetching dashboard stats', error);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-end">
        <div>
          <p className="text-[--color-natural-text-muted] font-medium mb-1">Hey, Dr. Ronald!</p>
          <h2 className="text-4xl font-black text-[--color-natural-text-dark] tracking-tight">Let's get to work</h2>
        </div>
        <div className="flex gap-2">
           <button className="p-3 bg-white border border-[--color-natural-border] rounded-xl text-[--color-natural-text-muted] hover:bg-[--color-natural-bg] transition-colors">
             <Clock className="w-5 h-5" />
           </button>
        </div>
      </header>

      {/* Top Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Active Patients" 
          value={stats.patients.toLocaleString()} 
          icon={Users} 
          color="bg-[--color-natural-primary]"
          trend="+12%"
        />
        <StatCard 
          title="Physicians" 
          value={stats.doctors} 
          icon={Stethoscope} 
          color="bg-[#8B7E5E]"
        />
        <StatCard 
          title="Diagnoses" 
          value={stats.diagnoses} 
          icon={Activity} 
          color="bg-indigo-500"
          trend="+5%"
        />
        <StatCard 
          title="Avg. Wait Time" 
          value="14m" 
          icon={Clock} 
          color="bg-[#9C4B4B]"
          trend="+3m"
          trendDown
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Section */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-[2rem] border border-[--color-natural-border] shadow-sm overflow-hidden flex flex-col">
            <div className="p-8 border-b border-[#F0F2F0] flex justify-between items-center">
              <div>
                <h4 className="text-xl font-bold text-[--color-natural-text-dark]">Current Patients</h4>
                <p className="text-sm text-[--color-natural-text-muted]">Active caseload for today</p>
              </div>
              <Link to="/patients" className="px-4 py-2 bg-[--color-natural-bg] text-[--color-natural-primary] rounded-xl font-bold text-sm hover:bg-[#E5F1EE] transition-colors">
                Add Patient
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-[--color-natural-bg] text-[--color-natural-text-light] uppercase text-[10px] font-bold tracking-widest">
                  <tr>
                    <th className="px-8 py-4">Patient Info</th>
                    <th className="px-8 py-4">Status</th>
                    <th className="px-8 py-4 text-right">View</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F2F0]">
                  {[1, 2, 3].map((i) => (
                    <tr key={i} className="hover:bg-[--color-natural-bg] transition-colors group">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#E5F1EE] flex items-center justify-center text-[--color-natural-primary] text-xs font-bold">LC</div>
                          <div>
                            <p className="font-bold text-[--color-natural-text-dark]">Liam Carter</p>
                            <p className="text-xs text-[--color-natural-text-light]">1st visit • ID-29001</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <span className="px-3 py-1 rounded-full bg-[#EAF2ED] text-[--color-natural-primary] text-[10px] font-bold uppercase tracking-wider">
                          Stable
                        </span>
                      </td>
                      <td className="px-8 py-5 text-right">
                        <button className="p-2 text-[--color-natural-text-light] hover:text-[--color-natural-primary] transition-colors">
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Side Widget */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-cyan-400 to-indigo-500 text-white rounded-[2rem] p-8 shadow-xl shadow-indigo-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Quick Diagnosis</h3>
              <Activity className="w-6 h-6 opacity-50" />
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md border border-white/20">
                <p className="text-xs text-white/60 mb-1">Upcoming Appointments</p>
                <div className="space-y-3 mt-4">
                  {[1, 2].map(i => (
                    <div key={i} className="flex items-center gap-3">
                       <div className="w-8 h-8 rounded-full bg-white/20"></div>
                       <div className="flex-1">
                          <p className="text-sm font-bold">Mia Smith</p>
                          <p className="text-[10px] text-white/60">10:30 am - Online</p>
                       </div>
                    </div>
                  ))}
                </div>
              </div>
              <button className="w-full py-4 bg-white text-indigo-600 rounded-2xl font-black text-sm shadow-lg shadow-black/5 hover:bg-slate-50 transition-all uppercase tracking-widest">
                Review Records
              </button>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] border border-[--color-natural-border] p-8 shadow-sm">
            <div className="flex justify-between items-center mb-6">
               <h4 className="font-bold text-[--color-natural-text-dark]">Clinic Staff On-Duty</h4>
               <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            </div>
            <div className="space-y-6">
              {[1, 2].map(i => (
                <div key={i} className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-xl bg-[--color-natural-bg] flex items-center justify-center font-bold text-xs text-[--color-natural-primary]">
                      PH
                   </div>
                   <div>
                      <p className="text-sm font-bold text-[--color-natural-text-dark]">Dr. Paul Henery</p>
                      <p className="text-[10px] text-[--color-natural-text-light] uppercase tracking-widest font-bold">Pediatrics • R-402</p>
                   </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
