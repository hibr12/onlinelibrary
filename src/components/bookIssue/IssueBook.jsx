import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./IssueBook.css";

export default function IssueBook({ onIssue = () => {} }) {
  const [book, setBook] = useState("");
  const [member, setMember] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onIssue({ book, member });
  };

  return (
    <form onSubmit={handleSubmit} className="issue-form">
      <h2>Loan Book</h2>
      <input 
      className="input1"
        type="text"
        placeholder=" your name"
        value={book}
        onChange={(e) => setBook(e.target.value)}
        required
      />
      <input
      className="input1"
        type="email"
        placeholder="your email"
        value={member}
        onChange={(e) => setMember(e.target.value)}
        required
        
      />
      
      <Link to="/payment"><button className="submit1" type="submit">loan</button></Link>
      
      
    </form>
  );
}