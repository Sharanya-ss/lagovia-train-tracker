import React from 'react';
import './SearchBar.css';

function SearchBar({ query, onChange, loading }) {
  return (
    <div className="search-container">
      <div className="search-wrapper">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          className="search-input"
          placeholder="Search station (e.g. Bru, Gent, Antw)..."
          value={query}
          onChange={(e) => onChange(e.target.value)}
          autoFocus
        />
        {loading && <span className="search-spinner">⟳</span>}
        {query && !loading && (
          <button className="search-clear" onClick={() => onChange('')}>✕</button>
        )}
      </div>
      {query.length > 0 && query.length < 3 && (
        <p className="search-hint">{3 - query.length} more character(s) needed</p>
      )}
    </div>
  );
}

export default SearchBar;
