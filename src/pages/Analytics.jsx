import React from 'react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import Header from '../components/Header';
import { mockBuckets, mockPeriodData } from '../data/mockData';
import './Analytics.css';

const Analytics = () => {
  // Prepare data for Budget vs Actual chart
  const budgetVsActualData = mockBuckets.map((bucket) => ({
    name: bucket.name,
    budget: bucket.budget,
    spent: bucket.spent,
  }));

  // Prepare data for Pie chart
  const spendingByBucketData = mockBuckets.map((bucket) => ({
    name: bucket.name,
    value: bucket.spent,
    color: bucket.color,
  }));

  // Colors for charts
  const COLORS = mockBuckets.map((b) => b.color);

  return (
    <div className="analytics-page">
      <Header title="Analytics" subtitle="Your spending insights" />

      <div className="page-content">
        {/* Budget vs Actual */}
        <div className="chart-card">
          <h3>Budget vs Actual Spending</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={budgetVsActualData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="budget" fill="#4CAF50" name="Budget" />
              <Bar dataKey="spent" fill="#F44336" name="Spent" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Spending by Bucket Pie Chart */}
        <div className="chart-card">
          <h3>Spending by Bucket</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={spendingByBucketData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {spendingByBucketData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Spending Trend Over Time */}
        <div className="chart-card">
          <h3>Spending Trend Over Time</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={mockPeriodData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="period" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="Groceries" stroke="#4CAF50" strokeWidth={2} />
              <Line type="monotone" dataKey="Petrol" stroke="#2196F3" strokeWidth={2} />
              <Line type="monotone" dataKey="Entertainment" stroke="#F44336" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Top Spending Categories */}
        <div className="chart-card">
          <h3>Top Spending Categories</h3>
          <div className="top-categories">
            {mockBuckets
              .sort((a, b) => b.spent - a.spent)
              .slice(0, 5)
              .map((bucket, index) => (
                <div key={bucket.id} className="category-item">
                  <div className="category-rank">#{index + 1}</div>
                  <div
                    className="category-color"
                    style={{ backgroundColor: bucket.color }}
                  />
                  <div className="category-info">
                    <div className="category-name">{bucket.name}</div>
                    <div className="category-amount">${bucket.spent.toFixed(2)}</div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
