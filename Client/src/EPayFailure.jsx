// src/EPayFailure.js
import React from 'react';
import { useNavigate } from 'react-router-dom';

const EPayFailure = () => {
  const navigate = useNavigate();

  return (
    <div style={{
      padding: '80px 20px',
      textAlign: 'center',
      fontFamily: 'Arial, sans-serif',
      maxWidth: '600px',
      margin: '0 auto'
    }}>
      <h1 style={{ color: '#f44336' }}>Failure!</h1>
      <p><strong>Something went wrong.</strong></p>
      <p>We apologize for the inconvenience.</p>
      <button
        onClick={() => navigate('/bookings')}
        style={{
          marginTop: '20px',
          padding: '10px 20px',
          background: '#1976d2',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
      >
        Try Again
      </button>
    </div>
  );
};

export default EPayFailure;