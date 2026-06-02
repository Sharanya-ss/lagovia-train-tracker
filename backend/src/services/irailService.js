const axios = require('axios');

const IRAIL_BASE = 'https://api.irail.be';
const DEPARTURE_WINDOW_MINUTES = 15;

/**
 * Search stations by name substring (case-insensitive).
 * Uses iRail /stations endpoint and filters client-side.
 */
async function searchStations(query) {
  const response = await axios.get(`${IRAIL_BASE}/stations/`, {
    params: { format: 'json', lang: 'en' },
    timeout: 8000,
  });

  const stations = response.data.station || [];
  const q = query.toLowerCase();

  // substring match + optional fuzzy match (bonus)
  return stations.filter((s) => {
    const name = (s.standardname || s.name || '').toLowerCase();
    return name.includes(q) || fuzzyMatch(name, q);
  });
}

/**
 * Simple fuzzy match: checks if all chars of query appear in order in name.
 * Catches typos like "Antverpen" → "antwerpen"
 */
function fuzzyMatch(name, query) {
  let qi = 0;
  for (let i = 0; i < name.length && qi < query.length; i++) {
    if (name[i] === query[qi]) qi++;
  }
  return qi === query.length;
}

/**
 * Fetch departures for a single station ID from iRail.
 * Returns departures in the next DEPARTURE_WINDOW_MINUTES minutes.
 */
async function getDepartures(stationId) {
  const response = await axios.get(`${IRAIL_BASE}/liveboard/`, {
    params: {
      id: stationId,
      format: 'json',
      lang: 'en',
      alerts: false,
    },
    timeout: 8000,
  });

  const liveboard = response.data;
  const departures = liveboard?.departures?.departure || [];
  const stationName = liveboard?.stationinfo?.standardname || liveboard?.station || '';

  const now = Math.floor(Date.now() / 1000);
  const windowEnd = now + DEPARTURE_WINDOW_MINUTES * 60;

  const filtered = departures.filter((dep) => {
    const scheduledTime = parseInt(dep.time, 10);
    return scheduledTime >= now && scheduledTime <= windowEnd;
  });

  return {
    stationId,
    stationName,
    departures: filtered.map((dep) => ({
      trainNumber: dep.vehicle ? dep.vehicle.replace(/.*?(\d+)$/, '$1') : dep.vehicleinfo?.shortname || 'N/A',
      destination: dep.stationinfo?.standardname || dep.station || 'Unknown',
      scheduledTime: new Date(parseInt(dep.time, 10) * 1000).toISOString(),
      scheduledTimeLocal: formatTime(parseInt(dep.time, 10)),
      delayMinutes: Math.round(parseInt(dep.delay || 0, 10) / 60),
      platform: dep.platform || '?',
      canceled: dep.canceled === '1',
    })),
  };
}

function formatTime(unixTimestamp) {
  return new Date(unixTimestamp * 1000).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Brussels',
  });
}

module.exports = { searchStations, getDepartures };
