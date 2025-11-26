// db.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, 'users.db'), (err) => {
  if (err) {
    console.error('Database connection failed:', err);
  } else {
    console.log('Connected to SQLite database');
  }
});

// Add 'paid' column safely
db.run(`ALTER TABLE bookings ADD COLUMN paid INTEGER DEFAULT 0`, (err) => {
  if (err && err.message.includes('duplicate column name: paid')) {
    console.log('Column "paid" already exists, skipping.');
  } else if (err) {
    console.error('Error adding "paid" column:', err);
  } else {
    console.log('Column "paid" added successfully.');
  }
});

module.exports = db;