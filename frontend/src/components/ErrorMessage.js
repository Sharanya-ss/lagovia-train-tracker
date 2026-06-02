import React from 'react';
import './ErrorMessage.css';

const icons = { error: '❌', warning: '⚠️', info: 'ℹ️' };
const colors = { error: 'error', warning: 'warning', info: 'info' };

function ErrorMessage({ error }) {
  return (
    <div className={`error-msg error-msg--${colors[error.type] || 'info'}`}>
      <span>{icons[error.type] || 'ℹ️'}</span>
      <span>{error.message}</span>
    </div>
  );
}

export default ErrorMessage;
