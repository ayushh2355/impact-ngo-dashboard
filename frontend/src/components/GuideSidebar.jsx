import React, { useState } from 'react';
import { HelpCircle, ChevronRight, X } from 'lucide-react';

const GuideSidebar = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={`guide-sidebar ${isOpen ? 'open' : ''}`}>
      {!isOpen && (
        <button className="guide-toggle" onClick={() => setIsOpen(true)}>
          <HelpCircle size={20} />
          <span>Guide</span>
        </button>
      )}
      
      {isOpen && (
        <div className="guide-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <HelpCircle size={20} color="var(--accent-teal)" />
              How to Read This
            </h3>
            <button className="close-btn" onClick={() => setIsOpen(false)}>
              <X size={20} />
            </button>
          </div>
          
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: '1.5' }}>
            Welcome to the NGO Impact Dashboard! Here is a simple guide to understanding our key metrics:
          </p>
          
          <div className="guide-item">
            <h4>Average Cost-per-Impact</h4>
            <p><strong>What it means:</strong> The average amount of money spent to successfully change one person's life.</p>
            <p><strong>Why it matters:</strong> A lower number means our programs are highly efficient, stretching our donors' dollars further to help more people.</p>
          </div>

          <div className="guide-item">
            <h4>Programme Progress</h4>
            <p><strong>What it means:</strong> A direct comparison of how many lives we've actually changed versus the total target goal we set for the year.</p>
            <p><strong>Why it matters:</strong> It helps the board see at a glance if a specific initiative (like the Vaccination Drive) is falling behind schedule so we can allocate more resources to it.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default GuideSidebar;
