const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ status: 'ok', db_time: result.rows[0].now });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

app.get('/api/programs', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Programs');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// KPI 1: Cost-per-impact
app.get('/api/kpi/cost-per-impact', async (req, res) => {
  try {
    const query = `
      SELECT 
        p.id, p.name,
        COALESCE(act.total_cost, 0) as total_cost,
        COALESCE(out.total_lives_changed, 0) as total_lives_changed,
        ROUND((COALESCE(act.total_cost, 0) / NULLIF(out.total_lives_changed, 0)), 2) as cost_per_impact
      FROM Programs p
      LEFT JOIN (
        SELECT program_id, SUM(cost) as total_cost FROM Field_Activities GROUP BY program_id
      ) act ON p.id = act.program_id
      LEFT JOIN (
        SELECT program_id, SUM(actual_lives_changed) as total_lives_changed FROM Outcomes GROUP BY program_id
      ) out ON p.id = out.program_id;
    `;
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// KPI 2: Programme Progress
app.get('/api/kpi/programme-progress', async (req, res) => {
  try {
    const query = `
      SELECT 
        p.id, p.name, p.target_impact_metric, p.target_goal,
        COALESCE(out.total_lives_changed, 0) as total_lives_changed,
        ROUND((COALESCE(out.total_lives_changed, 0)::numeric / NULLIF(p.target_goal, 0)) * 100, 2) as progress_percentage
      FROM Programs p
      LEFT JOIN (
        SELECT program_id, SUM(actual_lives_changed) as total_lives_changed FROM Outcomes GROUP BY program_id
      ) out ON p.id = out.program_id;
    `;
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// KPI 3: Demographic Reach
app.get('/api/kpi/demographic-reach', async (req, res) => {
  try {
    const query = `
      SELECT age_group, gender, COUNT(*) as reach_count
      FROM Demographics
      GROUP BY age_group, gender
      ORDER BY age_group, gender;
    `;
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// KPI 4: Trends
app.get('/api/kpi/trends', async (req, res) => {
  try {
    const query = `
      WITH Activity_Stats AS (
        SELECT DATE_TRUNC('month', date) as month, SUM(cost) as total_cost, SUM(beneficiaries_reached) as total_beneficiaries
        FROM Field_Activities
        GROUP BY DATE_TRUNC('month', date)
      ),
      Outcome_Stats AS (
        SELECT DATE_TRUNC('month', date) as month, SUM(actual_lives_changed) as total_lives_changed
        FROM Outcomes
        GROUP BY DATE_TRUNC('month', date)
      )
      SELECT 
        COALESCE(a.month, o.month) as month,
        COALESCE(a.total_cost, 0) as total_cost,
        COALESCE(a.total_beneficiaries, 0) as total_beneficiaries,
        COALESCE(o.total_lives_changed, 0) as total_lives_changed
      FROM Activity_Stats a
      FULL OUTER JOIN Outcome_Stats o ON a.month = o.month
      ORDER BY month ASC;
    `;
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// KPI 5: Data Quality (Missing Outcomes for Activities)
app.get('/api/kpi/data-quality', async (req, res) => {
  try {
    // Check if there are field activities in the last 60 days that don't have a corresponding outcome logged.
    // We join on program_id and date.
    const query = `
      SELECT COUNT(*) as missing_outcomes
      FROM Field_Activities f
      LEFT JOIN Outcomes o ON f.program_id = o.program_id AND f.date = o.date
      WHERE o.id IS NULL
        AND f.date >= CURRENT_DATE - INTERVAL '60 days';
    `;
    const result = await pool.query(query);
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
