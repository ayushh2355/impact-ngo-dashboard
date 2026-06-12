# Impact NGO Dashboard

Hey there! 👋 Welcome to the **Impact NGO Dashboard**. 

I built this full-stack project to help non-profits easily track and visualize their real-world impact. Instead of drowning in spreadsheets, NGO board members and staff can use this dashboard to instantly see how their field activities translate into actual lives changed, and most importantly, track the financial efficiency of their programs.

## Key Features

- **Cost-per-Impact Tracking**: Instantly see how many dollars it takes to successfully change one person's life across various programs.
- **Demographic Reach**: Beautiful visual breakdowns of who the NGO is helping (grouped by age and gender).
- **Data Quality Alerts**: I wrote an automated backend check that constantly flags if field workers are logging activities but forgetting to log the corresponding outcomes (data gaps).
- **Board-Friendly Guide**: There's a handy collapsible sidebar that explains exactly what the complex metrics mean in plain English so non-technical folks can actually understand the dashboard.

## Tech Stack

- **Frontend**: React (Vite) + Vanilla CSS (Custom glassmorphic dark theme)
- **Charts**: Recharts & Lucide React Icons
- **Backend**: Node.js + Express
- **Database**: PostgreSQL (includes a seed script to generate realistic anonymized test data!)

## How to run it locally

If you want to spin this up on your own machine, you'll need two terminal windows. 

**1. Start the Database**
Make sure you have Postgres running. The easiest way is using the included docker-compose file:
```bash
docker compose up -d db
```

**2. Start the Backend API**
In your first terminal, fire up the Node server. Note: I set it to run on port 5001 to avoid those annoying macOS AirPlay Receiver port conflicts!
```bash
cd backend
npm install
node server.js
```

**3. Start the Frontend**
In your second terminal, start the React dev server:
```bash
cd frontend
npm install
npm run dev
```

Then just pop open `http://localhost:5173` in your browser and you're good to go!
