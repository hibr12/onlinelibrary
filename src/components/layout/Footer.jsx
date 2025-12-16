import React from "react";
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin, FaTelegram, FaYoutube } from "react-icons/fa";
import "./Footer.css";

export default function Footer({ text = "© 2025 Hibr library     all rights are reseved!!!"    }) {
  return (
    <footer className="footer">
      
      <div className="footerlist">
        <h3>you can access books</h3>
       <p className="booklist2">
        <a  href="#">accademic </a>
        <a href="#">holy bible</a>
        <a href="#">fiction</a>
       </p>
       <h3>you can contact us with </h3>
       <p className="aboutus">
        <p><a  href="#"> telegram</a></p>
        <p> <a href="#">you tube</a></p>
        <p> <a href="#">face book</a></p>
        <p> <a href="#">insta gram</a></p>
        <p> <a href="#">tiwter</a></p>      
       </p>
      </div>
      <br />
      <p>{text}</p>
      <div className="social-links">
        <a href="https://facebook.com" target="_blank" rel="noopener noreferrer"><FaFacebook /></a>
        <a href="https://twitter.com" target="_blank" rel="noopener noreferrer"><FaTwitter /></a>
        <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"><FaInstagram /></a>
        <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer"><FaLinkedin /></a>
        <a href="https://t.me" target="_blank" rel="noopener noreferrer"><FaTelegram /></a>
        <a href="https://youtube.com" target="_blank" rel="noopener noreferrer"><FaYoutube /></a>
      </div>
    </footer>
  );
}



{/* <Link to="/religious">
            
  <button className="button2">
    
  <h1>holy bible books</h1>
    
  </button>
</Link>
 <Link to="/academic">
 <button className="button2">
   <h1>accademic books</h1>
   
    
  </button>
</Link>
 <Link to="/books">
 <button className="button2">
   <h1>fiction book</h1>
    
    
  </button>
</Link> */}