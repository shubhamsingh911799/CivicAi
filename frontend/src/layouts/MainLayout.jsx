import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const MainLayout = ({ children }) => {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main className="container" style={{ flex: 1, paddingTop: '2.5rem', paddingBottom: '2.5rem' }}>
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
