import React, { useState } from "react";
import "./Header.css";
import { FaHome, FaSignInAlt, FaUserPlus, FaBook, FaUsers, FaArrowRight, FaArrowLeft } from "react-icons/fa";
export default function Header({ title = "HIBR Library" }) {

  const [active,setactive]=useState(false);

  const toggleSearch=()=>{
    setactive(!active);
  };
  return (
    <header className="header">
      <h1 className="logo">{title}</h1>

       <div className={`search-bar-container ${active ? "active" : ""}`} >
    <img src="https://cdn4.iconfinder.com/data/icons/linecon/512/find-512.png" alt="Search Icon search icon not found" className="search-icon" onClick={toggleSearch}/> 
    <input type="text" className="input" placeholder="search..."/>
    <img className="mic-icon" src="https://cdn1.iconfinder.com/data/icons/google-s-logo/150/Google_Icons-25-512.png" alt="mic icon not found" onClick={toggleSearch}/>
  </div>
  
    {/* const searchBarContainer=document.querySelector(".search-bar-container");
    const SearchIcon=document.querySelector(".search-icon");
    SearchIcon.addEventListener("click",()=>{
    searchBarContainer.classList.toggle("active");
    }); */}
 

      <nav className="nav">
        <ul>
          <li><a href="/">Home</a></li>
          <li><a href="/issue">loan-Book</a></li>
          <li><a href="/return">return-Book</a></li>
          <li><a href="/login">Login</a></li>
          <li><a href="/payment">pay</a></li>
          
          
        </ul>
      </nav>
    </header>
  );
}


