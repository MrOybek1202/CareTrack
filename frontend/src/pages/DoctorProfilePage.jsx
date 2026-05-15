import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Activity, CalendarDays, Mail, Phone, UsersRound } from 'lucide-react';
import { useApp } from '../context/AppContext';
import Avatar from '../components/Avatar';

const DoctorProfilePage = () => {
  const { id } = useParams();
  const { doctors, patients, schedules, appointments, loading } = useApp();

  const doctor = doctors.find((item) => item.id === id);

  if (loading) {
    return <div className="surface-card p-16 text-center font-semibold text-outline">Loading doctor profile...</div>;
  }

  if (!doctor) {
    return <div className="surface-card p-16 text-center font-semibold text-outline">Doctor not found.</div>;
  }

  const assignedPatients = patients.filter((patient) => patient.assignedDoctorId === doctor.id);
  const doctorSchedules = schedules.filter((schedule) => schedule.doctorId === doctor.id);
  const doctorAppointments = appointments.filter((appointment) => appointment.doctorId === doctor.id);
  const bookedSlots = doctorSchedules.reduce((count, schedule) => count + (schedule.slots || []).filter((slot) => slot.patientId).length, 0);
  const totalSlots = doctorSchedules.reduce((count, schedule) => count + (schedule.slots || []).length, 0);
  const openSlots = Math.max(0, totalSlots - bookedSlots);

  return (
    <div className="space-y-6">
      <header className="surface-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar src={doctor.avatar} name={doctor.fullName} size={72} />
          <div>
            <p className="text-sm font-semibold text-primary">{doctor.department}</p>
            <h1 className="text-2xl font-semibold text-text-dark">{doctor.fullName}</h1>
            <p className="text-sm text-on-surface-variant">{doctor.specialization} | {doctor.experience} | {doctor.status}</p>
          </div>
        </div>
        <Link to="/" className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white">Today Dashboard</Link>
      </header>

      <section className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <StatCard title="Assigned Patients" value={assignedPatients.length} icon={UsersRound} />
        <StatCard title="Booked Slots" value={bookedSlots} icon={CalendarDays} />
        <StatCard title="Open Slots" value={openSlots} icon={Activity} />
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="surface-card p-5 lg:col-span-8">
          <h2 className="mb-4 text-xl font-semibold text-text-dark">Assigned Patients</h2>
          {assignedPatients.length === 0 ? (
            <p className="rounded-2xl bg-surface-container-low p-8 text-center font-semibold text-outline">No assigned patients.</p>
          ) : (
            <ul className="space-y-3">
              {assignedPatients.map((patient) => (
                <li key={patient.id} className="flex items-center justify-between rounded-2xl border border-surface-container bg-surface-container-low px-4 py-3">
                  <div>
                    <Link to={`/patients/${patient.id}`} className="font-semibold text-text-dark hover:text-primary">{patient.fullName}</Link>
                    <div className="text-xs text-on-surface-variant">{patient.phone}</div>
                  </div>
                  <div className="text-xs font-semibold text-on-surface-variant">{patient.id.toUpperCase()}</div>
                </li>
              ))}
            </ul>
          )}

          <h2 className="mb-4 mt-6 text-xl font-semibold text-text-dark">Appointments</h2>
          {doctorAppointments.length === 0 ? (
            <p className="rounded-2xl bg-surface-container-low p-8 text-center font-semibold text-outline">No appointments scheduled.</p>
          ) : (
            <ul className="space-y-3">
              {doctorAppointments.map((appointment) => {
                const patient = patients.find((item) => item.id === appointment.patientId);

                return (
                  <li key={appointment.id} className="flex items-center justify-between rounded-2xl border border-surface-container px-4 py-3">
                    <div>
                      <div className="font-semibold text-text-dark">{patient?.fullName || appointment.patientId}</div>
                      <div className="text-xs text-on-surface-variant">{appointment.date} {appointment.time}</div>
                    </div>
                    <div className="rounded-full bg-surface-container px-3 py-1 text-xs font-semibold text-on-surface-variant">{appointment.status || 'Booked'}</div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <aside className="space-y-6 lg:col-span-4">
          <section className="surface-card p-5">
            <h3 className="text-lg font-semibold text-text-dark">Contact</h3>
            <div className="mt-3 space-y-2 text-sm text-on-surface-variant">
              <div className="flex items-center gap-2"><Mail className="h-4 w-4" /> {doctor.contactInfo}</div>
              <div className="flex items-center gap-2"><Phone className="h-4 w-4" /> {doctor.phone || '-'}</div>
            </div>
          </section>

          <section className="surface-card p-5">
            <h3 className="text-lg font-semibold text-text-dark">Weekly Schedule</h3>
            <div className="mt-3 text-sm text-on-surface-variant">
              {doctorSchedules.length === 0 ? <p>No schedule set.</p> : doctorSchedules.map((schedule) => (
                <div key={schedule.date} className="mb-3">
                  <div className="font-semibold text-text-dark">{schedule.date}</div>
                  <div className="mt-2 space-y-2">
                    {(schedule.slots || []).map((slot) => {
                      const patient = patients.find((item) => item.id === slot.patientId);

                      return (
                        <div key={slot.id || slot.time} className="flex items-center justify-between rounded-xl bg-surface-container-low px-3 py-2">
                          <span className="font-semibold text-text-dark">{slot.time}</span>
                          <span>{patient ? patient.fullName : 'Available'}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon }) => (
  <div className="rounded-2xl border border-surface-container bg-white p-4 shadow-sm">
    <div className="flex items-center justify-between">
      <p className="text-sm font-semibold text-on-surface-variant">{title}</p>
      <Icon className="h-5 w-5 text-primary" />
    </div>
    <p className="mt-2 text-3xl font-semibold text-text-dark">{value}</p>
  </div>
);

export default DoctorProfilePage;
