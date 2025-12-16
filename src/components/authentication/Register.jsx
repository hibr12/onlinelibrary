import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Register.css";


export default function Register({ onRegister }) {
  const [formData, setFormData] = useState({ fname: "",lname: "",email: "", password: "",cpassword: "", });

  const handleSubmit = (e) => {
    e.preventDefault();

    if (formData.password != formData.cpassword) {
    alert("Passwords do not match!");
    return;
  }

    onRegister(formData);
    setFormData({
    fname: "",
    lname: "",
    email: "",
    password: "",
    cpassword: ""
  });
  };

  return (
    <div className="fullscreen">
    <div className="register">
      <h2>Register</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="first name"
          value={formData.fname}
          onChange={(e) => setFormData({ ...formData, fname: e.target.value })}
        />
         <input
          type="text"
          placeholder="last name" 
          value={formData.lname}
          onChange={(e) => setFormData({ ...formData, lname: e.target.value })}
        />
         <input
          type="email"
          placeholder="your email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />
        <input
          type="password"
          placeholder="Password"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
        />
         <input
          type="password"
          placeholder="confirm Password"
          value={formData.cpassword}
          onChange={(e) => setFormData({ ...formData, cpassword: e.target.value })}
        />
        <button type="submit">Register</button>
      </form>

      {/* 👇 Link to Login */}
      <p>
        
        Already have an account? <Link to="/login">Login here</Link>
      </p>
    </div>
    </div>
  );
}
