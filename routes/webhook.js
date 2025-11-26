const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const express = require('express');
const db = require('../db');
const router = express.Router();

router.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const { bookingId, username } = session.metadata;
    db.run('UPDATE bookings SET paid = 1 WHERE id = ? AND username = ?', [bookingId, username], () => {
      console.log(`✅ Booking ${bookingId} marked as paid.`);
    });
  }

  res.send();
});

module.exports = router;