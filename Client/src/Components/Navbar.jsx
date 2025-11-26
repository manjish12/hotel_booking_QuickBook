// src/Components/Navbar.jsx
import React, { useState } from 'react';
import { FaUser, FaHeart } from "react-icons/fa";
import { MdLocalHotel } from "react-icons/md";
import { Link, useNavigate } from "react-router-dom";
import DeleteAccount from "./DeleteAccount";
import './Navbar.css';

const Navbar = () => {
  const username = localStorage.getItem('username');
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('username');
    setProfileOpen(false);
    navigate('/login');
  };

  const handleProfileClick = () => {
    setProfileOpen((prev) => !prev);
  };

  return (
    <nav className="navbar">
      <div className='Logo'>QuickBook.com</div>
      <div className='Links'>
        {!username && <Link to="/home">Home</Link>}
        <Link to="/hotel">Hotels</Link>
        <Link to="/contact">Contact</Link>
         {username === 'admin' && (
          <Link to="/admin/hotels" >Admin
          </Link>
        )}
        

      </div>
      <div className="icons">
       

        {/* Bookings Icon */}
        <Link to="/bookings" className="booking-icon" style={{ marginRight: '16px' }}>
          <MdLocalHotel size={24} />
        </Link>

        {/* Admin Link – Only if username is "admin" */}
       

        {/* Profile Dropdown */}
        {username ? (
          <div className="profile-dropdown" style={{ position: "relative", display: "inline-block" }}>
            <FaUser size={24} style={{ cursor: "pointer" }} onClick={handleProfileClick} />
            {profileOpen && (
              <div
                className="dropdown-content"
                style={{
                  position: "absolute",
                  right: 0,
                  top: "2.2rem",
                  background: "#fff",
                  color: "#222",
                  borderRadius: "6px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                  minWidth: "160px",
                  zIndex: 10,
                  padding: "12px 16px"
                }}
              >
                <div style={{ marginBottom: "10px" }}>Hi, <b>{username}</b></div>
                <button
                  onClick={handleLogout}
                  style={{
                    background: "#ff5252",
                    color: "#fff",
                    border: "none",
                    padding: "6px 14px",
                    borderRadius: "4px",
                    cursor: "pointer",
                    width: "100%"
                  }}
                >
                  Logout
                </button>
                <DeleteAccount onClose={() => setProfileOpen(false)} />
              </div>
            )}
          </div>
        ) : (
          <Link to="/login">
            <FaUser size={24} />
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;