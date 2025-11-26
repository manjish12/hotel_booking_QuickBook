// src/EPaySuccess.js
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const EPaySuccess = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Show success message
    alert("✅ Payment successful! Your booking is confirmed.");

    // Get booking from localStorage or use fallback
    const bookingId = localStorage.getItem('currentBookingId');
    const username = localStorage.getItem('username');

    if (bookingId && username) {
      // Update booking status in "database" (simulated via localStorage or backend)
      fetch(`http://localhost:5000/api/epay/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId, username })
      }).then(() => {
        console.log(`✅ Booking ${bookingId} marked as paid.`);
      });
    }

    // Redirect to bookings
    const timer = setTimeout(() => {
      navigate('/bookings');
    }, 1500);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div style={{
      padding: '80px 20px',
      textAlign: 'center',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1>Success!</h1>
      <p><strong>Your action was successful.</strong></p>
      <p>Thank you for using our service.</p>
    </div>
  );
};

export default EPaySuccess;