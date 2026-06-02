const express = require('express');
const { searchStations, getDepartures } = require('../services/irailService');

const router = express.Router();

/**
 * GET /departures?q=<query>
 *
 * Response shape (success, 200):
 * {
 *   "query": "Bru",
 *   "windowMinutes": 15,
 *   "timestamp": "2025-01-01T12:00:00.000Z",
 *   "results": [
 *     {
 *       "stationId": "BE.NMBS.008891009",
 *       "stationName": "Brussel-Centraal",
 *       "departures": [
 *         {
 *           "trainNumber": "IC1234",
 *           "destination": "Antwerpen-Centraal",
 *           "scheduledTime": "2025-01-01T12:05:00.000Z",
 *           "scheduledTimeLocal": "13:05",
 *           "delayMinutes": 3,
 *           "platform": "5",
 *           "canceled": false
 *         }
 *       ]
 *     }
 *   ]
 * }
 *
 * Error response (400):
 * { "error": "QUERY_TOO_SHORT", "message": "Query must be at least 3 characters.", "minLength": 3 }
 *
 * Error response (404):
 * { "error": "NO_STATIONS_FOUND", "message": "No stations found matching \"xyz\"." }
 *
 * Error response (500):
 * { "error": "UPSTREAM_ERROR", "message": "Failed to fetch data from iRail." }
 */
router.get('/', async (req, res) => {
  const q = (req.query.q || '').trim();

  // Input validation: minimum 3 characters
  if (q.length < 3) {
    return res.status(400).json({
      error: 'QUERY_TOO_SHORT',
      message: 'Query must be at least 3 characters.',
      minLength: 3,
      received: q.length,
    });
  }

  try {
    // 1. Find matching stations
    const stations = await searchStations(q);

    if (stations.length === 0) {
      return res.status(404).json({
        error: 'NO_STATIONS_FOUND',
        message: `No stations found matching "${q}".`,
      });
    }

    // 2. Fetch departures for all matching stations in parallel
    const departureResults = await Promise.allSettled(
      stations.map((station) => getDepartures(station.id))
    );

    // 3. Collect successful results
    const results = departureResults
      .filter((r) => r.status === 'fulfilled')
      .map((r) => r.value)
      .filter((r) => r.departures.length > 0); // only stations with upcoming departures

    return res.json({
      query: q,
      windowMinutes: 15,
      timestamp: new Date().toISOString(),
      totalStationsMatched: stations.length,
      totalStationsWithDepartures: results.length,
      results,
    });
  } catch (err) {
    console.error('Error fetching departures:', err.message);
    return res.status(500).json({
      error: 'UPSTREAM_ERROR',
      message: 'Failed to fetch data from iRail.',
    });
  }
});

module.exports = router;
