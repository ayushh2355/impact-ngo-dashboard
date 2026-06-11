const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_DATABASE || 'ngo_impact_db',
  password: process.env.DB_PASSWORD || 'password',
  port: process.env.DB_PORT || 5432,
});

function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function seed() {
  try {
    console.log('Connecting to database...');
    
    // 1. Run schema.sql
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await pool.query(schemaSql);
    console.log('Schema created successfully.');

    // 2. Clear existing data just in case
    await pool.query('TRUNCATE TABLE Outcomes, Demographics, Field_Activities, Programs RESTART IDENTITY CASCADE;');

    // 3. Insert Programs (Healthcare & Education)
    const programs = [
      { name: 'Rural Healthcare Access', budget: 1500000, target_impact_metric: 'Patients Treated' },
      { name: 'Girls Education Initiative', budget: 2000000, target_impact_metric: 'Students Enrolled' },
      { name: 'Clean Water & Sanitation', budget: 800000, target_impact_metric: 'Wells Built' },
      { name: 'Vaccination Drive', budget: 500000, target_impact_metric: 'Vaccinations Administered' },
      { name: 'Digital Literacy for Adults', budget: 1200000, target_impact_metric: 'Adults Trained' }
    ];

    console.log('Seeding Programs...');
    for (const prog of programs) {
      await pool.query(
        'INSERT INTO Programs (name, budget, target_impact_metric) VALUES ($1, $2, $3)',
        [prog.name, prog.budget, prog.target_impact_metric]
      );
    }

    // 4. Insert Field Activities & Outcomes (500 rows over the last 12 months)
    console.log('Seeding Field Activities, Demographics, and Outcomes...');
    
    const now = new Date();
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(now.getFullYear() - 1);

    const locations = ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret', 'Thika', 'Garissa', 'Malindi', 'Kitale', 'Machakos'];
    const ageGroups = ['0-5', '6-12', '13-18', '19-35', '36-50', '51+'];
    const genders = ['Male', 'Female', 'Other'];

    for (let i = 0; i < 500; i++) {
      const programId = getRandomInt(1, 5);
      const activityDate = randomDate(oneYearAgo, now);
      const location = locations[getRandomInt(0, locations.length - 1)];
      
      // Introduce variation: 15% chance of high cost, low outcome
      const isHighCostLowOutcome = Math.random() < 0.15;
      
      let cost, beneficiaries, livesChanged;
      
      if (isHighCostLowOutcome) {
        cost = getRandomInt(15000, 40000); // High cost
        beneficiaries = getRandomInt(5, 50); // Low beneficiaries reached
        livesChanged = getRandomInt(1, beneficiaries); // Low outcome
      } else {
        cost = getRandomInt(500, 10000); // Normal cost
        beneficiaries = getRandomInt(100, 2500); // Normal beneficiaries
        livesChanged = Math.floor(beneficiaries * (0.6 + Math.random() * 0.3)); // 60-90% success rate
      }

      // Insert Activity
      const activityRes = await pool.query(
        'INSERT INTO Field_Activities (program_id, date, location, cost, beneficiaries_reached) VALUES ($1, $2, $3, $4, $5) RETURNING id',
        [programId, activityDate, location, cost, beneficiaries]
      );
      const activityId = activityRes.rows[0].id;

      // Insert Demographics for this activity (distribute beneficiaries into random groups)
      let remaining = beneficiaries;
      // We'll create 3-5 demographic splits for each activity
      const numSplits = getRandomInt(3, 5);
      for (let s = 0; s < numSplits; s++) {
        const groupAge = ageGroups[getRandomInt(0, ageGroups.length - 1)];
        // Bias towards Female in some programs like Girls Education (programId = 2)
        let groupGender;
        if (programId === 2) {
           groupGender = Math.random() < 0.9 ? 'Female' : 'Male';
        } else {
           groupGender = genders[getRandomInt(0, genders.length - 1)];
        }
        
        await pool.query(
          'INSERT INTO Demographics (activity_id, age_group, gender) VALUES ($1, $2, $3)',
          [activityId, groupAge, groupGender]
        );
      }

      // Insert Outcome
      const metricType = programs[programId - 1].target_impact_metric;
      await pool.query(
        'INSERT INTO Outcomes (program_id, date, actual_lives_changed, metric_type) VALUES ($1, $2, $3, $4)',
        [programId, activityDate, livesChanged, metricType]
      );
    }

    console.log('Seed completed successfully!');
  } catch (error) {
    console.error('Error during seeding:', error);
  } finally {
    pool.end();
  }
}

seed();
