import React from 'react';
import { NavLink } from 'react-router-dom';
import { FaHome, FaListAlt, FaFolder, FaChartBar, FaCog } from 'react-icons/fa';
import './NavBar.css';

const NavBar = () => {
  const navItems = [
    { path: '/', icon: FaHome, label: 'Dashboard' },
    { path: '/transactions', icon: FaListAlt, label: 'Transactions' },
    { path: '/buckets', icon: FaFolder, label: 'Buckets' },
    { path: '/analytics', icon: FaChartBar, label: 'Analytics' },
    { path: '/settings', icon: FaCog, label: 'Settings' },
  ];

  return (
    <nav className="bottom-nav">
      {navItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          end={item.path === '/'}
        >
          <item.icon className="nav-icon" />
          <span className="nav-label">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
};

export default NavBar;
