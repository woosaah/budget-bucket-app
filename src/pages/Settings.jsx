import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCalendarAlt, FaUniversity, FaFileImport, FaFileExport, FaInfoCircle, FaSignOutAlt, FaUser } from 'react-icons/fa';
import { Button } from 'react-bootstrap';
import Header from '../components/Header';
import { useAuth } from '../context/AuthContext';
import { mockAccounts, settingsData } from '../data/mockData';
import './Settings.css';

const Settings = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="settings-page">
      <Header title="Settings" subtitle="Manage your preferences" />

      <div className="page-content">
        {/* User Info */}
        <div className="settings-section">
          <div className="settings-header">
            <FaUser className="settings-icon" />
            <h3>Account</h3>
          </div>
          <div className="settings-item">
            <div className="settings-label">Display Name</div>
            <div className="settings-value">{user?.displayName || 'User'}</div>
          </div>
          <div className="settings-item">
            <div className="settings-label">Email</div>
            <div className="settings-value">{user?.email || 'N/A'}</div>
          </div>
          <div className="settings-item">
            <div className="settings-label">Authentication</div>
            <div className="settings-value">{user?.authProvider || 'local'}</div>
          </div>
          <Button
            variant="danger"
            className="w-100 mt-3"
            onClick={handleLogout}
          >
            <FaSignOutAlt /> Logout
          </Button>
        </div>

        {/* Payday Settings */}
        <div className="settings-section">
          <div className="settings-header">
            <FaCalendarAlt className="settings-icon" />
            <h3>Budget Cycle Settings</h3>
          </div>
          <div className="settings-item">
            <div className="settings-label">Budget Cycle</div>
            <div className="settings-value">Fortnightly</div>
          </div>
          <div className="settings-item">
            <div className="settings-label">Cycle Start Day</div>
            <div className="settings-value">Monday</div>
          </div>
          <div className="settings-item">
            <div className="settings-label">Currency</div>
            <div className="settings-value">NZD</div>
          </div>
          <p className="text-muted mt-2" style={{ fontSize: '0.875rem' }}>
            Note: Settings will be managed via API when backend is fully connected
          </p>
        </div>

        {/* Accounts */}
        <div className="settings-section">
          <div className="settings-header">
            <FaUniversity className="settings-icon" />
            <h3>Accounts</h3>
          </div>
          {mockAccounts.map((account) => (
            <div key={account.id} className="account-item">
              <div className="account-info">
                <div className="account-name">{account.name}</div>
                <div className="account-type">
                  {account.type === 'mortgage' ? 'Mortgage Account' : 'Offset Account'}
                </div>
              </div>
              <div className="account-details">
                <div className="account-rate">{account.rate}% rate</div>
                <div className="account-balance">${account.balance.toLocaleString()}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Data Management */}
        <div className="settings-section">
          <div className="settings-header">
            <FaFileImport className="settings-icon" />
            <h3>Data Management</h3>
          </div>
          <button className="settings-button">
            <FaFileImport />
            <span>Import CSV</span>
          </button>
          <button className="settings-button">
            <FaFileExport />
            <span>Export Data</span>
          </button>
          <p className="text-muted mt-2" style={{ fontSize: '0.875rem' }}>
            CSV import will be available when backend transactions API is complete
          </p>
        </div>

        {/* About */}
        <div className="settings-section">
          <div className="settings-header">
            <FaInfoCircle className="settings-icon" />
            <h3>About</h3>
          </div>
          <div className="settings-item">
            <div className="settings-label">Version</div>
            <div className="settings-value">1.0.0</div>
          </div>
          <div className="settings-item">
            <div className="settings-label">App Name</div>
            <div className="settings-value">Budget Bucket App</div>
          </div>
          <div className="about-text">
            <p>
              A simple, visual budget management app to help you track your spending
              across different categories (buckets) with flexible budget cycles.
            </p>
            <p className="text-muted">
              Now connected to live backend API with multi-tenant PostgreSQL database!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
