require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db');
const webhookRoutes = require('./routes/webhook');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Stripe
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Routes
app.use('/api', webhookRoutes);

// Create tables if not exist
db.run(`CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)`);

db.run(`CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL,
  room TEXT NOT NULL,
  checkIn TEXT NOT NULL,
  checkOut TEXT NOT NULL,
  price INTEGER NOT NULL,
  image TEXT,
  paid INTEGER DEFAULT 0
)`);

// Register
app.post('/api/register', (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) return res.status(400).json({ message: 'All fields required.' });

  db.run(
    `INSERT INTO users (username, email, password) VALUES (?, ?, ?)`,
    [username, email, password],
    function (err) {
      if (err) {
        if (err.message.includes('UNIQUE')) return res.status(400).json({ message: 'Username or email taken.' });
        return res.status(500).json({ message: 'DB error.' });
      }
      res.status(201).json({ message: 'Registered!' });
    }
  );
});

// Login
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'All fields required.' });

  db.get(`SELECT * FROM users WHERE username = ? AND password = ?`, [username, password], (err, row) => {
    if (err) return res.status(500).json({ message: 'DB error.' });
    if (!row) return res.status(401).json({ message: 'Invalid credentials.' });
    res.json({ message: 'Login successful!', username: row.username });
  });
});

// Create booking
app.post('/api/bookings', (req, res) => {
  const { username, room, checkIn, checkOut, price, image } = req.body;
  if (!username || !room || !checkIn || !checkOut || price == null) return res.status(400).json({ message: 'All fields required.' });

  db.run(
    `INSERT INTO bookings (username, room, checkIn, checkOut, price, image, paid) VALUES (?, ?, ?, ?, ?, ?, 0)`,
    [username, room, checkIn, checkOut, price, image],
    function (err) {
      if (err) return res.status(500).json({ message: 'DB error.' });
      res.status(201).json({ message: 'Booking created!' });
    }
  );
});

// Get bookings
app.get('/api/bookings', (req, res) => {
  const { username } = req.query;
  db.all('SELECT * FROM bookings WHERE username = ?', [username], (err, rows) => {
    if (err) return res.status(500).json({ message: 'DB error.' });
    res.json(rows || []);
  });
});

// Delete booking
app.delete('/api/bookings/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM bookings WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ message: 'Delete failed.' });
    if (this.changes === 0) return res.status(404).json({ message: 'Not found.' });
    res.json({ message: 'Cancelled.' });
  });
});

// Delete account
app.delete('/api/delete-account', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'Username and password required.' });

  db.get(`SELECT * FROM users WHERE username = ? AND password = ?`, [username, password], (err, row) => {
    if (err) return res.status(500).json({ message: 'DB error.' });
    if (!row) return res.status(401).json({ message: 'Invalid credentials.' });

    db.run(`DELETE FROM users WHERE username = ?`, [username], () => {
      db.run(`DELETE FROM bookings WHERE username = ?`, [username], () => {
        res.json({ message: 'Account deleted.' });
      });
    });
  });
});

// Stripe checkout session
app.post('/api/create-checkout-session', async (req, res) => {
  const { bookingId, room, price, username } = req.body;
  if (!bookingId || !room || !price || !username) return res.status(400).json({ error: 'Missing fields.' });

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: { name: `${room} Booking` },
            unit_amount: Math.round(price * 100),
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.FRONTEND_URL}/booking?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/bookings`,
      metadata: { bookingId, username },
    });

    res.json({ id: session.id });
  } catch (err) {
    console.error('Stripe error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// Route to check payment status by session_id
app.get('/api/checkout-session/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const session = await stripe.checkout.sessions.retrieve(id);
    res.json({ paid: session.payment_status === 'paid' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
