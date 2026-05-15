import React from 'react';
import Sidebar from '../components/Sidebar';

const MainLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="mx-auto max-w-screen-2xl px-5 py-8 sm:px-8 sm:py-10">
        {children}
      </main>
    </div>
  );
};

export default MainLayout;
