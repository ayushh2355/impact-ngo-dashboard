import React, { useState, useEffect } from 'react';
import { Activity, Users, DollarSign, Target, AlertTriangle } from 'lucide-react';
import Scorecard from './components/Scorecard';
import TrendsChart from './components/TrendsChart';
import DemographicsChart from './components/DemographicsChart';
import ProgramsTable from './components/ProgramsTable';
import GuideSidebar from './components/GuideSidebar';
import './index.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const API_BASE = `${API_URL}/api/kpi`;

function App() {
  const [loading, setLoading] = useState(true);
  const [dbStatus, setDbStatus] = useState('Connecting...');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [data, setData] = useState({
    costPerImpact: [],
    progress: [],
    demographics: [],
    trends: [],
    dataQuality: { missing_outcomes: 0 }
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [healthRes, cpiRes, progRes, demoRes, trendsRes, dqRes] = await Promise.all([
          fetch(`${API_URL}/api/health`).catch(() => null),
          fetch(`${API_BASE}/cost-per-impact`),
          fetch(`${API_BASE}/programme-progress`),
          fetch(`${API_BASE}/demographic-reach`),
          fetch(`${API_BASE}/trends`),
          fetch(`${API_BASE}/data-quality`)
        ]);

        if (healthRes && healthRes.ok) {
          setDbStatus('Connected');
        } else {
          setDbStatus('Backend Offline');
        }

        const [costPerImpact, progress, demographics, trends, dataQuality] = await Promise.all([
          cpiRes.json(),
          progRes.json(),
          demoRes.json(),
          trendsRes.json(),
          dqRes.json()
        ]);

        setData({ costPerImpact, progress, demographics, trends, dataQuality });
        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setDbStatus('Backend Offline');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const totalCost = data.costPerImpact.reduce((sum, p) => sum + Number(p.total_cost), 0);
  const totalLives = data.costPerImpact.reduce((sum, p) => sum + Number(p.total_lives_changed), 0);
  const avgCostPerImpact = totalLives > 0 ? (totalCost / totalLives).toFixed(2) : 0;
  
  const totalReachCount = data.demographics.reduce((sum, d) => sum + Number(d.reach_count), 0);
  const totalTarget = data.progress.reduce((sum, p) => sum + Number(p.target_goal), 0);
  const overallProgress = totalTarget > 0 ? ((totalLives / totalTarget) * 100).toFixed(1) : 0;

  const missingOutcomesCount = Number(data.dataQuality.missing_outcomes);

  const renderContent = () => {
    if (loading) {
      return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
          <h2>Loading Data...</h2>
        </div>
      );
    }

    if (activeTab === 'dashboard') {
      return (
        <>
          <div className="dashboard-grid">
            <Scorecard 
              title="Avg Cost-per-Impact" 
              value={`$${avgCostPerImpact}`} 
              icon={DollarSign}
              isHighlighted={true} 
            />
            <Scorecard 
              title="Total Lives Changed" 
              value={totalLives.toLocaleString()} 
              icon={Activity} 
            />
            <Scorecard 
              title="Total Beneficiary Reach" 
              value={totalReachCount.toLocaleString()} 
              icon={Users} 
            />
            <Scorecard 
              title="Overall Progress to Goal" 
              value={`${overallProgress}%`} 
              icon={Target} 
            />
          </div>

          <div className="charts-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
            <div className="data-section">
              <TrendsChart data={data.trends} />
            </div>
            <div className="data-section">
              <DemographicsChart data={data.demographics} />
            </div>
          </div>

          <ProgramsTable data={data.progress} />
        </>
      );
    }

    if (activeTab === 'programs') {
      return (
        <div className="tab-view fade-in">
          <div style={{ marginBottom: '2rem' }}>
            <h2>Detailed Programs Overview</h2>
            <p style={{ color: 'var(--text-secondary)' }}>A comprehensive breakdown of all current NGO programs and their progress against targeted impact goals.</p>
          </div>
          <ProgramsTable data={data.progress} />
        </div>
      );
    }

    if (activeTab === 'demographics') {
      return (
        <div className="tab-view fade-in">
          <div style={{ marginBottom: '2rem' }}>
            <h2>Demographics Reach Analysis</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Detailed view of our beneficiary demographics by age brackets and gender across all activities.</p>
          </div>
          <div className="data-section" style={{ maxWidth: '900px' }}>
            <DemographicsChart data={data.demographics} />
          </div>
        </div>
      );
    }
  };

  return (
    <div className="app-container">
      <aside className="sidebar">
        <h2>ImpactNGO</h2>
        <ul className="nav-links">
          <li 
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} 
            onClick={() => setActiveTab('dashboard')}
          >
            <Activity size={18}/> Dashboard
          </li>
          <li 
            className={`nav-item ${activeTab === 'programs' ? 'active' : ''}`} 
            onClick={() => setActiveTab('programs')}
          >
            <Target size={18}/> Programs
          </li>
          <li 
            className={`nav-item ${activeTab === 'demographics' ? 'active' : ''}`} 
            onClick={() => setActiveTab('demographics')}
          >
            <Users size={18}/> Demographics
          </li>
        </ul>
      </aside>

      <main className="main-content">
        <header className="header" style={{ position: 'relative' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <h1 style={{ margin: 0 }}>
                {activeTab === 'dashboard' && 'Impact Dashboard'}
                {activeTab === 'programs' && 'Programs Directory'}
                {activeTab === 'demographics' && 'Demographics'}
              </h1>
              {missingOutcomesCount > 0 && (
                <div title={`${missingOutcomesCount} recent activities are missing outcomes data`} style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(239, 68, 68, 0.1)',
                  color: 'var(--accent-red)', padding: '0.5rem 1rem', borderRadius: '8px', fontSize: '0.875rem', fontWeight: 600
                }}>
                  <AlertTriangle size={18} />
                  Data Gap: {missingOutcomesCount} Missing Outcomes
                </div>
              )}
            </div>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Overview of NGO activities, outreach, and outcomes.</p>
          </div>
          <div className="status-indicator">
            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Database: <span className="status-badge" style={{
                background: dbStatus === 'Connected' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                color: dbStatus === 'Connected' ? 'var(--accent-green)' : 'var(--accent-red)'
              }}>{dbStatus}</span>
            </span>
          </div>
        </header>

        {renderContent()}

      </main>

      <GuideSidebar />
    </div>
  );
}

export default App;
