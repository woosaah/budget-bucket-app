import React, { useState } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import { mockBuckets, mockAccounts } from '../data/mockData';
import './AddTransactionModal.css';

const AddTransactionModal = ({ onClose, onSave }) => {
  const [formData, setFormData] = useState({
    amount: '',
    bucket: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    account: 'Main Mortgage',
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // In a real app, this would save to backend
    console.log('Transaction submitted:', formData);
    onSave();
  };

  return (
    <Modal show={true} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Add Transaction</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Amount</Form.Label>
            <Form.Control
              type="number"
              step="0.01"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0.00"
              className="large-input"
              autoFocus
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Bucket</Form.Label>
            <Form.Select
              name="bucket"
              value={formData.bucket}
              onChange={handleChange}
              required
            >
              <option value="">Select a bucket...</option>
              {mockBuckets.map((bucket) => (
                <option key={bucket.id} value={bucket.name}>
                  {bucket.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control
              type="text"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="What was this for?"
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Date</Form.Label>
            <Form.Control
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Account</Form.Label>
            <Form.Select
              name="account"
              value={formData.account}
              onChange={handleChange}
              required
            >
              {mockAccounts.map((account) => (
                <option key={account.id} value={account.name}>
                  {account.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <div className="d-flex gap-2">
            <Button variant="secondary" onClick={onClose} className="flex-fill">
              Cancel
            </Button>
            <Button variant="primary" type="submit" className="flex-fill">
              Add Transaction
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default AddTransactionModal;
