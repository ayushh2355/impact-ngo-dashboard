import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const DemographicsChart = ({ data }) => {
  // We need to transform the flat list into grouped data by age_group
  // [{age_group: '0-5', Male: 150, Female: 200, Other: 10}, ...]
  const transformData = (rawData) => {
    const grouped = {};
    rawData.forEach(({ age_group, gender, reach_count }) => {
      if (!grouped[age_group]) {
        grouped[age_group] = { age_group };
      }
      grouped[age_group][gender] = Number(reach_count);
    });
    // Convert object to array and sort by age group logically
    return Object.values(grouped).sort((a, b) => a.age_group.localeCompare(b.age_group));
  };

  const formattedData = transformData(data);

  return (
    <div className="chart-container">
      <h3>Demographic Reach</h3>
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <BarChart data={formattedData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="age_group" stroke="var(--text-secondary)" tick={{fontSize: 12}} />
            <YAxis stroke="var(--text-secondary)" tick={{fontSize: 12}} />
            <Tooltip 
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
              contentStyle={{ backgroundColor: 'var(--surface-dark)', borderColor: 'var(--border-color)', borderRadius: '8px' }}
              itemStyle={{ color: '#fff' }}
            />
            <Legend wrapperStyle={{ paddingTop: '10px' }} />
            <Bar dataKey="Female" stackId="a" fill="var(--accent-purple)" radius={[0, 0, 0, 0]} />
            <Bar dataKey="Male" stackId="a" fill="var(--accent-teal)" radius={[0, 0, 0, 0]} />
            <Bar dataKey="Other" stackId="a" fill="var(--accent-green)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default DemographicsChart;
