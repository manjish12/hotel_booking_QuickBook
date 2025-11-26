import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Hotel.css";

const hotels = [
  {
    id: 1,
    name: "Grand Palace",
    location: "New York",
    country: "USA",
    price: 200,
    image:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: 2,
    name: "Sea View Resort",
    location: "Goa",
    country: "India",
    price: 120,
    image:
      "https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: 3,
    name: "Mountain Retreat",
    location: "Zurich",
    country: "Switzerland",
    price: 250,
    image:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=400&q=80",
  },
];

const Hotel = () => {
  const [alert, setAlert] = useState({ show: false, message: "" });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const navigate = useNavigate();
  const username = localStorage.getItem("username");

  const openBookingForm = (hotel) => {
    if (!username) {
      setAlert({ show: true, message: "Please login to book a hotel." });
      return;
    }
    setSelectedHotel(hotel);
    setCheckIn("");
    setCheckOut("");
  };

  const closeBookingForm = () => {
    setSelectedHotel(null);
    setCheckIn("");
    setCheckOut("");
  };

const handleBookNow = async (hotel) => {
  if (!username) {
    navigate('/login');
    return;
  }

  setBookingLoading(true);

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const newBooking = {
    id: Date.now(), // Simple unique ID
    username,
    room: hotel.name,
    location: `${hotel.location}, ${hotel.country}`,
    checkIn: today.toISOString().split('T')[0],
    checkOut: tomorrow.toISOString().split('T')[0],
    price: hotel.price,
    image: hotel.image.trim(),
    paid: false,
  };

  try {
    // Get existing bookings
    const saved = JSON.parse(localStorage.getItem(`bookings_${username}`)) || [];
    saved.push(newBooking);
    localStorage.setItem(`bookings_${username}`, JSON.stringify(saved));

    setAlert({ show: true, message: "✅ Booking created! Go to bookings to pay." });
    setTimeout(() => {
      setAlert({ show: false, message: "" });
      navigate('/bookings');
    }, 1500);
  } catch (err) {
    setAlert({ show: true, message: "Failed to save booking." });
  } finally {
    setBookingLoading(false);
  }
};

  const closeAlert = () => setAlert({ show: false, message: "" });

  return (
    <div className="hotel-container">
      {alert.show && (
        <div className="custom-alert">
          <span>{alert.message}</span>
          <button className="alert-close" onClick={closeAlert}>
            &times;
          </button>
        </div>
      )}

      <h1 className="hotel-title">Hotel Details</h1>

      <div
        className="hotel-list"
        style={{ display: "flex", gap: "24px", justifyContent: "center" }}
      >
        {hotels.map((hotel) => (
          <div className="hotel-card" key={hotel.id}>
            <img className="hotel-image" src={hotel.image} alt={hotel.name} />
            <div className="hotel-name">{hotel.name}</div>
            <div className="hotel-location">{hotel.location}</div>
            <div className="hotel-country">{hotel.country}</div>
            <div
              className="hotel-price"
              style={{ color: "#388e3c", fontWeight: 600 }}
            >
              ${hotel.price}/night
            </div>

            <button className="hotel-btn" onClick={() => openBookingForm(hotel)}>
              Book Now
            </button>
          </div>
        ))}
      </div>

      {/* Booking Modal / Form */}
      {selectedHotel && (
        <div className="booking-modal">
          <div className="booking-form">
            <h2>Book {selectedHotel.name}</h2>

            <label>
              Check-in Date:
              <input
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
              />
            </label>

            <label>
              Check-out Date:
              <input
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                min={checkIn || new Date().toISOString().split("T")[0]}
              />
            </label>

            <button
              className="hotel-btn"
              onClick={handleBookNow}
              disabled={bookingLoading}
            >
              {bookingLoading ? "Booking..." : "Confirm Booking"}
            </button>
            <button className="hotel-btn cancel-btn" onClick={closeBookingForm}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Hotel;
