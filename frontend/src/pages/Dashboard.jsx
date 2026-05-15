import React, { useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Edit3, Maximize2, PhoneCall, Search, Trash2, User, Video } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

const StatCard = ({ title, value, badge, note, tone = 'secondary' }) => (
  <div className="surface-card border border-white/50 p-6">
    <div className="mb-4 flex items-start justify-between">
      <span className="text-sm font-semibold text-on-surface-variant">{title}</span>
      <Maximize2 className="h-4 w-4 text-outline-variant" />
    </div>
    <div className="flex items-baseline gap-3">
      <span className="text-4xl font-semibold tracking-[-0.01em] text-text-dark">{value}</span>
      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
        tone === 'error'
          ? 'bg-error-container/40 text-error'
          : tone === 'tertiary'
            ? 'bg-tertiary-fixed/60 text-tertiary'
            : 'bg-secondary-container/20 text-secondary'
      }`}>
        {badge}
      </span>
    </div>
    <p className="mt-1 text-xs font-medium text-outline">{note}</p>
  </div>
);

const getTodayKey = () => new Date().toISOString().slice(0, 10);

const addDays = (dateKey, amount) => {
  const date = new Date(`${dateKey}T00:00:00`);
  date.setDate(date.getDate() + amount);
  return date.toISOString().slice(0, 10);
};

const formatDay = (dateKey) => {
  const date = new Date(`${dateKey}T00:00:00`);
  return {
    weekday: date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
    day: date.toLocaleDateString('en-US', { day: '2-digit' }),
    month: date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  };
};

const AppointmentBoard = ({
  title = 'Appointments',
  selectedDate,
  setSelectedDate,
  patients,
  doctors,
  schedules,
  appointments,
  onStatus,
  onUpdate,
  onCreate,
  onDelete,
  doctorId
}) => {
  const [editing, setEditing] = useState(null);
  const [draggingId, setDraggingId] = useState('');
  const [dropTarget, setDropTarget] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const week = [-4, -3, -2, -1, 0].map((offset) => addDays(selectedDate, offset));
  const monthLabel = formatDay(selectedDate).month;
  const visibleSchedules = schedules.filter((schedule) => schedule.date === selectedDate && (!doctorId || schedule.doctorId === doctorId));
  const visibleAppointments = appointments.filter((appointment) => appointment.date === selectedDate && (!doctorId || appointment.doctorId === doctorId));

  const handleDrop = (slot, schedule) => {
    if (!draggingId) return;
    const targetTaken = visibleAppointments.some((appointment) => (
      appointment.id !== draggingId
      && appointment.doctorId === schedule.doctorId
      && appointment.date === schedule.date
      && appointment.time === slot.time
    ));

    if (targetTaken) return;
    onUpdate(draggingId, { doctorId: schedule.doctorId, date: schedule.date, time: slot.time });
    setDraggingId('');
    setDropTarget(null);
  };

  const handleDragEnterSlot = (slot, schedule) => {
    setDropTarget({ scheduleId: schedule.id, time: slot.time });
  };

  const handleDragLeaveSlot = () => {
    setDropTarget(null);
  };

  return (
    <section className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-cyan-400 to-indigo-500 p-6 text-white shadow-xl">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">{title}</h2>
        <button onClick={() => setShowAdd(true)} className="rounded-full bg-white/20 px-4 py-2 text-xs font-semibold hover:bg-white/30">Add Event</button>
      </div>

      <div className="mb-6 flex items-center justify-center gap-6">
        <button onClick={() => setSelectedDate(addDays(selectedDate, -1))} className="rounded-full bg-white/20 p-2 hover:bg-white/30" title="Previous day">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <span className="text-xl font-semibold">{monthLabel}</span>
        <button onClick={() => setSelectedDate(addDays(selectedDate, 1))} className="rounded-full bg-white/20 p-2 hover:bg-white/30" title="Next day">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="mb-8 grid grid-cols-5 gap-2 text-center">
        {week.map((dateKey) => {
          const day = formatDay(dateKey);
          const active = dateKey === selectedDate;

          return (
            <button
              key={dateKey}
              onClick={() => setSelectedDate(dateKey)}
              className={`rounded-2xl px-2 py-3 text-sm font-bold ${active ? 'bg-white text-primary shadow-lg' : 'text-white/80 hover:bg-white/15'}`}
            >
              <span className="block text-[10px] tracking-widest">{day.weekday}</span>
              <span>{day.day}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-5">
        {visibleSchedules.length === 0 ? (
          <p className="rounded-2xl bg-white/15 p-8 text-center text-sm font-semibold">No schedule for this day.</p>
        ) : visibleSchedules.map((schedule) => {
          const doctor = doctors.find((item) => item.id === schedule.doctorId);

          return (
            <div key={schedule.id}>
              {!doctorId && <p className="mb-3 text-sm font-semibold text-white/90">{doctor?.fullName || schedule.doctorId}</p>}
              <div className="relative space-y-3 pl-12">
                <div className="absolute bottom-3 left-5 top-3 w-px bg-white/25" />
                {(schedule.slots || []).map((slot) => {
                  const appointment = visibleAppointments.find((item) => item.doctorId === schedule.doctorId && item.time === slot.time);
                  const patient = patients.find((item) => item.id === appointment?.patientId || item.id === slot.patientId);

                  return (
                    <div key={slot.id || slot.time} className="relative flex items-center gap-4">
                      <span className="absolute -left-12 w-10 text-xs font-bold text-white/75">{slot.time}</span>
                      <div
                        onDragOver={(event) => event.preventDefault()}
                        onDragEnter={() => handleDragEnterSlot(slot, schedule)}
                        onDragLeave={handleDragLeaveSlot}
                        onDrop={() => handleDrop(slot, schedule)}
                        className={`min-h-16 flex-1 rounded-2xl border border-white/20 bg-white/15 p-4 backdrop-blur transition-all duration-150 ${appointment ? 'hover:bg-white/25' : 'border-dashed text-white/70'} ${dropTarget && dropTarget.scheduleId === schedule.id && dropTarget.time === slot.time ? 'ring-2 ring-white/40 bg-white/25' : ''}`}
                      >
                        {appointment ? (
                          <div draggable onDragStart={(e) => { setDraggingId(appointment.id); e.dataTransfer?.setData('text/plain', appointment.id); }} onDragEnd={() => { setDraggingId(''); setDropTarget(null); }} className="flex cursor-grab touch-pan-y flex-col gap-3 sm:flex-row sm:items-center sm:justify-between transition-transform duration-150" style={{ transform: draggingId === appointment.id ? 'scale(1.02)' : 'none' }}>
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-xs font-bold">
                                {patient?.avatar || patient?.fullName?.slice(0, 2) || 'PT'}
                              </div>
                              <div>
                                <p className="font-semibold">{patient?.fullName || appointment.patientId}</p>
                                <p className="text-[10px] font-bold uppercase text-white/65">{appointment.status || 'Booked'}</p>
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              {onStatus && <button onClick={() => onStatus(appointment.id, 'Arrived')} className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold hover:bg-white/25">Arrived</button>}
                              {onStatus && <button onClick={() => onStatus(appointment.id, 'Completed')} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-primary">Done</button>}
                              <button onClick={() => setEditing(appointment)} className="rounded-full bg-white/15 p-2 hover:bg-white/25" title="Edit appointment"><Edit3 className="h-4 w-4" /></button>
                              <button onClick={() => onDelete(appointment.id)} className="rounded-full bg-white/15 p-2 hover:bg-white/25" title="Delete appointment"><Trash2 className="h-4 w-4" /></button>
                            </div>
                          </div>
                        ) : (
                          <span className="text-sm font-semibold">Drop appointment here or available</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <AppointmentEditModal
          appointment={editing}
          doctors={doctors}
          schedules={schedules}
          onClose={() => setEditing(null)}
          onSave={(payload) => {
            onUpdate(editing.id, payload);
            setEditing(null);
          }}
        />
      )}
      {showAdd && (
        <AddAppointmentModal
          doctors={doctors}
          patients={patients}
          schedules={schedules}
          onClose={() => setShowAdd(false)}
          onCreate={async (payload) => {
            if (typeof onCreate === 'function') await onCreate(payload);
            setShowAdd(false);
          }}
        />
      )}
    </section>
  );
};

const AppointmentEditModal = ({ appointment, doctors, schedules, onClose, onSave }) => {
  const [form, setForm] = useState({
    doctorId: appointment.doctorId,
    date: appointment.date,
    time: appointment.time
  });
  const slots = schedules
    .filter((schedule) => schedule.doctorId === form.doctorId && schedule.date === form.date)
    .flatMap((schedule) => (schedule.slots || []).map((slot) => slot.time));

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 text-text-dark shadow-2xl">
        <h3 className="text-lg font-semibold">Edit Appointment</h3>
        <div className="mt-4 space-y-3">
          <select className="w-full rounded-xl border border-outline-variant px-3 py-2 text-sm" value={form.doctorId} onChange={(event) => setForm({ ...form, doctorId: event.target.value })}>
            {doctors.map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.fullName}</option>)}
          </select>
          <input className="w-full rounded-xl border border-outline-variant px-3 py-2 text-sm" type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
          <select className="w-full rounded-xl border border-outline-variant px-3 py-2 text-sm" value={form.time} onChange={(event) => setForm({ ...form, time: event.target.value })}>
            {Array.from(new Set([form.time, ...slots])).map((time) => <option key={time}>{time}</option>)}
          </select>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-full border border-outline-variant px-5 py-2 text-sm font-semibold">Cancel</button>
          <button onClick={() => onSave(form)} className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white">Save</button>
        </div>
      </div>
    </div>
  );
};

const AddAppointmentModal = ({ doctors = [], patients = [], schedules = [], onClose, onCreate }) => {
  const [form, setForm] = useState({ doctorId: doctors[0]?.id || '', patientId: patients[0]?.id || '', date: getTodayKey(), time: '', type: 'Consultation', notes: '' });

  const availableTimes = () => {
    const schedule = schedules.find(s => s.doctorId === form.doctorId && s.date === form.date);
    if (!schedule) return [];
    return (schedule.slots || []).filter(slot => !slot.patientId).map(slot => slot.time);
  };

  const times = availableTimes();

  const handleCreate = async () => {
    if (!form.doctorId || !form.patientId || !form.date || !form.time) {
      alert('Please complete required fields');
      return;
    }

    try {
      await onCreate({ doctorId: form.doctorId, patientId: form.patientId, date: form.date, time: form.time, type: form.type, notes: form.notes });
    } catch (e) {
      console.error(e);
      alert(e?.response?.data?.message || 'Failed to create appointment');
      return;
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-white p-5 text-text-dark shadow-2xl">
        <h3 className="text-lg font-semibold">Add Appointment</h3>
        <div className="mt-4 space-y-3">
          <select className="w-full rounded-xl border border-outline-variant px-3 py-2 text-sm" value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })}>
            {patients.map(p => <option key={p.id} value={p.id}>{p.fullName}</option>)}
          </select>

          <select className="w-full rounded-xl border border-outline-variant px-3 py-2 text-sm" value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: e.target.value, time: '' })}>
            {doctors.map(d => <option key={d.id} value={d.id}>{d.fullName} — {d.specialization}</option>)}
          </select>

          <input className="w-full rounded-xl border border-outline-variant px-3 py-2 text-sm" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value, time: '' })} />

          <select className="w-full rounded-xl border border-outline-variant px-3 py-2 text-sm" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })}>
            <option value="">Select time</option>
            {times.map(time => <option key={time} value={time}>{time}</option>)}
          </select>

          <select className="w-full rounded-xl border border-outline-variant px-3 py-2 text-sm" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            <option>Consultation</option>
            <option>Follow-up</option>
            <option>Telemedicine</option>
            <option>Procedure</option>
          </select>
          <textarea className="w-full rounded-xl border border-outline-variant px-3 py-2 text-sm" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notes (optional)" />
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-full border border-outline-variant px-5 py-2 text-sm font-semibold">Cancel</button>
          <button onClick={handleCreate} className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white">Create</button>
        </div>
      </div>
    </div>
  );
};

const ClinicianDashboard = ({ user, patients, doctors, schedules, appointments, loading, onStatus, onUpdateAppointment, onDeleteAppointment, onCreateAppointment }) => {
  const [selectedDate, setSelectedDate] = useState(schedules[0]?.date || getTodayKey());
  const doctor = doctors.find((item) => item.contactInfo === user?.email || item.fullName === user?.fullName || user?.fullName?.includes(item.fullName.replace('Dr. ', '')));
  const ownAppointments = appointments
    .filter((appointment) => appointment.doctorId === doctor?.id && appointment.date === selectedDate)
    .sort((a, b) => a.time.localeCompare(b.time));
  const ownPatients = patients.filter((patient) => patient.assignedDoctorId === doctor?.id);
  const ownSchedule = schedules.find((schedule) => schedule.doctorId === doctor?.id && schedule.date === selectedDate);
  const highRisk = ownPatients.filter((patient) => patient.status === 'Critical').length;

  if (loading) {
    return <div className="surface-card p-16 text-center font-semibold text-outline">Loading clinician dashboard...</div>;
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold text-primary">Clinician Dashboard</p>
          <h1 className="text-3xl font-semibold text-text-dark">{doctor?.fullName || user?.fullName}</h1>
          <p className="text-on-surface-variant">Today’s appointments, transferred patients, and your active care list.</p>
        </div>
        {doctor && <Link to={`/doctors/${doctor.id}`} className="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white">Open Profile</Link>}
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <StatCard title="Today" value={ownAppointments.length} badge="Visits" note="scheduled for today" />
        <StatCard title="My Patients" value={ownPatients.length} badge="Live" note="assigned to you" tone="tertiary" />
        <StatCard title="Critical" value={highRisk} badge="Review" note="needs attention" tone="error" />
        <StatCard title="Open Slots" value={(ownSchedule?.slots || []).filter((slot) => !slot.patientId).length} badge="Available" note="for new transfers" />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <AppointmentBoard
            title="My Appointments"
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            patients={patients}
            doctors={doctors}
            schedules={schedules}
            appointments={appointments}
            doctorId={doctor?.id}
            onStatus={onStatus}
            onUpdate={onUpdateAppointment}
            onDelete={onDeleteAppointment}
            onCreate={onCreateAppointment}
          />
        </div>

        <aside className="surface-card p-6 lg:col-span-4">
          <h2 className="mb-5 text-xl font-semibold text-text-dark">Schedule Slots</h2>
          <div className="space-y-3">
            {(ownSchedule?.slots || []).map((slot) => {
              const patient = patients.find((item) => item.id === slot.patientId);
              return (
                <div key={slot.id} className="flex items-center justify-between rounded-2xl bg-surface-container-low px-4 py-3">
                  <span className="font-semibold text-text-dark">{slot.time}</span>
                  <span className="text-sm text-on-surface-variant">{patient?.fullName || 'Available'}</span>
                </div>
              );
            })}
          </div>
        </aside>
      </section>
    </div>
  );
};

const ReceptionDashboard = ({ patients, doctors, schedules, appointments, loading, onStatus, onUpdateAppointment, onDeleteAppointment, onCreateAppointment }) => {
  const [selectedDate, setSelectedDate] = useState(schedules[0]?.date || getTodayKey());
  const todayAppointments = appointments
    .filter((appointment) => appointment.date === selectedDate)
    .sort((a, b) => a.time.localeCompare(b.time));
  const availableSlots = schedules.reduce((count, schedule) => count + (schedule.slots || []).filter((slot) => !slot.patientId).length, 0);

  if (loading) {
    return <div className="surface-card p-16 text-center font-semibold text-outline">Loading reception dashboard...</div>;
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold text-primary">Reception Dashboard</p>
          <h1 className="text-3xl font-semibold text-text-dark">Front Desk Work Queue</h1>
          <p className="text-on-surface-variant">Register patients, check arrivals, and confirm doctor availability.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/patients" className="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white">Register Patient</Link>
          <Link to="/doctors" className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-primary shadow-sm">Doctor Availability</Link>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <StatCard title="Today Visits" value={todayAppointments.length} badge="Queue" note="expected arrivals" />
        <StatCard title="Doctors" value={doctors.length} badge="Team" note="schedule owners" tone="tertiary" />
        <StatCard title="Open Slots" value={availableSlots} badge="Bookable" note="available times" />
        <StatCard title="Patients" value={patients.length} badge="Directory" note="registered records" />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <AppointmentBoard
            title="Arrival Check-in"
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            patients={patients}
            doctors={doctors}
            schedules={schedules}
            appointments={appointments}
            onStatus={onStatus}
            onUpdate={onUpdateAppointment}
            onDelete={onDeleteAppointment}
            onCreate={onCreateAppointment}
          />
        </div>

        <aside className="surface-card p-6 lg:col-span-4">
          <h2 className="mb-5 text-xl font-semibold text-text-dark">Doctor Availability</h2>
          <div className="space-y-3">
            {doctors.map((doctor) => {
              const open = schedules
                .filter((schedule) => schedule.doctorId === doctor.id)
                .reduce((count, schedule) => count + schedule.slots.filter((slot) => !slot.patientId).length, 0);

              return (
                <Link key={doctor.id} to={`/doctors/${doctor.id}`} className="flex items-center justify-between rounded-2xl bg-surface-container-low px-4 py-3 hover:bg-surface-container">
                  <span>
                    <span className="block font-semibold text-text-dark">{doctor.fullName}</span>
                    <span className="text-xs text-on-surface-variant">{doctor.department}</span>
                  </span>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-primary">{open} open</span>
                </Link>
              );
            })}
          </div>
        </aside>
      </section>
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  const { patients, doctors, diagnoses, schedules, appointments, loading, updateAppointmentStatus, updateAppointment, deleteAppointment, createAppointment } = useApp();

  if (user?.role === 'clinician') {
    return <ClinicianDashboard user={user} patients={patients} doctors={doctors} schedules={schedules} appointments={appointments} loading={loading} onStatus={updateAppointmentStatus} onUpdateAppointment={updateAppointment} onDeleteAppointment={deleteAppointment} onCreateAppointment={createAppointment} />;
  }

  if (user?.role === 'receptionist') {
    return <ReceptionDashboard patients={patients} doctors={doctors} schedules={schedules} appointments={appointments} loading={loading} onStatus={updateAppointmentStatus} onUpdateAppointment={updateAppointment} onDeleteAppointment={deleteAppointment} onCreateAppointment={createAppointment} />;
  }

  const recentPatients = patients.slice(0, 5);
  const highAlerts = diagnoses.filter((diagnosis) => diagnosis.severity === 'High').slice(0, 3);
  const nextAppointments = useMemo(() => recentPatients.slice(0, 4), [recentPatients]);

  return (
    <div className="space-y-10">
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="mb-1 text-sm font-semibold text-on-surface-variant">Hey, {user?.fullName || 'Doctor'}!</p>
          <h1 className="text-3xl font-semibold tracking-[-0.01em] text-text-dark md:text-[32px] md:leading-10">Let's get to work</h1>
        </div>
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-outline" />
          <input className="pill-input w-full pl-12 pr-14 shadow-sm" placeholder="Search patients..." />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 rounded border border-outline-variant px-1.5 py-0.5 font-mono text-xs text-outline">⌘ K</span>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <StatCard title="Total Patients" value={patients.length} badge="+23.5%" note="this month" />
            <StatCard title="Active Doctors" value={doctors.length} badge="Stable" note="across departments" tone="tertiary" />
            <StatCard title="New Diagnoses" value={diagnoses.length} badge="+16.2%" note="last 7 days" tone="error" />
          </div>

          <section className="surface-card overflow-hidden border border-white/50">
            <div className="flex items-center justify-between border-b border-surface-container p-6">
              <h2 className="text-xl font-semibold text-text-dark">Recent Patient Activity</h2>
              <Link to="/patients" className="rounded-full bg-tertiary-container px-6 py-2 text-sm font-semibold text-on-tertiary-container hover:opacity-90">
                Add Patient
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-xs font-semibold uppercase tracking-wider text-outline">
                    <th className="px-6 py-4">Patient Info</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Next Visit</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Insurance</th>
                    <th className="px-6 py-4" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container/40">
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-16 text-center font-semibold text-outline">Loading dashboard...</td>
                    </tr>
                  ) : recentPatients.map((patient, index) => {
                    const statuses = ['Neutral', 'Hard', 'Easy', 'Monitoring', 'Stable'];
                    const types = [
                      { icon: PhoneCall, label: 'Phone call' },
                      { icon: Video, label: 'Online' },
                      { icon: User, label: 'Offline' }
                    ];
                    const VisitIcon = types[index % types.length].icon;

                    return (
                      <tr key={patient.id} className="group hover:bg-surface-container-low">
                        <td className="px-6 py-4">
                          <Link to={`/patients/${patient.id}`} className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                              {patient.avatar}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-text-dark">{patient.fullName}</p>
                              <p className="text-xs font-medium text-outline">{patient.diagnosisCount + 1} visit</p>
                            </div>
                          </Link>
                        </td>
                        <td className="px-6 py-4">
                          <span className="flex items-center gap-1.5 text-xs font-medium text-on-surface-variant">
                            <span className={`h-1.5 w-1.5 rounded-full ${index === 1 ? 'bg-orange-400' : index === 2 ? 'bg-emerald-400' : 'bg-slate-400'}`} />
                            {statuses[index % statuses.length]}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs font-medium text-on-surface">Today</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-xs font-medium text-on-surface-variant">
                            <VisitIcon className="h-4 w-4" />
                            {types[index % types.length].label}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`flex items-center gap-1 text-xs font-medium ${index % 2 ? 'text-secondary' : 'text-error'}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${index % 2 ? 'bg-secondary' : 'bg-error'}`} />
                            {index % 2 ? 'Yes' : 'No'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link to={`/patients/${patient.id}`} className="inline-flex text-outline-variant group-hover:text-primary">
                            <ArrowRight className="h-5 w-5" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <section className="surface-card border border-white/50 p-6">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-text-dark">Visits</h2>
                <Maximize2 className="h-4 w-4 text-outline-variant" />
              </div>
              <div className="flex justify-center py-4">
                <div className="relative h-40 w-40">
                  <div className="absolute inset-0 rounded-full border-[16px] border-surface-container" />
                  <div className="absolute inset-0 rotate-12 rounded-full border-[16px] border-primary border-b-transparent border-r-transparent" />
                  <div className="absolute inset-0 -rotate-45 rounded-full border-[16px] border-indicator-emerald border-l-transparent border-t-transparent" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-semibold text-text-dark">{patients.length * 6}</span>
                    <span className="text-xs font-medium uppercase text-outline">Total</span>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex justify-center gap-4">
                {['Offline', 'Phone', 'Online'].map((label, index) => (
                  <div key={label} className="flex items-center gap-1.5 text-xs font-medium text-outline">
                    <span className={`h-2 w-2 rounded-full ${index === 0 ? 'bg-orange-400' : index === 1 ? 'bg-indicator-emerald' : 'bg-primary'}`} />
                    {label}
                  </div>
                ))}
              </div>
            </section>

            <section className="surface-card border border-white/50 p-6">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-text-dark">Workload</h2>
                <Maximize2 className="h-4 w-4 text-outline-variant" />
              </div>
              <div className="flex h-32 items-end justify-between px-2">
                {[40, 75, 55, 90, 65].map((height, index) => (
                  <div key={height} className={`w-8 rounded-t-2xl ${index === 3 ? 'bg-primary' : index === 2 ? 'bg-tertiary' : 'bg-tertiary-fixed-dim'}`} style={{ height: `${height}%` }} />
                ))}
              </div>
              <div className="mt-3 flex justify-between px-2 text-xs font-medium text-outline">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day) => <span key={day}>{day}</span>)}
              </div>
            </section>
          </div>
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-32 h-full rounded-[2rem] bg-gradient-to-br from-widget-gradient-start to-widget-gradient-end p-8 text-white shadow-xl">
            <div className="mb-8 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Your Appointments</h2>
              <button className="glass-card rounded-full px-4 py-1.5 text-xs font-semibold hover:bg-white/20">Add Event</button>
            </div>

            <div className="mb-10 flex flex-col items-center">
              <div className="mb-6 flex items-center gap-6">
                <button className="glass-card rounded-full p-2 text-sm">‹</button>
                <span className="text-xl font-semibold">May, 2026</span>
                <button className="glass-card rounded-full p-2 text-sm">›</button>
              </div>
              <div className="flex w-full justify-between text-center">
                {['Mon 11', 'Tue 12', 'Wed 13', 'Thu 14', 'Fri 15'].map((day, index) => {
                  const [label, date] = day.split(' ');
                  return (
                    <div key={day} className={`flex flex-col gap-2 ${index === 3 ? '-mt-2 rounded-xl bg-white px-3 py-2 text-primary shadow-lg' : ''}`}>
                      <span className={`text-[10px] font-bold uppercase tracking-widest ${index === 3 ? '' : 'text-white/60'}`}>{label}</span>
                      <span className="text-sm font-bold">{date}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="relative space-y-6">
              <div className="absolute bottom-0 left-10 top-0 w-px bg-white/20" />
              {nextAppointments.map((patient, index) => (
                <div key={patient.id} className="relative z-10 flex items-start gap-4">
                  <span className="mt-3 w-8 text-[10px] font-bold text-white/70">{9 + index}:30</span>
                  <div className="glass-card flex-1 rounded-2xl p-4 hover:bg-white/25">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-[10px] font-bold">
                        {patient.avatar}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold">{patient.fullName}</p>
                        <p className="text-[10px] font-semibold uppercase text-white/60">{index % 2 ? 'Phone call' : 'Online consultation'}</p>
                      </div>
                      <span className="text-[10px] font-bold">{9 + index}:30-{10 + index}:00</span>
                    </div>
                  </div>
                </div>
              ))}

              {highAlerts.length > 0 && (
                <div className="-mx-4 flex items-center gap-4">
                  <span className="pl-4 text-[10px] font-bold">Now</span>
                  <div className="relative h-px flex-1 bg-white">
                    <div className="absolute right-0 -top-1 h-2 w-2 rounded-full bg-white shadow-[0_0_8px_white]" />
                  </div>
                </div>
              )}
            </div>

            <button className="mt-12 flex w-full items-center justify-center gap-2 text-xs font-medium text-white/80 hover:text-white">
              View all schedule <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Dashboard;
