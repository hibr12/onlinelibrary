import React from "react";
import "./Button.css";

function Button({ children, onClick, className = "" }) {
  return (
    <button onClick={onClick} className={`custom-button ${className}`}>
      {children}
    </button>
  );
}

export default Button;
