import React from 'react';

const ProgramsTable = ({ data }) => {
  if (!data || data.length === 0) return null;

  return (
    <div className="data-section">
      <h3>Programme Progress Overview</h3>
      <div style={{ overflowX: 'auto' }}>
        <table className="styled-table">
          <thead>
            <tr>
              <th>Program</th>
              <th>Metric Type</th>
              <th>Target Goal</th>
              <th>Current Progress</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.map(prog => {
              const progressStr = Number(prog.progress_percentage) > 100 ? '100' : prog.progress_percentage;
              return (
                <tr key={prog.id}>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{prog.name}</td>
                  <td>{prog.target_impact_metric}</td>
                  <td>{Number(prog.target_goal).toLocaleString()}</td>
                  <td style={{ minWidth: '200px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span style={{ width: '40px' }}>{progressStr}%</span>
                      <div className="progress-bar-bg">
                        <div 
                          className="progress-bar-fill" 
                          style={{ width: `${progressStr}%` }}
                        ></div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="status-badge" style={{
                      background: Number(prog.progress_percentage) >= 100 
                        ? 'rgba(16, 185, 129, 0.1)' 
                        : 'rgba(79, 172, 254, 0.1)',
                      color: Number(prog.progress_percentage) >= 100 
                        ? 'var(--accent-green)' 
                        : 'var(--accent-purple)'
                    }}>
                      {Number(prog.progress_percentage) >= 100 ? 'Achieved' : 'In Progress'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProgramsTable;
