import { Link, useParams } from "react-router-dom";
import { catalog } from "../../catalog";
import NotFound from "../pages/NotFound";

export default function BookDetails() {
  const { id } = useParams();
  const book = catalog.find((entry) => entry.id === id);
  if (!book) return <NotFound />;

  return (
    <section className="workflow">
      <h1>{book.title}</h1>
      <img src={book.cover} alt={`Cover of ${book.title}`} width="180" />
      <p>{[book.author, book.category].filter(Boolean).join(" · ")}</p>
      <p><a href={book.url} target="_blank" rel="noreferrer">Open source</a></p>
      <Link to={`/issue?book=${encodeURIComponent(book.id)}`}>Loan book</Link>
    </section>
  );
}
