import React from 'react';
import { FaShoppingCart, FaGasPump, FaBasketballBall, FaFilm, FaBolt, FaUtensils, FaChild, FaPaw } from 'react-icons/fa';
import ProgressBar from './ProgressBar';
import './BucketCard.css';

const iconMap = {
  'shopping-cart': FaShoppingCart,
  'gas-pump': FaGasPump,
  'basketball': FaBasketballBall,
  'film': FaFilm,
  'bolt': FaBolt,
  'utensils': FaUtensils,
  'child': FaChild,
  'paw': FaPaw,
};

const BucketCard = ({ bucket }) => {
  const { name, budget, spent, color, icon } = bucket;
  const IconComponent = iconMap[icon] || FaShoppingCart;
  const percentage = (spent / budget) * 100;
  const remaining = budget - spent;

  // Determine status
  let statusClass = 'status-good';
  if (percentage >= 100) {
    statusClass = 'status-over';
  } else if (percentage >= 80) {
    statusClass = 'status-warning';
  }

  return (
    <div className={`bucket-card ${statusClass}`}>
      <div className="bucket-header">
        <div className="bucket-icon" style={{ backgroundColor: color }}>
          <IconComponent />
        </div>
        <div className="bucket-title">
          <h3>{name}</h3>
          <span className="bucket-remaining">
            {remaining >= 0 ? `$${remaining.toFixed(2)} left` : `$${Math.abs(remaining).toFixed(2)} over`}
          </span>
        </div>
      </div>

      <ProgressBar spent={spent} budget={budget} />

      <div className="bucket-footer">
        <span className="bucket-spent">Spent: ${spent.toFixed(2)}</span>
        <span className="bucket-budget">of ${budget.toFixed(2)}</span>
      </div>
    </div>
  );
};

export default BucketCard;
