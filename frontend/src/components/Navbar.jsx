import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  Stethoscope, 
  Activity,
  LogOut,
  Hospital,
  Bell,
  Mail,
  Search
} from 'lucide-react';
import { cn } from '../utils/cn';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Patients', path: '/patients', icon: Users },
    { name: 'Doctors', path: '/doctors', icon: Stethoscope },
    { name: 'Diagnoses', path: '/diagnoses', icon: Activity },
  ];

  return (
    <nav className="bg-white border-b border-[--color-natural-border] sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-[--color-natural-primary] rounded-xl flex items-center justify-center shadow-lg shadow-[#4C7C70]/20 group-hover:scale-105 transition-transform">
              <Hospital className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-[--color-natural-text-dark]">CareTrack</span>
          </Link>

          <div className="flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => cn(
                  "px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-200",
                  isActive 
                    ? "bg-indigo-500 text-white shadow-md shadow-indigo-100" 
                    : "text-[--color-natural-text-muted] hover:bg-[--color-natural-bg] hover:text-[--color-natural-text-dark]"
                )}
              >
                {item.name}
              </NavLink>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-4 text-[--color-natural-text-light]">
             <button className="p-2 hover:bg-[--color-natural-bg] rounded-full transition-colors relative">
               <Mail className="w-5 h-5" />
             </button>
             <button className="p-2 hover:bg-[--color-natural-bg] rounded-full transition-colors relative">
               <Bell className="w-5 h-5" />
               <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
             </button>
          </div>

          <div className="h-8 w-[1px] bg-[--color-natural-border]"></div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-[--color-natural-text-dark]">{user?.fullName}</p>
              <p className="text-[10px] font-bold text-[--color-natural-text-muted] uppercase tracking-widest">{user?.role}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#E8E3D9] flex items-center justify-center border-2 border-white shadow-sm font-bold text-[--color-natural-primary]">
              {user?.fullName?.charAt(0)}
            </div>
            <button 
              onClick={logout}
              className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

import { Link } from 'react-router-dom';
export default Navbar;
