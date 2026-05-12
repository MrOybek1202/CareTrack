import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Hospital, Mail, Lock, Loader2, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

const LoginPage = () => {
  const [email, setEmail] = useState('admin@caretrack.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[--color-natural-bg] font-sans">
      {/* Left side: Form */}
      <div className="flex items-center justify-center p-8">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-md space-y-12"
        >
          <div className="flex items-center gap-3">
            <div className="bg-[--color-natural-primary] p-3 rounded-xl shadow-lg shadow-[#4C7C70]/20">
              <Hospital className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-black text-[--color-natural-text-dark] tracking-tight">CareTrack</h1>
          </div>

          <div className="space-y-2">
            <h2 className="text-4xl font-bold text-[--color-natural-text-dark] tracking-tight">Welcome back</h2>
            <p className="text-[--color-natural-text-muted] font-medium italic">Please enter your details to access the clinical system</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <p className="text-sm font-bold">{error}</p>
              </motion.div>
            )}

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[--color-natural-text-light] uppercase tracking-widest ml-1">Work Email</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[--color-natural-text-light] group-focus-within:text-[--color-natural-primary] transition-colors" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full pl-12 pr-4 py-4 bg-white border border-[--color-natural-border] rounded-xl outline-none focus:ring-4 focus:ring-[#EAF2ED] focus:border-[--color-natural-primary] transition-all text-[--color-natural-text-dark]"
                    placeholder="name@caretrack.com"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[--color-natural-text-light] uppercase tracking-widest ml-1">Secure Password</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[--color-natural-text-light] group-focus-within:text-[--color-natural-primary] transition-colors" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full pl-12 pr-4 py-4 bg-white border border-[--color-natural-border] rounded-xl outline-none focus:ring-4 focus:ring-[#EAF2ED] focus:border-[--color-natural-primary] transition-all text-[--color-natural-text-dark]"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[--color-natural-text-dark] hover:bg-black text-white py-4 rounded-xl font-bold flex items-center justify-center gap-3 transition-all transform active:scale-95 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  Sign In to Dashboard
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="grid grid-cols-3 gap-2 pt-8 border-t border-[--color-natural-border]">
             <div className="p-3 bg-white rounded-lg border border-[--color-natural-border] text-center">
               <p className="text-[10px] font-bold text-[--color-natural-text-light] uppercase mb-1">Admin</p>
               <p className="text-xs font-mono text-[--color-natural-text-dark]">admin123</p>
             </div>
             <div className="p-3 bg-white rounded-lg border border-[--color-natural-border] text-center">
               <p className="text-[10px] font-bold text-[--color-natural-text-light] uppercase mb-1">Clinician</p>
               <p className="text-xs font-mono text-[--color-natural-text-dark]">clinician123</p>
             </div>
             <div className="p-3 bg-white rounded-lg border border-[--color-natural-border] text-center">
               <p className="text-[10px] font-bold text-[--color-natural-text-light] uppercase mb-1">Staff</p>
               <p className="text-xs font-mono text-[--color-natural-text-dark]">receptionist123</p>
             </div>
          </div>
        </motion.div>
      </div>

      {/* Right side: Branding/Visual */}
      <div className="hidden lg:block relative overflow-hidden bg-[--color-natural-primary]">
        <div className="absolute inset-0 bg-gradient-to-br from-[#4C7C70] to-[#2D4540] opacity-90" />
        <div className="relative z-10 h-full flex flex-col justify-between p-16 text-white">
          <div className="space-y-6">
             <span className="inline-block px-4 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-widest">
               v2.4.0 Stable
             </span>
             <h3 className="text-6xl font-black leading-tight tracking-tight">
               Built for the <br />
               <span className="text-[#F0E6D2]">Modern Clinic.</span>
             </h3>
             <p className="text-xl text-white/80 max-w-md font-medium leading-relaxed">
               CareTrack manages over 20,000 patient records daily with military-grade precision and HIPAA compliance standards.
             </p>
          </div>
          
          <div className="flex gap-12 pt-12 border-t border-white/10">
             <div>
               <p className="text-4xl font-bold text-white mb-1">99.9%</p>
               <p className="text-[#F0E6D2] text-xs font-bold uppercase tracking-widest">System Uptime</p>
             </div>
             <div>
               <p className="text-4xl font-bold text-white mb-1">12ms</p>
               <p className="text-[#F0E6D2] text-xs font-bold uppercase tracking-widest">Query Latency</p>
             </div>
             <div>
               <p className="text-4xl font-bold text-white mb-1">256-bit</p>
               <p className="text-[#F0E6D2] text-xs font-bold uppercase tracking-widest">Encryption</p>
             </div>
          </div>
        </div>
        
        {/* Abstract decorative elements */}
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute top-24 -left-24 w-64 h-64 bg-[#8B7E5E]/10 rounded-full blur-3xl" />
      </div>
    </div>
  );
};

export default LoginPage;
