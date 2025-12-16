import React, { useState } from "react";
import "./ReturnBook.css";

export default function ReturnBook({ onReturn = () => {} }) {
  const [name, setname] = useState("");
  const [title, settitle] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onReturn(name,title);
  };

  return (
    <div className="fullscreen">
    <form onSubmit={handleSubmit} className="return-form">
      <h2>to return Book</h2>
      <input
      className="input"
        type="text"
        placeholder="Book Title"
        value={title}
        onChange={(e) => settitle(e.target.value)}
        required
      />

      <input
      className="input"
        type="text"
        placeholder="your name"
        value={name}
        onChange={(e) => setname(e.target.value)}
        required
      />
      <button  className="submit" type="submit" >Return</button>
    </form>
    </div>
  );
}
