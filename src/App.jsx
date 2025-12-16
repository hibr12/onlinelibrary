
import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import Login from "./components/authentication/Login";
import Register from "./components/authentication/Register";
import BookCard from "./components/books/BookCard";
import PaymentPage from "./components/books/PaymentPage";
import IssueBook from "./components/bookIssue/IssueBook";
import ReturnBook from "./components/bookIssue/ReturnBook";
import Home from "./components/pages/Home";
import ReligousBooks from "./components/books/ReligousBooks";
import AcademicBooks from "./components/books/AcademicBooks";


export default function App() {
    

   let  handleLogin = (data) => console.log("Login data:", data);
   let handleRegister = (data) => console.log("Register data:", data);
   let handleIssue = (data) => console.log("Issue book:", data);
   let handleReturn = (book) => console.log("Return book:", book);

  return (
    <Router>
      <Header title="📚 HIBR Library" />

      
      <main style={{ padding: "1rem" }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login onLogin={handleLogin} />} /> 
          <Route path="/register" element={<Register onRegister={handleRegister} />} />
          <Route path="/books" element={<BookCard />} />
          <Route path="/issue" element={<IssueBook  onIssue={handleIssue}/>} />
          <Route path="/return" element={<ReturnBook onReturn={handleReturn} />} />
          <Route path="/payment" element={<PaymentPage />} />
          <Route path="/religious" element={<ReligousBooks />} />
          <Route path="/academic" element={<AcademicBooks />} />
           
        </Routes>
      </main>

      <Footer text="© 2025 Hibr library - Built by Hibru    all rights are reserved!!! " />
    </Router>
  );
}




