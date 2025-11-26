// src/AddRoom.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AddRoom.css";

const AddRoom = () => {
  const [room, setRoom] = useState({
    name: "",
    location: "",
    country: "",
    price: "",
    image: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const username = localStorage.getItem("username");

  // Optional: Restrict to specific admin user
  if (username !== "admin") {
    return (
      <div className="add-room-container">
        <h2>Access Denied</h2>
        <p>You must be logged in as <strong>admin</strong> to add rooms.</p>
        <button onClick={() => navigate("/login")} className="btn-primary">
          Login
        </button>
      </div>
    );
  }

  const handleChange = (e) => {
    setRoom({ ...room, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("http://localhost:5000/api/admin/add-room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(room),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("✅ Room added successfully!");
        setRoom({ name: "", location: "", country: "", price: "", image: "" });
        setTimeout(() => navigate("/hotel"), 1500);
      } else {
        setMessage(`❌ Error: ${data.message}`);
      }
    } catch (err) {
      setMessage("❌ Failed to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-room-container">
      <h1>Add New Hotel Room</h1>
      <p>Fill in the details to add a new room to the listing.</p>

      {message && <div className="alert">{message}</div>}

      <form onSubmit={handleSubmit} className="add-room-form">
        <label>
          Hotel Name:
          <input
            type="text"
            name="name"
            value={room.name}
            onChange={handleChange}
            placeholder="e.g., Grand Palace"
            required
          />
        </label>
        
          <label>
          Hotel Name:
          <input
            type="text"
            name="name"
            value={room.name}
            onChange={handleChange}
            placeholder="e.g., Grand Palace"
            required
          />
        </label>

        <label>
          Location:
          <input
            type="text"
            name="location"
            value={room.location}
            onChange={handleChange}
            placeholder="e.g., New York"
            required
          />
        </label>

        <label>
          Country:
          <input
            type="text"
            name="country"
            value={room.country}
            onChange={handleChange}
            placeholder="e.g., USA"
            required
          />
        </label>

        <label>
          Price per Night ($):
          <input
            type="number"
            name="price"
            value={room.price}
            onChange={handleChange}
            placeholder="e.g., 200"
            required
            min="1"
          />
        </label>

        <label>
          Image URL:
          <input
            type="url"
            name="image"
            value={room.image}
            onChange={handleChange}
            placeholder="https://example.com/hotel.jpg"
            required
          />
        </label>

        <button type="submit" disabled={loading}>
          {loading ? "Adding..." : "Add Room"}
        </button>
      </form>

      <button onClick={() => navigate(-1)} className="btn-back">
        ← Back
      </button>
    </div>
  );
};

export default AddRoom;