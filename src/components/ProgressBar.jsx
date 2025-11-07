import React from 'react';
import './ProgressBar.css';

const ProgressBar = ({ spent, budget }) => {
  const percentage = Math.min((spent / budget) * 100, 100);

  // Determine color based on percentage
  let color = '#4CAF50'; // green
  if (percentage >= 100) {
    color = '#F44336'; // red
  } else if (percentage >= 80) {
    color = '#FF9800'; // orange/yellow
  }

  return (
    <div className="progress-bar-container">
      <div
        className="progress-bar-fill"
        style={{
          width: `${percentage}%`,
          backgroundColor: color
        }}
      />
    </div>
  );
};

export default ProgressBar;
