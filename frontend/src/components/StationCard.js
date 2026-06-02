import React from 'react';
import './StationCard.css';

function delayLabel(minutes, canceled) {
  if (canceled) return { text: 'CANCELED', cls: 'delay-canceled' };
  if (minutes === 0) return { text: 'On time', cls: 'delay-ok' };
  if (minutes <= 5) return { text: `+${minutes} min`, cls: 'delay-minor' };
  if (minutes <= 15) return { text: `+${minutes} min`, cls: 'delay-moderate' };
  return { text: `+${minutes} min`, cls: 'delay-severe' };
}

function StationCard({ station }) {
  return (
    <div className="station-card">
      <div className="station-header">
        <div className="station-name">
          <span className="station-icon">📍</span>
          <h2>{station.stationName}</h2>
        </div>
        <span className="departure-count">
          {station.departures.length} departure{station.departures.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="departures-table-wrapper">
        <table className="departures-table">
          <thead>
            <tr>
              <th>Train</th>
              <th>Destination</th>
              <th>Scheduled</th>
              <th>Platform</th>
              <th>Delay</th>
            </tr>
          </thead>
          <tbody>
            {station.departures.map((dep, i) => {
              const delay = delayLabel(dep.delayMinutes, dep.canceled);
              return (
                <tr key={i} className={dep.canceled ? 'row-canceled' : ''}>
                  <td className="cell-train">
                    <span className="train-badge">{dep.trainNumber}</span>
                  </td>
                  <td className="cell-dest">{dep.destination}</td>
                  <td className="cell-time">{dep.scheduledTimeLocal}</td>
                  <td className="cell-platform">
                    <span className="platform-badge">{dep.platform}</span>
                  </td>
                  <td className="cell-delay">
                    <span className={`delay-badge ${delay.cls}`}>{delay.text}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default StationCard;
