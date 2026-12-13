import { Link, useSearchParams } from "react-router-dom";
import { FiSearch } from "react-icons/fi";
import { useCatalog } from "../../useCatalog";
import BookTile from "./BookTile";

const filters = [
  ["All books", "/search"],
  ["Fiction", "/books"],
  ["Academic", "/academic"],
  ["Religious", "/religious"],
];

export default function BooksList({ category, heading = "Library catalog" }) {
  const catalog = useCatalog();
  const [params] = useSearchParams();
  const query = (params.get("q") ?? "").trim();
  const terms = query.toLowerCase().split(/\s+/);
  const books = catalog.filter((book) => {
    const searchable = [book.title, book.author, book.category].join(" ").toLowerCase();
    return (!category || category === book.category) && terms.every((term) => searchable.includes(term));
  });

  return (
    <section className="catalog-page">
      <div className="page-heading">
        <h1>{heading}</h1>
        <p>{query ? `Results for “${query}”` : "Browse the collection and find your next read."}</p>
      </div>
      <div className="catalog-toolbar">
        <nav className="catalog-filters" aria-label="Filter by collection">
          {filters.map(([label, to]) => {
            const current = label === (category ?? "All books");
            return <Link aria-current={current ? "page" : undefined} key={to}
              to={query ? `${to}?${new URLSearchParams({ q: query })}` : to}>{label}</Link>;
          })}
        </nav>
        <span className="result-count">{books.length} {books.length === 1 ? "book" : "books"}</span>
      </div>
      {books.length ? (
        <div className="books-container">
          {books.map((book) => <BookTile book={book} key={book.id} />)}
        </div>
      ) : (
        <div className="catalog-empty">
          <FiSearch aria-hidden="true" />
          <h2>No books match your search.</h2>
          <Link className="button button-primary" to="/search">Browse all books</Link>
        </div>
      )}
    </section>
  );
}
