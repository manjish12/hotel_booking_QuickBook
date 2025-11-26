// src/Hotel.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Hotel.css";

const Hotel = () => {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ show: false, message: "" });
  const [bookingLoading, setBookingLoading] = useState(false);
  const navigate = useNavigate();
  const username = localStorage.getItem("username");

  // Fetch hotels from backend
  useEffect(() => {
    const fetchHotels = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/hotels");
        const data = await res.json();
        setHotels(data);
      } catch (err) {
        setAlert({ show: true, message: "Could not load hotels." });
      } finally {
        setLoading(false);
      }
    };
    fetchHotels();
  }, []);

  const closeAlert = () => setAlert({ show: false, message: "" });

  const handleBookNow = async (hotel) => {
    if (!username) {
      navigate("/login");
      return;
    }

    setBookingLoading(true);

    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const bookingData = {
      username,
      room: hotel.name,
      checkIn: today.toISOString().split("T")[0],
      checkOut: tomorrow.toISOString().split("T")[0],
      price: hotel.price,
      image: hotel.image,
    };

    try {
      const res = await fetch("http://localhost:5000/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingData),
      });

      if (res.ok) {
        setAlert({ show: true, message: "Booking successful! Redirecting..." });
        setTimeout(() => {
          setAlert({ show: false, message: "" });
          navigate("/bookings");
        }, 1200);
      } else {
        const data = await res.json();
        setAlert({ show: true, message: data.message || "Booking failed!" });
      }
    } catch (err) {
      setAlert({ show: true, message: "Booking failed!" });
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="hotel-container">
      {alert.show && (
        <div
          style={{
            position: "fixed",
            top: "20px",
            left: "50%",
            transform: "translateX(-50%)",
            backgroundColor: "#388e3c",
            color: "white",
            padding: "12px 24px",
            borderRadius: "6px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
            zIndex: 1000,
            textAlign: "center",
          }}
        >
          {alert.message}
          <button
            onClick={closeAlert}
            style={{
              background: "none",
              border: "none",
              color: "white",
              fontSize: "18px",
              cursor: "pointer",
              marginLeft: "10px",
            }}
          >
            &times;
          </button>
        </div>
      )}

      <div style={{ marginTop: "60px", padding: "20px" }}>
        <h1 className="hotel-title">Available Hotels</h1>

        {loading ? (
          <p>Loading hotels...</p>
        ) : (
          <div
            className="hotel-list"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "24px",
              justifyContent: "center",
            }}
          >
            {hotels.map((hotel) => (
              <div
                key={hotel.id}
                className="hotel-card"
                style={{
                  border: "1px solid #ddd",
                  borderRadius: "10px",
                  overflow: "hidden",
                  width: "280px",
                  backgroundColor: "#fff",
                  boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
                }}
              >
                <img
                  src={hotel.image}
                  alt={hotel.name}
                  style={{
                    width: "100%",
                    height: "180px",
                    objectFit: "cover",
                  }}
                />
                <div style={{ padding: "16px" }}>
                  <h3 style={{ margin: "0 0 8px 0" }}>{hotel.name}</h3>
                  <p>{hotel.location}, {hotel.country}</p>
                  <p><strong>Rs {hotel.price}/night</strong></p>

                  <button
                    onClick={() => handleBookNow(hotel)}
                    disabled={bookingLoading}
                    style={{
                      marginTop: "10px",
                      padding: "10px",
                      background: "#1976d2",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                      width: "100%",
                    }}
                  >
                    {bookingLoading ? "Booking..." : "Book Now"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Hotel;