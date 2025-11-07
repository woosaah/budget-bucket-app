import React, { useState } from 'react';
import Header from '../components/Header';
import BucketCard from '../components/BucketCard';
import QuickAddButton from '../components/QuickAddButton';
import AddTransactionModal from '../components/AddTransactionModal';
import { mockBuckets, currentFortnight } from '../data/mockData';
import './Dashboard.css';

const Dashboard = () => {
  const [showModal, setShowModal] = useState(false);

  const totalBudget = mockBuckets.reduce((sum, bucket) => sum + bucket.budget, 0);
  const totalSpent = mockBuckets.reduce((sum, bucket) => sum + bucket.spent, 0);
  const totalRemaining = totalBudget - totalSpent;

  return (
    <div className="dashboard-page">
      <Header title="Budget Bucket" subtitle={currentFortnight.display} />

      <div className="page-content">
        <div className="summary-card">
          <div className="summary-item">
            <span className="summary-label">Total Budget</span>
            <span className="summary-value">${totalBudget.toFixed(2)}</span>
          </div>
          <div className="summary-divider" />
          <div className="summary-item">
            <span className="summary-label">Spent</span>
            <span className="summary-value spent">${totalSpent.toFixed(2)}</span>
          </div>
          <div className="summary-divider" />
          <div className="summary-item">
            <span className="summary-label">Remaining</span>
            <span className={`summary-value ${totalRemaining < 0 ? 'negative' : 'positive'}`}>
              ${totalRemaining.toFixed(2)}
            </span>
          </div>
        </div>

        <h2 className="section-title">Your Buckets</h2>

        <div className="buckets-grid">
          {mockBuckets.map((bucket) => (
            <BucketCard key={bucket.id} bucket={bucket} />
          ))}
        </div>
      </div>

      <QuickAddButton onClick={() => setShowModal(true)} />

      {showModal && (
        <AddTransactionModal
          onClose={() => setShowModal(false)}
          onSave={() => setShowModal(false)}
        />
      )}
    </div>
  );
};

export default Dashboard;
