// src/App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Register from './Register';
import Login from './Login';
import Home from './Home';
import Hotel from './Hotel';
import Booking from './Booking';
import Contact from './Contact';
import Navbar from './Components/Navbar';


import EPaySuccess from './EPaySuccess';
import EPayFailure from './EPayFailure';
import AdminHotels from './AdminHotels';

const ProtectedRoute = ({ children }) => {
  const username = localStorage.getItem('username');
  return username ? children : <Navigate to="/login" />;
};

const App = () => (
  <BrowserRouter>
    <Navbar />
    <div style={{ marginTop: '60px' }}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/hotel" element={<ProtectedRoute><Hotel /></ProtectedRoute>} />
        <Route path="/bookings" element={<ProtectedRoute><Booking /></ProtectedRoute>} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/admin/hotels" element={<AdminHotels/>} />
      
        
        <Route path="/epay/success" element={<EPaySuccess />} />
        <Route path="/epay/failure" element={<EPayFailure />} />
        <Route path="*" element={<Login />} />
      </Routes>
    </div>
  </BrowserRouter>
);

export default App;