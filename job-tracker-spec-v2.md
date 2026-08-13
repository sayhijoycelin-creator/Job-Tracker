# Job Market Demand Tracker — Technical Specification

**Version:** 2.0  
**Date:** 2026-04-24  
**Prepared for:** Claude Code delivery

---

## 1. Project Overview

A full-stack web application for tracking daily job market demand across two dimensions:

- **Macro:** US labor market indicators (JOLTS) auto-fetched from the FRED API monthly
- **Micro:** User manually inputs daily job opening counts from LinkedIn searches. Data is saved to SQLite and visualized as a line chart + summary table + KPI cards.

**Tracking period:** 3 months  
**Target alerts:** 2 LinkedIn job alerts (Data Analyst, Data Scientist) in SF Bay Area

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite |
| Backend | Node.js + Express |
| Database | SQLite (via `better-sqlite3`) |
| Charts | Recharts |
| FRED integration | FRED API (free, requires API key) |
| Styling | CSS modules |

---

## 3. Project Structure

```
job-tracker/
├── client/                        # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── MacroSection.jsx
│   │   │   ├── MicroSection.jsx
│   │   │   ├── LineChart.jsx
│   │   │   └── KpiCards.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   └── vite.config.js
│
├── server/
│   ├── index.js
│   ├── db.js
│   ├── fred.js
│   └── data/
│       └── tracker.db
│
├── .env
├── .gitignore
├── package.json
└── README.md
```

---

## 4. Database Schema (SQLite)

### Table: `job_entries`

| Column | Type | Description |
|---|---|---|
| `id` | INTEGER PRIMARY KEY | Auto-increment |
| `date` | TEXT | Date of record (YYYY-MM-DD) |
| `platform` | TEXT | e.g. "LinkedIn" |
| `keywords` | TEXT | Alert label e.g. "Data Analyst Alert" |
| `location` | TEXT | e.g. "San Francisco Bay Area" |
| `new_job_opening_amount` | INTEGER | Count entered by user |
| `created_at` | TEXT | ISO timestamp of record creation |

### Table: `macro_data`

| Column | Type | Description |
|---|---|---|
| `id` | INTEGER PRIMARY KEY | Auto-increment |
| `fetched_at` | TEXT | ISO timestamp of fetch |
| `job_openings` | TEXT | JOLTS total job openings (JTSJOL) |
| `quit_rate` | TEXT | JOLTS quit rate (JTSQUR) |
| `hires` | TEXT | JOLTS hires (JTSHIL) |
| `layoffs` | TEXT | JOLTS layoffs and discharges (JTSLDR) |
| `period` | TEXT | Reference period e.g. "Feb 2026" |

---

## 5. Backend Specification

### 5.1 Express API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/entries` | Return all job entries, ordered by date descending |
| `POST` | `/api/entries` | Save a new daily entry |
| `DELETE` | `/api/entries/:id` | Delete an entry by ID |
| `GET` | `/api/macro/latest` | Return the most recent row from `macro_data` |
| `POST` | `/api/macro/refresh` | Fetch latest JOLTS data from FRED and save to DB |

### 5.2 POST /api/entries — Request Body

```json
{
  "date": "2026-04-24",
  "platform": "LinkedIn",
  "keywords": "Data Analyst Alert",
  "location": "San Francisco Bay Area",
  "new_job_opening_amount": 42
}
```

### 5.3 FRED API Integration

- **Base URL:** `https://api.stlouisfed.org/fred/series/observations`
- **API Key:** Free — register at fred.stlouisfed.org
- **Series to fetch:**

| Metric | FRED Series ID |
|---|---|
| Job openings | `JTSJOL` |
| Quit rate | `JTSQUR` |
| Hires | `JTSHIL` |
| Layoffs & discharges | `JTSLDR` |

- **Triggered by:** User clicking "Refresh JOLTS data" button in the UI
- **Frequency:** Once a month when BLS publishes new data

---

## 6. Frontend Specification

### 6.1 Page Layout

```
┌─────────────────────────────────────┐
│  Header: Job Market Demand Tracker  │
├─────────────────────────────────────┤
│  MACRO SECTION                      │
│  [JOLTS KPI cards x4]               │
│  [Refresh JOLTS button]             │
├─────────────────────────────────────┤
│  MICRO SECTION                      │
│  [KPI summary cards x4]             │
│  [Input form]                       │
│  [Line chart]                       │
│  [Data table]                       │
└─────────────────────────────────────┘
```

### 6.2 Macro Section

- Fetches from `GET /api/macro/latest` on page load
- 4 KPI cards: Job openings, Quit rate, Hires, Layoffs & discharges
- Quit rate card shows interpretation: High = confident market, Low = cautious market
- Shows reference period and data source label "FRED — BLS JOLTS"
- "Refresh JOLTS data" button calls `POST /api/macro/refresh`

### 6.3 Micro Section

#### KPI Summary Cards

| Card | Calculation |
|---|---|
| Avg daily openings | Average of `new_job_opening_amount` across all entries |
| Market status | Active (>=50/day), Normal (10-49/day), Harsh (<10/day) |
| Days tracked | Total count of entries |
| Peak openings | Max `new_job_opening_amount` |

#### Input Form

| Field | Type | Notes |
|---|---|---|
| Date | Date picker | Defaults to today |
| Alert | Dropdown | "Data Analyst Alert" or "Data Scientist Alert" |
| New job opening amount | Number input | Positive integer only |

- Platform and location auto-filled based on alert selection (both LinkedIn, SF Bay Area)
- "Save entry" button calls `POST /api/entries`
- Show success confirmation after save, refresh table and KPIs

#### Line Chart (Recharts)

- X axis: Date
- Y axis: New job opening amount
- Two lines: Data Analyst Alert + Data Scientist Alert (different colors)
- Legend + hover tooltip showing date and count
- Placeholder message if fewer than 2 data points: "Add more entries to see the trend"

#### Data Table

| Column | Source |
|---|---|
| Date | `date` |
| Platform | `platform` |
| Keywords | `keywords` |
| Location | `location` |
| New job opening amount | `new_job_opening_amount` |
| (delete button) | DELETE /api/entries/:id |

- Sorted by date descending
- Filter by alert (dropdown) and date range (from/to date pickers)

---

## 7. Alert Configuration Reference

| Field | Data Analyst Alert | Data Scientist Alert |
|---|---|---|
| Keywords | 資料分析師, 營運分析師, Analyst Specialist, 分析師 | 資料科學家, 機器學習工程師, Artificial Intelligence Researcher, Machine Learning Researcher |
| Location | San Francisco Bay Area | San Francisco Bay Area |
| Platform | LinkedIn | LinkedIn |
| Experience | Internship, Entry level | Internship, Entry level |
| Work type | On-site, Hybrid | On-site, Hybrid |
| Date posted | Past 24 hours | Past 24 hours |

---

## 8. Environment Variables (.env)

```
FRED_API_KEY=your_fred_api_key
PORT=3001
```

---

## 9. Setup Instructions for Claude Code

1. Scaffold full project structure from Section 3
2. Install dependencies:
   ```bash
   npm install express better-sqlite3 axios dotenv cors
   cd client && npm install react react-dom recharts
   npm install -D vite @vitejs/plugin-react
   ```
3. Auto-create SQLite DB with schema from Section 4 on first server run
4. Build Express server with all endpoints from Section 5.1
5. Implement FRED API fetch in `server/fred.js`
6. Configure Vite proxy in `client/vite.config.js`:
   ```js
   server: { proxy: { '/api': 'http://localhost:3001' } }
   ```
7. Build all React components from Section 6
8. Write README.md with:
   - How to get free FRED API key at fred.stlouisfed.org
   - How to populate .env
   - How to run:
     Terminal 1: node server/index.js
     Terminal 2: cd client && npm run dev
   - Open http://localhost:5173

---

## 10. User Daily Workflow

1. Search LinkedIn for Data Analyst Alert → note the total job count
2. Search LinkedIn for Data Scientist Alert → note the total job count
3. Open tracker at http://localhost:5173
4. Enter count for each alert → Save (twice)
5. Chart and KPIs update automatically

---

## 11. Out of Scope

- Automated LinkedIn scraping
- Gmail API integration
- Scheduled cron jobs
- Cloud deployment
- User authentication
- Mobile app
