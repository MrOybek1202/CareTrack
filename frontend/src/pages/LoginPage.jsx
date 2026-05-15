import React, { useState } from 'react';
import { Activity, ArrowRight, HeartPulse, Lock, Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const demoAccounts = [
  { label: 'Login as Admin', email: 'admin@caretrack.com', password: 'admin123' },
  { label: 'Login as Clinician', email: 'clinician@caretrack.com', password: 'clinician123' },
  { label: 'Login as Receptionist', email: 'reception@caretrack.com', password: 'reception123' }
];

const homeByRole = {
  admin: '/',
  clinician: '/',
  receptionist: '/'
};

const LoginPage = () => {
  const [email, setEmail] = useState('admin@caretrack.com');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const submitLogin = async (loginEmail, loginPassword) => {
    setLoading(true);
    setError('');

    try {
      const user = await login(loginEmail, loginPassword);
      navigate(homeByRole[user.role] || '/patients');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submitLogin(email, password);
  };

  const handleDemoLogin = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    submitLogin(account.email, account.password);
  };

  return (
    <div className="min-h-screen bg-background p-4 lg:p-8">
      <div className="grid min-h-[calc(100vh-2rem)] overflow-hidden rounded-[2rem] bg-surface-container-lowest shadow-sm lg:grid-cols-2">
        <section className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md">
            <div className="mb-10 flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary text-white">
                <HeartPulse className="h-7 w-7" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-text-dark">CareTrack Clinic</h1>
                <p className="text-sm font-semibold text-outline">Medical Records Management System</p>
              </div>
            </div>

            <div className="mb-8">
              <p className="mb-2 text-sm font-bold text-primary">MediCore Solutions</p>
              <h2 className="text-4xl font-bold tracking-[-0.02em] text-text-dark">Welcome back</h2>
              <p className="mt-3 text-on-surface-variant">Sign in to manage clinic records, doctors, patients and diagnoses.</p>
            </div>

            {error && (
              <div className="mb-5 rounded-2xl bg-error-container px-4 py-3 text-sm font-bold text-error">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-outline">Email</span>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-outline-variant" />
                  <input
                    type="email"
                    name="caretrack-email"
                    autoComplete="off"
                    spellCheck="false"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="pill-input w-full pl-12"
                    required
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-outline">Password</span>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-outline-variant" />
                  <input
                    type="text"
                    name="caretrack-demo-access-code"
                    autoComplete="off"
                    spellCheck="false"
                    style={{ WebkitTextSecurity: 'disc' }}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="pill-input w-full pl-12"
                    required
                  />
                </div>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-4 font-bold text-white hover:bg-tertiary disabled:opacity-60"
              >
                {loading ? 'Signing in...' : 'Sign In'}
                <ArrowRight className="h-5 w-5" />
              </button>
            </form>

            <div className="mt-8 grid gap-2 sm:grid-cols-3">
              {demoAccounts.map((account) => (
                <button
                  key={account.email}
                  onClick={() => handleDemoLogin(account)}
                  disabled={loading}
                  className="rounded-full border border-surface-container px-4 py-3 text-xs font-bold text-on-surface-variant hover:bg-primary-fixed hover:text-primary"
                >
                  {account.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="hidden bg-gradient-to-br from-widget-gradient-start to-widget-gradient-end p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-bold backdrop-blur">
              <Activity className="h-4 w-4" />
              Academic full stack demo
            </div>
            <h3 className="max-w-lg text-6xl font-black leading-tight tracking-tight">
              Clean records for a modern clinic.
            </h3>
            <p className="mt-6 max-w-md text-lg font-medium text-white/80">
              A focused MRMS demo with JWT auth, role-based access, CRUD modules and medical record relationships.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-[2rem] bg-white/15 p-5 backdrop-blur">
              <p className="text-3xl font-black">20+</p>
              <p className="text-sm font-semibold text-white/75">Patients</p>
            </div>
            <div className="rounded-[2rem] bg-white/15 p-5 backdrop-blur">
              <p className="text-3xl font-black">8+</p>
              <p className="text-sm font-semibold text-white/75">Doctors</p>
            </div>
            <div className="rounded-[2rem] bg-white/15 p-5 backdrop-blur">
              <p className="text-3xl font-black">30+</p>
              <p className="text-sm font-semibold text-white/75">Diagnoses</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default LoginPage;
