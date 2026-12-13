import Shelf from "./components/reading/Shelf";
import Reservations from "./components/bookIssue/Reservations";
import Staff from "./components/staff/Staff";
import CatalogProvider from "./CatalogProvider";
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import Login from "./components/authentication/Login";
import Register from "./components/authentication/Register";
import ForgotPassword from "./components/authentication/ForgotPassword";
import PrivateRoute from "./components/authentication/PrivateRoute";
import BookCard from "./components/books/BookCard";
import BooksList from "./components/books/BooksList";
import BookDetails from "./components/books/BookDetails";
import PaymentPage from "./components/books/PaymentPage";
import IssueBook from "./components/bookIssue/IssueBook";
import ReturnBook from "./components/bookIssue/ReturnBook";
import IssuedBooksList from "./components/bookIssue/IssuedBooksList";
import Home from "./components/pages/Home";
import NotFound from "./components/pages/NotFound";
import ReligousBooks from "./components/books/ReligousBooks";
import AcademicBooks from "./components/books/AcademicBooks";
import { libraryApi } from "./libraryApi";
import "./App.css";

export default function App() {
  const [account, setAccount] = useState();
  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    let active = true;
    libraryApi("session").then(({ account }) => {
      if (active) setAccount(account);
    }).catch(() => {
      if (!active) return;
      setAccount(null);
      setSessionError("The library could not load your session. Reload the page to retry.");
    });
    return () => { active = false; };
  }, []);

  function updateAccount(account) {
    setAccount(account);
    setSessionError("");
  }

  return (
    <BrowserRouter>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header account={account} onAccount={updateAccount} />
      <main id="main-content" className="library-main" tabIndex={-1}>
        {sessionError && <p role="alert">{sessionError}</p>}
        <CatalogProvider>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login onAccount={updateAccount} />} />
            <Route path="/register" element={<Register onAccount={updateAccount} />} />
            <Route path="/forgot-password" element={<ForgotPassword onAccount={updateAccount} />} />
            <Route path="/books" element={<BookCard />} />
            <Route path="/books/:id" element={<BookDetails account={account} />} />
            <Route path="/search" element={<BooksList />} />
            <Route path="/religious" element={<ReligousBooks />} />
            <Route path="/academic" element={<AcademicBooks />} />
            <Route element={<PrivateRoute account={account} />}>
                <Route path="/staff/:page?" element={<Staff account={account} />} />
              <Route path="/issue" element={<IssueBook />} />
              <Route path="/return" element={<ReturnBook />} />
              <Route path="/payment" element={<PaymentPage />} />
              <Route path="/loans" element={<IssuedBooksList />} />
                <Route path="/shelf/:tab?" element={<Shelf />} />
                <Route path="/reservations" element={<Reservations />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </CatalogProvider>
      </main>
      <Footer />
    </BrowserRouter>
  );
}
