import React from 'react';
import { FaPlus } from 'react-icons/fa';
import './QuickAddButton.css';

const QuickAddButton = ({ onClick }) => {
  return (
    <button className="quick-add-button" onClick={onClick} aria-label="Add transaction">
      <FaPlus />
    </button>
  );
};

export default QuickAddButton;
