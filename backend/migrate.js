const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_DATABASE || 'ngo_impact_db',
  password: process.env.DB_PASSWORD || 'password',
  port: process.env.DB_PORT || 5432,
});

async function migrate() {
  try {
    const checkRes = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name='programs' AND column_name='target_goal';
    `);
    
    if (checkRes.rows.length === 0) {
      console.log('Adding target_goal to Programs table...');
      await pool.query('ALTER TABLE Programs ADD COLUMN target_goal NUMERIC;');
      
      console.log('Seeding target_goal data...');
      await pool.query(`UPDATE Programs SET target_goal = 50000 WHERE name = 'Rural Healthcare Access';`);
      await pool.query(`UPDATE Programs SET target_goal = 100000 WHERE name = 'Girls Education Initiative';`);
      await pool.query(`UPDATE Programs SET target_goal = 20000 WHERE name = 'Clean Water & Sanitation';`);
      await pool.query(`UPDATE Programs SET target_goal = 150000 WHERE name = 'Vaccination Drive';`);
      await pool.query(`UPDATE Programs SET target_goal = 40000 WHERE name = 'Digital Literacy for Adults';`);
      console.log('Migration completed successfully.');
    } else {
      console.log('Column target_goal already exists.');
    }
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    pool.end();
  }
}

migrate();
