import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const DeleteAccount = ({ onClose }) => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const username = localStorage.getItem("username");
  const navigate = useNavigate();

  const handleDelete = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch("http://localhost:5000/api/delete-account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.removeItem("username");
        alert(data.message);
        if (onClose) onClose();
        navigate("/login");
      } else {
        setError(data.message);
      }
    } catch {
      setError("Failed to delete account.");
    }
  };

  return (
    <form onSubmit={handleDelete} style={{ marginTop: "12px" }}>
      <input
        type="password"
        placeholder="Enter your password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        required
        style={{ width: "100%", marginBottom: "8px" }}
      />
      <button
        type="submit"
        style={{
          background: "red",
          color: "#fff",
          border: "none",
          padding: "6px 14px",
          borderRadius: "4px",
          cursor: "pointer",
          width: "100%"
        }}
      >
        Delete Account
      </button>
      {error && <p style={{ color: "red", margin: 0 }}>{error}</p>}
    </form>
  );
};

export default DeleteAccount;