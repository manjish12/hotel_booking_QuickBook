import React, { useState } from 'react'
import './Contact.css'
import { useNavigate } from 'react-router-dom'

const Contact = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    message: ''
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.id]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Thank you, ${form.name}! Your message has been sent.`);
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="contact-container">
      <h1 className="contact-title">Contact Us</h1>
      <p className="contact-subtitle">We'd love to hear from you!</p>
      <form className="contact-form" onSubmit={handleSubmit}>
        <input
          type="text"
          id="name"
          placeholder="Your Name"
          className="contact-input"
          required
          value={form.name}
          onChange={handleChange}
        />
        <input
          type="email"
          id="email"
          placeholder="Your Email"
          className="contact-input"
          required
          value={form.email}
          onChange={handleChange}
        />
        <textarea
          placeholder="Your Message"
          id="message"
          className="contact-textarea"
          required
          value={form.message}
          onChange={handleChange}
        ></textarea>
        <button type="submit" className="contact-btn">Send Message</button>
      </form>
    </div>
  )
}

export default Contact