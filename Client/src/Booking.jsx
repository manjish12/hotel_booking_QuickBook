import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";


import "./Booking.css";

const Booking = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const navigate = useNavigate();
  const username = localStorage.getItem("username");

  const fetchBookings = async () => {
    if (!username) return;
    try {
      const res = await fetch(`http://localhost:5000/api/bookings?username=${username}`);
      const data = await res.json();
      const sorted = data.sort((a, b) => new Date(b.checkIn) - new Date(a.checkIn));
      setBookings(sorted);
    } catch (err) {
      setError("Could not load bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [username]);

 useEffect(() => {
  const handleFocus = () => fetchBookings();
  window.addEventListener('focus', handleFocus);
  return () => window.removeEventListener('focus', handleFocus);
}, [username]);

  const filteredBookings = bookings.filter(b => {
    if (filter === "paid") return b.paid;
    if (filter === "unpaid") return !b.paid;
    return true;
  });

  // const handlePay = async (booking) => {
  //   const stripe = await loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);
  //   const res = await fetch("http://localhost:5000/api/create-checkout-session", {
  //     method: "POST",
  //     headers: { "Content-Type": "application/json" },
  //     body: JSON.stringify({ bookingId: booking.id, room: booking.room, price: booking.price, username })
  //   });
  //   const session = await res.json();
  //   const { error } = await stripe.redirectToCheckout({ sessionId: session.id });
  //   if (error) alert("Error: " + error.message);
  // };

const handleEPay = async (booking) => {
  const transactionUuid = `TXN-${Date.now()}-${booking.id}`;

  // Save current booking ID for success page to use
  localStorage.setItem('currentBookingId', booking.id);

  const res = await fetch("http://localhost:5000/api/epay/initiate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: booking.price,
      bookingId: booking.id,
      username,
      transactionUuid
    }),
  });

  const { signature, successUrl, failureUrl } = await res.json();

  const form = document.createElement("form");
  form.method = "POST";
  form.action = "https://rc-epay.esewa.com.np/api/epay/main/v2/form";

  const fields = [
    { name: 'amount', value: booking.price },
    { name: 'tax_amount', value: '0' },
    { name: 'total_amount', value: booking.price },
    { name: 'transaction_uuid', value: transactionUuid },
    { name: 'product_code', value: 'EPAYTEST' },
    { name: 'product_service_charge', value: '0' },
    { name: 'product_delivery_charge', value: '0' },
    { name: 'success_url', value: successUrl },
    { name: 'failure_url', value: failureUrl },
    { name: 'signed_field_names', value: 'total_amount,transaction_uuid,product_code' },
    { name: 'signature', value: signature }
  ];

  fields.forEach(field => {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = field.name;
    input.value = field.value;
    form.appendChild(input);
  });

  document.body.appendChild(form);
  form.submit();
};

  const handleCancel = (id) => {
    if (confirm("Cancel?")) {
      fetch(`http://localhost:5000/api/bookings/${id}`, { method: "DELETE" })
        .then(() => setBookings(bookings.filter(b => b.id !== id)));
    }
  };

  if (!username) return <div>Please <a href="/login">log in</a></div>;

  return (
    <div className="booking-container">
      <h1 className="booking-title">Booking History</h1>
      <p className="booking-subtitle">Manage your hotel bookings.</p>

      {/* Filter Tabs */}
      <div className="filter-tabs">
        {["all", "paid", "unpaid"].map(tab => (
          <button key={tab} onClick={() => setFilter(tab)}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)} ({bookings.filter(
              b => tab === "all" ? true : tab === "paid" ? b.paid : !b.paid
            ).length})
          </button>
        ))}
      </div>

      {loading ? <p>Loading...</p> : (
        <div className="booking-list">
          {filteredBookings.map(b => (
            <div key={b.id} className="booking-card">
              <h3 className="booking-hotel">{b.room}</h3>
              <p className="booking-details">{b.checkIn} → {b.checkOut}</p>
              <p className="booking-date">Rs {b.price}</p>
              <p>{b.paid ? "✅ Paid" : "⚠️ Unpaid"}</p>

              {!b.paid && (
                <div style={{ display: 'flex', gap: '10px' }}>
                  
                  <button  className="booking-btn"
                    onClick={() => handleEPay(b)}
                  >
                    Pay with eSewa
                  </button>
                </div>
              )}
              {!b.paid && (
                <button className="booking-cancel-btn"
                  onClick={() => handleCancel(b.id)}
                  
                >
                  Cancel
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Booking;