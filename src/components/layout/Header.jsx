import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { FaSearch } from "react-icons/fa";
import { libraryApi } from "../../libraryApi";
import "./Header.css";

export default function Header({ account, onAccount }) {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function search(event) {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get("q").trim();
    navigate(query ? `/search?${new URLSearchParams({ q: query })}` : "/search");
  }

  async function logout() {
    setError("");
    setBusy(true);
    try {
      await libraryApi("logout", {});
      onAccount(null);
      navigate("/");
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <header className="header">
      <Link className="logo" to="/">📚 HIBR Library</Link>
      <form className="library-search" onSubmit={search} role="search">
        <input name="q" type="search" aria-label="Search books" placeholder="Search books" />
        <button type="submit" aria-label="Search"><FaSearch aria-hidden="true" /></button>
      </form>
      <nav className="nav" aria-label="Main navigation">
        <ul>
          <li><NavLink to="/">Home</NavLink></li>
          <li><NavLink to="/issue">Loan book</NavLink></li>
          <li><NavLink to="/return">Return book</NavLink></li>
          {account ? (
            <>
              <li><NavLink to="/loans">My loans</NavLink></li>
              <li><button type="button" onClick={logout} disabled={busy}>Log out</button></li>
            </>
          ) : <li><NavLink to="/login">Log in</NavLink></li>}
        </ul>
      </nav>
      {error && <p role="alert">{error}</p>}
    </header>
  );
}
