import React from 'react';
import { NavLink } from 'react-router-dom';

const Navbar = () => {
  return (
    <header className="navbar">
      <div className="container navbar-content">
        <NavLink to="/dashboard" className="logo">
          <span>CivicAI</span>
        </NavLink>

        <nav>
          <ul className="nav-links">
            <li>
              <NavLink 
                to="/dashboard" 
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Dashboard
              </NavLink>
            </li>
            <li>
              <NavLink 
                to="/report" 
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Report Issue
              </NavLink>
            </li>
            <li>
              <NavLink 
                to="/complaints" 
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                My Complaints
              </NavLink>
            </li>
            <li>
              <NavLink 
                to="/authority" 
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Authority Portal
              </NavLink>
            </li>
            <li>
              <NavLink 
                to="/admin" 
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Admin Control
              </NavLink>
            </li>
            <li>
              <NavLink 
                to="/login" 
                className={({ isActive }) => `nav-link nav-cta ${isActive ? 'active' : ''}`}
              >
                Sign In
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
