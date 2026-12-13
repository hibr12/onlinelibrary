import Availability from "./Availability";
import { Link } from "react-router-dom";
import { FiArrowUpRight, FiBookOpen } from "react-icons/fi";
import "./BooksList.css";

export default function BookTile({ book }) {
  const details = `/books/${book.id}`;

  return (
    <article className="book-card">
      <Link to={details} className="book-cover" aria-label={`View ${book.title}`}>
        <img src={book.cover} alt="" loading="lazy" />
      </Link>
      <div className="book-card-body">
        <span className="book-category">{book.category}</span>
        <h3><Link to={details}>{book.title}</Link></h3>
        {book.author && <p>{book.author}</p>}
        <Availability book={book} />
        <div className="catalog-actions">
          <Link to={`/issue?book=${encodeURIComponent(book.id)}`}><FiBookOpen aria-hidden="true" /> Loan book</Link>
          <a href={book.url} target="_blank" rel="noreferrer">Open source <FiArrowUpRight aria-hidden="true" /></a>
        </div>
      </div>
    </article>
  );
}
