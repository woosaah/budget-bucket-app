import React from 'react';
import { FaCalendarAlt, FaUniversity, FaFileImport, FaFileExport, FaInfoCircle } from 'react-icons/fa';
import Header from '../components/Header';
import { mockAccounts, settingsData } from '../data/mockData';
import './Settings.css';

const Settings = () => {
  return (
    <div className="settings-page">
      <Header title="Settings" subtitle="Manage your preferences" />

      <div className="page-content">
        {/* Payday Settings */}
        <div className="settings-section">
          <div className="settings-header">
            <FaCalendarAlt className="settings-icon" />
            <h3>Payday Settings</h3>
          </div>
          <div className="settings-item">
            <div className="settings-label">Fortnight Start Day</div>
            <div className="settings-value">Day {settingsData.payday} (Monday)</div>
          </div>
          <div className="settings-item">
            <div className="settings-label">Fortnight Length</div>
            <div className="settings-value">{settingsData.fortnightLength} days</div>
          </div>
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
              across different categories (buckets) on a fortnightly basis.
            </p>
            <p className="text-muted">
              This is a frontend prototype using mock data. No data is saved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
