import React from 'react';

const Scorecard = ({ title, value, icon: Icon, isHighlighted }) => {
  return (
    <div className={`metric-card ${isHighlighted ? 'highlighted' : ''}`}>
      <div className="metric-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <div className="metric-title" style={{ marginBottom: 0 }}>{title}</div>
        {Icon && <Icon size={20} color={isHighlighted ? 'var(--accent-teal)' : 'var(--text-secondary)'} />}
      </div>
      <div className="metric-value" style={{ 
        color: isHighlighted ? 'var(--accent-teal)' : 'var(--text-primary)',
        textShadow: isHighlighted ? '0 0 15px rgba(0, 242, 254, 0.4)' : 'none'
      }}>
        {value}
      </div>
    </div>
  );
};

export default Scorecard;
