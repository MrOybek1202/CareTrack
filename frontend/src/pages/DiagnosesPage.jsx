import React, { useEffect, useMemo, useState } from 'react';
import { Activity, AlertTriangle, ChevronRight, Pencil, Plus, ShieldCheck, Trash2, TrendingUp } from 'lucide-react';
import api from '../services/api';

const emptyDiagnosis = {
  icdCode: '',
  description: '',
  severity: 'Medium',
  patientId: ''
};

const severityOptions = ['High', 'Medium', 'Low'];
const severityClasses = {
  High: 'border-error bg-error-container/20 text-error',
  Medium: 'border-amber-400 bg-amber-50 text-amber-700',
  Low: 'border-indicator-emerald bg-emerald-50 text-secondary'
};

const DiagnosesPage = () => {
  const [diagnoses, setDiagnoses] = useState([]);
  const [patients, setPatients] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingDiagnosis, setEditingDiagnosis] = useState(null);
  const [form, setForm] = useState(emptyDiagnosis);

  const loadDiagnoses = async () => {
    setLoading(true);
    try {
      const response = await api.get('/diagnoses');
      setDiagnoses(response.data);
    } catch (error) {
      console.error('Diagnoses load failed', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPatients = async () => {
    const response = await api.get('/patients');
    setPatients(response.data);
  };

  useEffect(() => {
    loadDiagnoses();
    loadPatients();
  }, []);

  const filteredDiagnoses = filter === 'All'
    ? diagnoses
    : diagnoses.filter((diagnosis) => diagnosis.severity === filter);

  const stats = useMemo(() => ({
    high: diagnoses.filter((diagnosis) => diagnosis.severity === 'High').length,
    medium: diagnoses.filter((diagnosis) => diagnosis.severity === 'Medium').length,
    low: diagnoses.filter((diagnosis) => diagnosis.severity === 'Low').length
  }), [diagnoses]);

  const openCreateForm = () => {
    setEditingDiagnosis(null);
    setForm({ ...emptyDiagnosis, patientId: patients[0]?.id || '' });
    setFormOpen(true);
  };

  const openEditForm = (diagnosis) => {
    setEditingDiagnosis(diagnosis);
    setForm({
      icdCode: diagnosis.icdCode,
      description: diagnosis.description,
      severity: diagnosis.severity,
      patientId: diagnosis.patientId
    });
    setFormOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (editingDiagnosis) {
      await api.put(`/diagnoses/${editingDiagnosis.id}`, form);
    } else {
      await api.post('/diagnoses', form);
    }

    setFormOpen(false);
    loadDiagnoses();
  };

  const handleDelete = async (diagnosis) => {
    if (!window.confirm(`Delete diagnosis ${diagnosis.icdCode}?`)) return;
    await api.delete(`/diagnoses/${diagnosis.id}`);
    loadDiagnoses();
  };

  return (
    <div className="space-y-10">
      <section className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div>
          <h1 className="text-4xl font-bold tracking-[-0.02em] text-text-dark">Medical Records</h1>
          <p className="mt-2 text-base text-on-surface-variant">Manage ICD diagnoses, severity levels and linked patient records.</p>
        </div>
        <button onClick={openCreateForm} className="flex items-center justify-center gap-2 rounded-full bg-tertiary px-8 py-3 text-sm font-semibold text-on-tertiary hover:shadow-lg active:scale-95">
          <Plus className="h-5 w-5" />
          New Diagnosis
        </button>
      </section>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="surface-card border border-white/50 p-6">
          <div className="mb-4 flex items-center justify-between">
            <AlertTriangle className="rounded-xl bg-error-container/40 p-2 text-error" />
            <span className="rounded bg-error-container/30 px-2 py-1 text-xs font-medium text-error">Review</span>
          </div>
          <p className="text-sm font-semibold uppercase tracking-wider text-on-surface-variant">High Severity</p>
          <h3 className="mt-1 text-3xl font-semibold text-text-dark">{stats.high}</h3>
        </div>
        <div className="surface-card border border-white/50 p-6">
          <div className="mb-4 flex items-center justify-between">
            <Activity className="rounded-xl bg-amber-100 p-2 text-amber-600" />
            <span className="rounded bg-amber-100 px-2 py-1 text-xs font-medium text-amber-700">Monitor</span>
          </div>
          <p className="text-sm font-semibold uppercase tracking-wider text-on-surface-variant">Medium</p>
          <h3 className="mt-1 text-3xl font-semibold text-text-dark">{stats.medium}</h3>
        </div>
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-widget-gradient-start to-widget-gradient-end p-6 text-white shadow-sm">
          <div className="relative z-10">
            <p className="text-sm font-semibold uppercase tracking-wider text-white/80">Low Severity</p>
            <h3 className="mt-1 text-3xl font-semibold">{stats.low}</h3>
            <p className="mt-4 flex cursor-pointer items-center gap-2 text-base underline">
              Stable records <ChevronRight className="h-5 w-5" />
            </p>
          </div>
          <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
        </div>
      </section>

      <section className="surface-card p-6">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-text-dark">Diagnosis Registry</h2>
            <p className="text-sm text-on-surface-variant">Filter by severity and manage clinical records.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['All', 'High', 'Medium', 'Low'].map((chip) => (
              <button
                key={chip}
                onClick={() => setFilter(chip)}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold ${
                  filter === chip ? 'bg-tertiary text-white shadow-sm' : 'bg-surface-container-low text-on-surface-variant hover:text-primary'
                }`}
              >
                {chip === 'High' ? 'High Severity' : chip}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="p-16 text-center font-semibold text-outline">Loading diagnoses...</p>
        ) : filteredDiagnoses.length === 0 ? (
          <p className="p-16 text-center font-semibold text-outline">No diagnoses found.</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredDiagnoses.map((diagnosis) => (
              <article key={diagnosis.id} className={`rounded-[2rem] border-l-8 bg-white p-6 shadow-sm ${severityClasses[diagnosis.severity]}`}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <code className="rounded-full bg-text-dark px-3 py-1 font-mono text-xs font-bold text-white">{diagnosis.icdCode}</code>
                    <h3 className="mt-4 text-xl font-semibold text-text-dark">{diagnosis.description}</h3>
                    <p className="mt-2 text-sm font-medium text-on-surface-variant">{diagnosis.patient?.fullName || 'Unknown patient'}</p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white">
                    {diagnosis.severity === 'High' ? <AlertTriangle className="h-5 w-5" /> : <ShieldCheck className="h-5 w-5" />}
                  </div>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-surface-container pt-4">
                  <p className="text-xs font-medium text-outline">{new Date(diagnosis.createdAt).toLocaleDateString()}</p>
                  <div className="flex gap-2">
                    <button onClick={() => openEditForm(diagnosis)} className="rounded-full bg-surface-container-low p-3 text-outline hover:text-primary">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(diagnosis)} className="rounded-full bg-error-container/60 p-3 text-error">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-widget-gradient-start to-widget-gradient-end p-8 text-white lg:col-span-2">
          <h2 className="text-3xl font-semibold tracking-[-0.01em]">Clinical Decision Support</h2>
          <p className="mt-2 max-w-md text-base text-white/90">Use severity patterns and ICD trends to prioritize follow-up care and emergency workflows.</p>
          <button className="mt-6 rounded-full border border-white/30 bg-white/20 px-6 py-2 text-sm font-semibold backdrop-blur-md hover:bg-white hover:text-primary">
            Explore Insights
          </button>
          <div className="absolute -bottom-10 -right-10 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        </div>
        <div className="surface-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-on-surface-variant">Care Trends</h3>
            <TrendingUp className="h-5 w-5 text-primary" />
          </div>
          <p className="text-4xl font-semibold text-text-dark">+16.2%</p>
          <p className="mt-2 text-sm text-on-surface-variant">new records in the current review period</p>
          <div className="mt-8 h-2 w-full overflow-hidden rounded-full bg-surface-container">
            <div className="h-full w-[68%] rounded-full bg-primary" />
          </div>
        </div>
      </section>

      {formOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/30 p-4 backdrop-blur-sm">
          <form onSubmit={handleSubmit} className="w-full max-w-xl rounded-[2rem] bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-text-dark">{editingDiagnosis ? 'Edit Diagnosis' : 'New Diagnosis'}</h2>
            <div className="mt-6 grid gap-4">
              <input className="pill-input rounded-2xl" placeholder="ICD code" value={form.icdCode} onChange={(e) => setForm({ ...form, icdCode: e.target.value })} required />
              <textarea className="pill-input min-h-28 rounded-[2rem]" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
              <select className="pill-input rounded-2xl" value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
                {severityOptions.map((severity) => <option key={severity}>{severity}</option>)}
              </select>
              <select className="pill-input rounded-2xl" value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })} required>
                <option value="">Select patient</option>
                {patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.fullName}</option>)}
              </select>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setFormOpen(false)} className="rounded-full bg-surface-container px-5 py-3 text-sm font-semibold text-on-surface-variant">Cancel</button>
              <button className="rounded-full bg-tertiary px-5 py-3 text-sm font-semibold text-white">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default DiagnosesPage;
