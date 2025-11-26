import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // Add this import
import './Login.css';

const Login = () => {
  const [form, setForm] = useState({ username: '', password: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate(); // Add this

  const handleChange = e => {
    setForm({ ...form, [e.target.id.toLowerCase()]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setMessage('');
    try {
      const res = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      setMessage(data.message);
      if (res.ok) {
        // Save username in localStorage for later use (e.g., bookings)
        localStorage.setItem('username', form.username);
        navigate('/hotel'); // Redirect to hotel page
      }
    } catch (err) {
      setMessage('Login failed.');
    }
  };

  return (
    <form className='login-form' onSubmit={handleSubmit}>
      <h1>Log Into QuickBook.com</h1>
      <label htmlFor="Username">Username: </label>
      <input type="text" id='Username' placeholder='Username' required value={form.username} onChange={handleChange} />
      <label htmlFor="Password">Password: </label>
      <input type="password" id='Password' placeholder='Password' required value={form.password} onChange={handleChange} />
      <button className='btn-submit'>Login</button>
      {message && <p>{message}</p>}
      <p>Don't have an account? <a href="/register">Register</a></p>
    </form>
  );
};

export default Login;