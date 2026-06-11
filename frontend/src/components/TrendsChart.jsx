import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const TrendsChart = ({ data }) => {
  // Format the month for the X-axis (e.g. '2026-05-01' -> 'May 2026')
  const formattedData = data.map(item => {
    const d = new Date(item.month);
    return {
      ...item,
      displayMonth: d.toLocaleDateString('default', { month: 'short', year: 'numeric' }),
      total_lives_changed: Number(item.total_lives_changed),
      total_beneficiaries: Number(item.total_beneficiaries)
    };
  });

  return (
    <div className="chart-container">
      <h3>Outcomes vs Activities Trend</h3>
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <LineChart data={formattedData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="displayMonth" stroke="var(--text-secondary)" tick={{fontSize: 12}} />
            <YAxis stroke="var(--text-secondary)" tick={{fontSize: 12}} />
            <Tooltip 
              contentStyle={{ backgroundColor: 'var(--surface-dark)', borderColor: 'var(--border-color)', borderRadius: '8px' }}
              itemStyle={{ color: '#fff' }}
            />
            <Legend wrapperStyle={{ paddingTop: '10px' }} />
            <Line 
              type="monotone" 
              name="Lives Changed"
              dataKey="total_lives_changed" 
              stroke="var(--accent-teal)" 
              strokeWidth={3} 
              dot={{ r: 4, fill: 'var(--bg-dark)' }} 
              activeDot={{ r: 6 }} 
            />
            <Line 
              type="monotone" 
              name="Beneficiaries Reached"
              dataKey="total_beneficiaries" 
              stroke="var(--accent-purple)" 
              strokeWidth={2} 
              strokeDasharray="5 5"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TrendsChart;
