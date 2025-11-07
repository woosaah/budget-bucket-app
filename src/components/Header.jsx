import React from 'react';
import { FaBars } from 'react-icons/fa';
import './Header.css';

const Header = ({ title, subtitle }) => {
  return (
    <header className="app-header">
      <div className="header-content">
        <div className="header-title">
          <h1>{title}</h1>
          {subtitle && <p className="header-subtitle">{subtitle}</p>}
        </div>
      </div>
    </header>
  );
};

export default Header;
