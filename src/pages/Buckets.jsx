import React, { useState } from 'react';
import { Button, Modal, Form } from 'react-bootstrap';
import { FaEdit, FaTrash } from 'react-icons/fa';
import Header from '../components/Header';
import { mockBuckets } from '../data/mockData';
import './Buckets.css';

const Buckets = () => {
  const [showModal, setShowModal] = useState(false);
  const [editingBucket, setEditingBucket] = useState(null);

  const handleEdit = (bucket) => {
    setEditingBucket(bucket);
    setShowModal(true);
  };

  const handleAddNew = () => {
    setEditingBucket(null);
    setShowModal(true);
  };

  const handleClose = () => {
    setShowModal(false);
    setEditingBucket(null);
  };

  const handleSave = (e) => {
    e.preventDefault();
    // In a real app, this would save to backend
    console.log('Bucket saved');
    handleClose();
  };

  return (
    <div className="buckets-page">
      <Header title="Manage Buckets" subtitle="Edit your budget categories" />

      <div className="page-content">
        <Button variant="primary" className="w-100 mb-3" onClick={handleAddNew}>
          + Add New Bucket
        </Button>

        <div className="buckets-list">
          {mockBuckets.map((bucket) => (
            <div key={bucket.id} className="bucket-item">
              <div
                className="bucket-item-color"
                style={{ backgroundColor: bucket.color }}
              />
              <div className="bucket-item-content">
                <div className="bucket-item-info">
                  <h4>{bucket.name}</h4>
                  <p>${bucket.budget.toFixed(2)} per fortnight</p>
                  {bucket.rollover && (
                    <span className="badge bg-success">Rollover Enabled</span>
                  )}
                </div>
                <div className="bucket-item-actions">
                  <button
                    className="btn-icon"
                    onClick={() => handleEdit(bucket)}
                    aria-label="Edit bucket"
                  >
                    <FaEdit />
                  </button>
                  <button
                    className="btn-icon btn-danger"
                    onClick={() => console.log('Delete', bucket.id)}
                    aria-label="Delete bucket"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit/Add Modal */}
      <Modal show={showModal} onHide={handleClose} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingBucket ? 'Edit Bucket' : 'Add New Bucket'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSave}>
            <Form.Group className="mb-3">
              <Form.Label>Bucket Name</Form.Label>
              <Form.Control
                type="text"
                defaultValue={editingBucket?.name || ''}
                placeholder="e.g., Groceries"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Fortnightly Budget</Form.Label>
              <Form.Control
                type="number"
                step="0.01"
                defaultValue={editingBucket?.budget || ''}
                placeholder="0.00"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Color</Form.Label>
              <div className="color-picker">
                {['#4CAF50', '#2196F3', '#FF9800', '#F44336', '#9C27B0', '#00BCD4', '#FF5722', '#8BC34A'].map(
                  (color) => (
                    <div
                      key={color}
                      className="color-option"
                      style={{ backgroundColor: color }}
                    />
                  )
                )}
              </div>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Enable rollover (unused budget carries to next fortnight)"
                defaultChecked={editingBucket?.rollover || false}
              />
            </Form.Group>

            <div className="d-flex gap-2">
              <Button variant="secondary" onClick={handleClose} className="flex-fill">
                Cancel
              </Button>
              <Button variant="primary" type="submit" className="flex-fill">
                {editingBucket ? 'Save Changes' : 'Add Bucket'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Buckets;
