import { Link } from "react-router-dom";
import Brand from "./Brand";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <Brand />
        <nav className="booklist2" aria-label="Book collections">
          <Link to="/academic">Academic books</Link>
          <Link to="/religious">Religious books</Link>
          <Link to="/books">Fiction books</Link>
        </nav>
        <p>© Hibr Library</p>
      </div>
    </footer>
  );
}
