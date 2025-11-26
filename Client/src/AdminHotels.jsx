// src/AdminHotels.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminHotels.css";

const AdminHotels = () => {
  const [hotels, setHotels] = useState([]);
  const [form, setForm] = useState({
    name: "",
    location: "",
    country: "",
    price: "",
    image: "",
  });
  const [isModalOpen, setIsModalOpen] = useState(false); // Modal visibility
  const navigate = useNavigate();

  // Fetch hotels
  useEffect(() => {
    const fetchHotels = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/hotels");
        const data = await res.json();
        setHotels(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to fetch hotels:", err);
        setHotels([]);
      }
    };
    fetchHotels();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch("http://localhost:5000/api/hotels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const res = await fetch("http://localhost:5000/api/hotels");
      const data = await res.json();
      setHotels(Array.isArray(data) ? data : []);
      setForm({ name: "", location: "", country: "", price: "", image: "" });
      setIsModalOpen(false); // Close modal
    } catch (err) {
      console.error("Failed to add hotel:", err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this hotel?")) return;
    try {
      await fetch(`http://localhost:5000/api/hotels/${id}`, { method: "DELETE" });
      setHotels(hotels.filter((h) => h.id !== id));
    } catch (err) {
      console.error("Failed to delete hotel:", err);
    }
  };

  return (
    <div className="admin-container">
      <h2 className="admin-title">Manage Hotels</h2>

      {/* Add Hotel Button (Opens Modal) */}
      <button
        className="admin-back-btn"
        style={{ background: "#1976d2", marginTop: "16px" }}
        onClick={() => setIsModalOpen(true)}
      >
        + Add Hotel
      </button>

      {/* Scrollable Hotel List */}
      <div className="admin-hotel-list">
        {hotels.length === 0 ? (
          <p style={{ gridColumn: "1 / -1", textAlign: "center", color: "#666" }}>
            No hotels found. Click "Add Hotel" to create one.
          </p>
        ) : (
          hotels.map((hotel) => (
            <div key={hotel.id} className="admin-hotel-card">
              <img
                src={hotel.image}
                alt={hotel.name}
                className="admin-hotel-image"
              />
              <h3 className="admin-hotel-name">{hotel.name}</h3>
              <p className="admin-hotel-location">
                {hotel.location}, {hotel.country}
              </p>
              <p className="admin-hotel-price">Rs {hotel.price}/night</p>
              <button
                className="admin-delete-btn"
                onClick={() => handleDelete(hotel.id)}
              >
                Remove
              </button>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            {/* Title Bar */}
            <div className="modal-titlebar">
              <div className="title">🛠️ Add New Hotel</div>
              <div className="controls">
                <button className="btn-minimize">●</button>
                <button className="btn-maximize">●</button>
                <button className="btn-close" onClick={() => setIsModalOpen(false)}>
                  ×
                </button>
              </div>
            </div>

            {/* Body */}
            <form onSubmit={handleSubmit} className="modal-body">
              <input
                name="name"
                placeholder="Hotel Name"
                value={form.name}
                onChange={handleChange}
                required
                autoFocus
              />
              <input
                name="location"
                placeholder="Location"
                value={form.location}
                onChange={handleChange}
                required
              />
              <input
                name="country"
                placeholder="Country"
                value={form.country}
                onChange={handleChange}
                required
              />
              <input
                name="price"
                type="number"
                placeholder="Price (Rs)"
                value={form.price}
                onChange={handleChange}
                required
              />
              <input
                name="image"
                placeholder="Image URL"
                value={form.image}
                onChange={handleChange}
                required
              />

              {/* Footer */}
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-save">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminHotels;