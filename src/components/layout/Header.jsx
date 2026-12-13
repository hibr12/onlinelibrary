import { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { FiSearch, FiUser } from "react-icons/fi";
import Brand from "./Brand";
import { libraryApi } from "../../libraryApi";
import "./Header.css";

export default function Header({ account, onAccount }) {
  const navigate = useNavigate();
  const location = useLocation();
  const query = new URLSearchParams(location.search).get("q") ?? "";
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
      <div className="header-inner">
        <Brand />
        <nav className="nav" aria-label="Main navigation">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/search" className={["/books", "/academic", "/religious"].some((path) =>
            location.pathname === path || location.pathname.startsWith(path + "/")
          ) ? "active" : undefined}>Catalog</NavLink>
          <NavLink to="/issue">Loan book</NavLink>
          <NavLink to="/return">Return book</NavLink>
          {account && <NavLink to="/loans">My loans</NavLink>}
          {account && <NavLink to="/shelf">My shelf</NavLink>}
          {account?.role === "librarian" && <NavLink to="/staff">Library desk</NavLink>}
        </nav>
        <form className="library-search" onSubmit={search} role="search">
          <input key={query} name="q" type="search" aria-label="Search books" placeholder="Search books…" defaultValue={query} />
          <button type="submit" aria-label="Search"><FiSearch aria-hidden="true" /></button>
        </form>
        {account ? (
          <button className="button button-outline account-action" type="button" onClick={logout} disabled={busy}>Log out</button>
        ) : (
          <NavLink className="button button-outline account-action" to="/login"><FiUser aria-hidden="true" /> Log in</NavLink>
        )}
      </div>
      {error && <p className="header-error" role="alert">{error}</p>}
    </header>
  );
}
