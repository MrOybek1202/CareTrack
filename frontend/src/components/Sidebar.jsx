import React from 'react';
import { Activity, Bell, HeartPulse, LogOut, Mail, Stethoscope, UserRound, UsersRound } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { label: 'Dashboard', path: '/', icon: HeartPulse, roles: ['admin', 'clinician', 'receptionist'] },
  { label: 'Patients', path: '/patients', icon: UsersRound, roles: ['admin', 'clinician', 'receptionist'] },
  { label: 'Doctors', path: '/doctors', icon: Stethoscope, roles: ['admin', 'clinician', 'receptionist'] },
  { label: 'Diagnoses', path: '/diagnoses', icon: Activity, roles: ['admin', 'clinician'] }
];

const Sidebar = () => {
  const { user, logout } = useAuth();
  const availableItems = navItems.filter((item) => item.roles.includes(user?.role));

  return (
    <header className="sticky top-0 z-50 mx-auto mt-4 max-w-screen-2xl px-4 sm:px-8">
      <div className="glass-nav flex min-h-16 items-center justify-between rounded-full px-4 py-3 shadow-sm sm:px-6">
        <div className="flex min-w-0 items-center gap-5 xl:gap-8">
          <NavLink to="/" className="flex shrink-0 items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
              <HeartPulse className="h-5 w-5" />
            </div>
            <span className="hidden text-xl font-bold text-primary sm:block">CareTrack</span>
          </NavLink>

          <nav className="hidden items-center gap-1 md:flex">
            {availableItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold xl:px-6 ${
                      isActive
                        ? 'bg-tertiary text-on-tertiary shadow-sm'
                        : 'text-on-surface-variant hover:text-primary'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <button className="flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-primary">
            <Mail className="h-5 w-5" />
          </button>
          <button className="relative flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-primary">
            <Bell className="h-5 w-5" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-error" />
          </button>
          <div className="hidden text-right lg:block">
            <p className="text-sm font-bold text-text-dark">{user?.fullName}</p>
            <p className="text-xs font-semibold capitalize text-outline">{user?.role}</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-surface-container-high bg-primary-fixed text-primary">
            <UserRound className="h-5 w-5" />
          </div>
          <button
            onClick={logout}
            className="flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant hover:bg-error-container hover:text-error"
            title="Logout"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>

      <nav className="glass-nav mt-3 flex gap-2 overflow-x-auto rounded-full px-3 py-2 md:hidden">
        {availableItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold ${
                isActive ? 'bg-tertiary text-white' : 'text-on-surface-variant'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
};

export default Sidebar;
