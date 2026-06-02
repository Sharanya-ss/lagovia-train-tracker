# 🚆 Lagovia Train Tracker

> The trains are late. At least now you know by how much.

A fullstack web application that shows real-time train departures (next 15 minutes) for Belgian stations, powered by the [iRail API](https://docs.irail.be/).

---

## Tech Stack

| Layer    | Choice         | Why |
|----------|---------------|-----|
| Backend  | Node.js + Express | Lightweight, fast for proxying/aggregating API calls |
| Frontend | React (CRA)   | Required by brief; component model fits the grouped-by-station UI |
| HTTP     | Axios (backend), fetch (frontend) | Axios provides cleaner timeout + error handling server-side |

---

## Project Structure

```
lagovia-train-tracker/
├── backend/
│   ├── src/
│   │   ├── index.js              # Express app entry point
│   │   ├── routes/departures.js  # GET /departures route
│   │   └── services/irailService.js # iRail API calls & filtering
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── public/index.html
    ├── src/
    │   ├── App.js / App.css
    │   ├── index.js / index.css
    │   └── components/
    │       ├── SearchBar.js/css
    │       ├── StationCard.js/css
    │       └── ErrorMessage.js/css
    └── package.json
```

---

## How to Run Locally

### Prerequisites
- Node.js >= 18
- npm >= 9

### 1. Clone the repo

```bash
git clone https://github.com/Sharanya-ss/lagovia-train-tracker.git
cd lagovia-train-tracker
```

### 2. Start the backend

```bash
cd backend
npm install
npm run dev        # or: npm start
# Runs on http://localhost:3001
```

### 3. Start the frontend (new terminal)

```bash
cd frontend
npm install
npm start
# Opens http://localhost:3000
```

The frontend `package.json` has `"proxy": "http://localhost:3001"` so API calls are automatically forwarded.

---

## API Documentation

### `GET /departures?q=<query>`

Returns upcoming departures (next 15 minutes) from all stations whose name contains `<query>`.

#### Input validation

| Condition | HTTP Status | Error code |
|-----------|-------------|------------|
| `q` < 3 chars | 400 | `QUERY_TOO_SHORT` |
| No matching stations | 404 | `NO_STATIONS_FOUND` |
| iRail unavailable | 500 | `UPSTREAM_ERROR` |

#### Success response (200)

```json
{
  "query": "Bru",
  "windowMinutes": 15,
  "timestamp": "2025-01-01T12:00:00.000Z",
  "totalStationsMatched": 4,
  "totalStationsWithDepartures": 2,
  "results": [
    {
      "stationId": "BE.NMBS.008891009",
      "stationName": "Brussel-Centraal",
      "departures": [
        {
          "trainNumber": "1234",
          "destination": "Antwerpen-Centraal",
          "scheduledTime": "2025-01-01T12:05:00.000Z",
          "scheduledTimeLocal": "13:05",
          "delayMinutes": 3,
          "platform": "5",
          "canceled": false
        }
      ]
    }
  ]
}
```

#### Error response (400)

```json
{
  "error": "QUERY_TOO_SHORT",
  "message": "Query must be at least 3 characters.",
  "minLength": 3,
  "received": 2
}
```

---

## Decisions & Trade-offs

### Fuzzy search (bonus implemented)
In addition to substring matching, a simple sequential character match catches common typos like `"Antverpen"` → `"Antwerpen-Centraal"`. It's intentionally lightweight — no external library — to avoid false positives.

### Parallel station fetching
All matching stations are fetched concurrently via `Promise.allSettled`. If one station's liveboard fails, the rest still return. Failed stations are silently dropped (a trade-off: could instead include partial error info per station).

### 15-minute window filtering
Done server-side by comparing Unix timestamps. iRail returns up to 50 departures per liveboard; we filter to only those with `scheduledTime` within `[now, now + 15 min]`.

### No authentication
iRail is a public, no-auth API. No API keys needed.

### Known limitations
- iRail only covers Belgian rail (NMBS/SNCB). Queries for non-Belgian stations return no results.
- If many stations match a short query (e.g. "a"), the app fires many parallel requests — could add a station-result cap.
- No real-time WebSocket updates; user must manually refresh or re-type.
- CRA (Create React App) is deprecated upstream; Vite would be the modern choice, but CRA was used per brief's React requirement for compatibility.

---

## Time Spent

| Phase | Time |
|-------|------|
| Understanding iRail API & data shape | 30 min |
| Backend (routes, service, filtering logic) | 1.5 hr |
| React frontend (components, styling) | 2 hr |
| README, AI usage report, cleanup | 30 min |
| **Total** | **~4.5 hrs** |

---

## AI Usage

See [AI_USAGE.md](./AI_USAGE.md)
