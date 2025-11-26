require('dotenv').config();

console.log('🔐 STRIPE_SECRET_KEY:', process.env.STRIPE_SECRET_KEY ? 'Loaded' : 'Missing');
console.log('🔐 EPAY_SECRET_KEY:', process.env.EPAY_SECRET_KEY ? 'Loaded' : 'Missing');

if (!process.env.STRIPE_SECRET_KEY) {
  console.error('🚨 Error: STRIPE_SECRET_KEY missing in .env');
  process.exit(1);
}

const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// === DATABASE ===
// In server.js – Update table creation
db.run(`CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role TEXT DEFAULT 'user'  -- 'user' or 'admin'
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
// === CREATE TABLE: hotels ===
db.run(`CREATE TABLE IF NOT EXISTS hotels (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  country TEXT NOT NULL,
  price INTEGER NOT NULL,
  image TEXT NOT NULL
)`);


// === SEED: Add dummy hotels only once (optional) ===
db.get("SELECT COUNT(*) as count FROM hotels", (err, row) => {
  if (err) return;
  if (row.count === 0) {
    const stmt = db.prepare(`
      INSERT INTO hotels (name, location, country, price, image) VALUES (?, ?, ?, ?, ?)
    `);
    stmt.run("Grand Palace", "New York", "USA", 200, "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80");
    stmt.run("Sea View Resort", "Goa", "India", 120, "https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=400&q=80");
    stmt.run("Mountain Retreat", "Zurich", "Switzerland", 250, "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=400&q=80");
    stmt.finalize();
    console.log("✅ Seeded default hotels");
  }
});

// === GET: All Hotels ===
app.get('/api/hotels', (req, res) => {
  db.all('SELECT * FROM hotels', (err, rows) => {
    if (err) {
      return res.status(500).json({ message: 'Database error.' });
    }
    res.json(rows || []);
  });
});

// === POST: Add New Hotel (Admin) ===
app.post('/api/hotels', (req, res) => {
  const { name, location, country, price, image } = req.body;
  if (!name || !location || !country || !price || !image) {
    return res.status(400).json({ message: 'All fields are required.' });
  }

  db.run(
    `INSERT INTO hotels (name, location, country, price, image) VALUES (?, ?, ?, ?, ?)`,
    [name, location, country, price, image],
    function (err) {
      if (err) {
        return res.status(500).json({ message: 'Database error.' });
      }
      res.status(201).json({ message: 'Hotel added!', id: this.lastID });
    }
  );
});

// === DELETE: Remove Hotel ===
app.delete('/api/hotels/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM hotels WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ message: 'Delete failed.' });
    if (this.changes === 0) return res.status(404).json({ message: 'Hotel not found.' });
    res.json({ message: 'Hotel removed.' });
  });
});

// === AUTH ===
app.post('/api/register', (req, res) => {
  const { username, email, password } = req.body;
  db.run(`INSERT INTO users (username, email, password) VALUES (?, ?, ?)`,
    [username, email, password],
    function (err) {
      if (err) return res.status(400).json({ message: 'Username/email taken.' });
      res.status(201).json({ message: 'Registered!' });
    });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  db.get(`SELECT * FROM users WHERE username = ? AND password = ?`, [username, password], (err, row) => {
    if (!row) return res.status(401).json({ message: 'Invalid credentials.' });
    res.json({ message: 'Login successful!', username: row.username });
  });
});

// === BOOKINGS ===
app.post('/api/bookings', (req, res) => {
  const { username, room, checkIn, checkOut, price, image } = req.body;
  db.run(`INSERT INTO bookings (username, room, checkIn, checkOut, price, image, paid) VALUES (?, ?, ?, ?, ?, ?, 0)`,
    [username, room, checkIn, checkOut, price, image],
    () => res.status(201).json({ message: 'Booking created!' }));
});

app.get('/api/bookings', (req, res) => {
  const { username } = req.query;
  db.all('SELECT * FROM bookings WHERE username = ?', [username], (err, rows) => {
    res.json(rows || []);
  });
});

app.delete('/api/bookings/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM bookings WHERE id = ?', [id], () => {
    res.json({ message: 'Cancelled.' });
  });
});

// === STRIPE ===
// === STRIPE ===
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

app.post('/api/create-checkout-session', async (req, res) => {
  const { bookingId, room, price, username } = req.body;

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `${room} Booking`,
              metadata: {
                bookingId,
                username,
              },
            },
            unit_amount: Math.round(price * 100), // in cents
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.FRONTEND_URL}/booking-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/bookings`,
      metadata: {
        bookingId,
        username,
      },
    });

    res.json({ id: session.id });
  } catch (error) {
    console.error('Stripe session error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// === eSewa (ePay-v2) ===
app.post('/api/epay/initiate', (req, res) => {
  const { amount, bookingId, username, transactionUuid } = req.body;
  const signString = `total_amount=${amount},transaction_uuid=${transactionUuid},product_code=${process.env.EPAY_MERCHANT_ID}`;
  const signature = crypto
    .createHmac('sha256', process.env.EPAY_SECRET_KEY)
    .update(signString)
    .digest('base64');

  res.json({
    signature,
    successUrl: `${process.env.FRONTEND_URL}/epay/success`,
    failureUrl: `${process.env.FRONTEND_URL}/epay/failure`
  });
});
// Mark booking as paid after eSewa success
app.post('/api/epay/confirm', (req, res) => {
  const { bookingId, username } = req.body;

  db.run('UPDATE bookings SET paid = 1 WHERE id = ? AND username = ?', [bookingId, username], function (err) {
    if (err) {
      console.error('Failed to update booking:', err);
      return res.status(500).json({ message: 'DB error' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    res.json({ message: 'Booking marked as paid' });
  });
});

// === WEBHOOKS ===
const webhookRoutes = require('./routes/webhook');
app.use('/api', webhookRoutes);

// === START ===
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});