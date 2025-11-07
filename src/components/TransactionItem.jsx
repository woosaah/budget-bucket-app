import React from 'react';
import { mockBuckets } from '../data/mockData';
import './TransactionItem.css';

const TransactionItem = ({ transaction }) => {
  const { date, description, bucket, amount, account } = transaction;

  // Find bucket color
  const bucketData = mockBuckets.find(b => b.name === bucket);
  const color = bucketData?.color || '#2196F3';

  // Format date
  const formattedDate = new Date(date).toLocaleDateString('en-NZ', {
    month: 'short',
    day: 'numeric'
  });

  return (
    <div className="transaction-item">
      <div className="transaction-color-bar" style={{ backgroundColor: color }} />
      <div className="transaction-content">
        <div className="transaction-main">
          <div className="transaction-info">
            <div className="transaction-description">{description}</div>
            <div className="transaction-meta">
              <span className="transaction-date">{formattedDate}</span>
              <span className="transaction-separator">•</span>
              <span className="transaction-bucket">{bucket}</span>
            </div>
          </div>
          <div className="transaction-amount">${amount.toFixed(2)}</div>
        </div>
        <div className="transaction-account">{account}</div>
      </div>
    </div>
  );
};

export default TransactionItem;
