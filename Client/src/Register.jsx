import React, { useState } from 'react';
import './Register.css';

const Register = () => {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [message, setMessage] = useState('');

  const handleChange = e => {
    setForm({ ...form, [e.target.id.toLowerCase()]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setMessage('');
    try {
      const res = await fetch('http://localhost:5000/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      setMessage(data.message);
    } catch (err) {
      setMessage('Registration failed.');
    }
  };

  return (
    <form className='register-form' onSubmit={handleSubmit}>
      <h1>Welcome to the Registration Page</h1>
      <label htmlFor="Username">Username: </label>
      <input type="text" id='Username' placeholder='Username' required value={form.username} onChange={handleChange} />
      <label htmlFor="Email">Email: </label>
      <input type="email" id='Email' placeholder='Email' required value={form.email} onChange={handleChange} />
      <label htmlFor="Password">Password: </label>
      <input type="password" id='Password' placeholder='Password' required value={form.password} onChange={handleChange} />
      <button className='btn-submit'>Register</button>
      {message && <p>{message}</p>}
      <p>Already have an account? <a href="/login">Login</a></p>
    </form>
  );
};

export default Register;