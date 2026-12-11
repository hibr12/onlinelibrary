import { Link, useSearchParams } from "react-router-dom";
import { catalog } from "../../catalog";
import "./BooksList.css";

export default function BooksList({ category, heading = "Search books" }) {
  const [params] = useSearchParams();
  const query = (params.get("q") ?? "").trim();
  const terms = query.toLowerCase().split(/\s+/);
  const books = catalog.filter((book) => {
    const searchable = [book.title, book.author, book.category].join(" ").toLowerCase();
    return (!category || category === book.category) && terms.every((term) => searchable.includes(term));
  });

  return (
    <>
      <h1>{heading}</h1>
      {query && <p>Results for “{query}”</p>}
      {!books.length && <p>No books match your search. <Link to="/search">Browse all books</Link></p>}
      <div className="books-container">
        {books.map((book) => (
          <article key={book.id} className="book-card" style={{ backgroundImage: `url("${book.cover}")` }}>
            <div className="overlay">
              <h3><Link to={`/books/${book.id}`}>{book.title}</Link></h3>
              {book.author && <p>{book.author}</p>}
              <div className="catalog-actions">
                <a href={book.url} target="_blank" rel="noreferrer">Open source</a>
                <Link to={`/issue?book=${encodeURIComponent(book.id)}`}>Loan book</Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
