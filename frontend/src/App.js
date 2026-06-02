import React, { useState, useEffect, useRef } from 'react';
import SearchBar from './components/SearchBar';
import StationCard from './components/StationCard';
import ErrorMessage from './components/ErrorMessage';
import './App.css';

const API_BASE = process.env.REACT_APP_API_URL || '';

function App() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    if (query.length === 0) {
      setResults(null);
      setError(null);
      return;
    }

    if (query.length < 3) {
      setError({ type: 'info', message: 'Type at least 3 characters to search.' });
      setResults(null);
      return;
    }

    // Debounce: wait 400ms after user stops typing
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchDepartures(query);
    }, 400);

    return () => clearTimeout(debounceRef.current);
  }, [query]);

  async function fetchDepartures(q) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/departures?q=${encodeURIComponent(q)}`);
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 400) {
          setError({ type: 'warning', message: data.message });
        } else if (res.status === 404) {
          setError({ type: 'info', message: `No stations found matching "${q}".` });
        } else {
          setError({ type: 'error', message: 'Failed to fetch train data. Please try again.' });
        }
        setResults(null);
      } else {
        setResults(data);
        setLastUpdated(new Date());
      }
    } catch (err) {
      setError({ type: 'error', message: 'Cannot connect to server. Is the backend running?' });
      setResults(null);
    } finally {
      setLoading(false);
    }
  }

  const handleRefresh = () => {
    if (query.length >= 3) fetchDepartures(query);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="logo">
            <span className="logo-icon">🚆</span>
            <div>
              <h1>Lagovia Train Tracker</h1>
              <p className="tagline">The trains are late. At least now you know by how much.</p>
            </div>
          </div>
        </div>
      </header>

      <main className="app-main">
        <SearchBar query={query} onChange={setQuery} loading={loading} />

        {lastUpdated && results && (
          <div className="status-bar">
            <span className="status-text">
              Next 15 minutes · Updated {lastUpdated.toLocaleTimeString()}
            </span>
            <button className="refresh-btn" onClick={handleRefresh} disabled={loading}>
              {loading ? '⟳ Refreshing...' : '⟳ Refresh'}
            </button>
          </div>
        )}

        {error && <ErrorMessage error={error} />}

        {results && !error && (
          <>
            {results.results.length === 0 ? (
              <div className="no-departures">
                <span className="no-dep-icon">🕐</span>
                <p>No departures in the next 15 minutes from stations matching <strong>"{results.query}"</strong>.</p>
                <p className="hint">{results.totalStationsMatched} station(s) found, but no upcoming trains.</p>
              </div>
            ) : (
              <div className="stations-list">
                {results.results.map((station) => (
                  <StationCard key={station.stationId} station={station} />
                ))}
              </div>
            )}
          </>
        )}

        {!query && (
          <div className="welcome">
            <div className="welcome-card">
              <h2>Search for a station</h2>
              <p>Type a station name (e.g. <strong>Bru</strong>, <strong>Gent</strong>, <strong>Antw</strong>) to see upcoming departures.</p>
              <div className="examples">
                {['Bru', 'Gent', 'Liège', 'Antw', 'Aac'].map((ex) => (
                  <button key={ex} className="example-chip" onClick={() => setQuery(ex)}>
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
