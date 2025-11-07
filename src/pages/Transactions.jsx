import React, { useState } from 'react';
import { Form } from 'react-bootstrap';
import Header from '../components/Header';
import TransactionItem from '../components/TransactionItem';
import { mockTransactions, mockBuckets } from '../data/mockData';
import './Transactions.css';

const Transactions = () => {
  const [filterBucket, setFilterBucket] = useState('');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');

  // Filter transactions
  const filteredTransactions = mockTransactions.filter((transaction) => {
    if (filterBucket && transaction.bucket !== filterBucket) return false;
    if (filterDateFrom && transaction.date < filterDateFrom) return false;
    if (filterDateTo && transaction.date > filterDateTo) return false;
    return true;
  });

  const totalAmount = filteredTransactions.reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="transactions-page">
      <Header title="Transactions" subtitle={`${filteredTransactions.length} transactions`} />

      <div className="page-content">
        <div className="filters-card">
          <h3>Filters</h3>
          <div className="filters-grid">
            <Form.Group>
              <Form.Label>Bucket</Form.Label>
              <Form.Select
                value={filterBucket}
                onChange={(e) => setFilterBucket(e.target.value)}
              >
                <option value="">All Buckets</option>
                {mockBuckets.map((bucket) => (
                  <option key={bucket.id} value={bucket.name}>
                    {bucket.name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group>
              <Form.Label>From Date</Form.Label>
              <Form.Control
                type="date"
                value={filterDateFrom}
                onChange={(e) => setFilterDateFrom(e.target.value)}
              />
            </Form.Group>

            <Form.Group>
              <Form.Label>To Date</Form.Label>
              <Form.Control
                type="date"
                value={filterDateTo}
                onChange={(e) => setFilterDateTo(e.target.value)}
              />
            </Form.Group>
          </div>

          {(filterBucket || filterDateFrom || filterDateTo) && (
            <button
              className="btn btn-sm btn-secondary mt-2"
              onClick={() => {
                setFilterBucket('');
                setFilterDateFrom('');
                setFilterDateTo('');
              }}
            >
              Clear Filters
            </button>
          )}
        </div>

        <div className="total-card">
          <span>Total:</span>
          <span className="total-amount">${totalAmount.toFixed(2)}</span>
        </div>

        <div className="transactions-list">
          {filteredTransactions.length > 0 ? (
            filteredTransactions.map((transaction) => (
              <TransactionItem key={transaction.id} transaction={transaction} />
            ))
          ) : (
            <div className="empty-state">
              <p>No transactions found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Transactions;
