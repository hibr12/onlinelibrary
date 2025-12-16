import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./PaymentPage.css";

function PaymentPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const book = location.state?.book;

  const [formData, setFormData] = useState({
    name: "",
    cardNumber: "",
    expiryDate: "",
    cvv: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
   
    navigate("/", { state: { book, formData } });
  };

  return (
    <div className="payment-container">
      <div className="payment-card">
        <div className="book-info">
          <h2>{book?.title}</h2>
          <p className="book-desc">{book?.info}</p>
          <p className="book-price"> Price: {book?.price} Birr</p>
        </div>

        <h3> Secure Payment</h3>
        <form onSubmit={handleSubmit}>
          <label>
            book tittle
            <input type="text" name="name" value={formData.name} onChange={handleChange} required />
          </label>

          <label>
            Card Number
            <input type="number" name="cardNumber" value={formData.cardNumber} onChange={handleChange} maxLength="16" required />
          </label>

           <label>
              return Date
              <input type="Date" name="expiryDate" placeholder="DD/MM/YY" value={formData.expiryDate} onChange={handleChange} required />
            </label>

          <button type="submit" className="pay-btn">
            Pay {book?.price} Birr
          </button>
        </form>
      </div>
    </div>
  );
}

export default PaymentPage;
