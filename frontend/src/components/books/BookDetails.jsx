import Reviews from "../reading/Reviews";
import Favorite from "../reading/Favorite";
import Availability from "./Availability";
import { Link, useParams } from "react-router-dom";
import { FiArrowUpRight, FiBookOpen } from "react-icons/fi";
import { useCatalog } from "../../useCatalog";
import NotFound from "../pages/NotFound";

export default function BookDetails({ account }) {
  const catalog = useCatalog();
  const { id } = useParams();
  const book = catalog.find((entry) => entry.id === id);
  if (!book) return <NotFound />;

  return (
    <>
    <section className="book-details">
      <figure className="details-cover"><img src={book.cover} alt={`Cover of ${book.title}`} /></figure>
      <div className="details-body">
        <span className="book-category">{book.category}</span>
        <h1>{book.title}</h1>
        {book.author && <p>{book.author}</p>}
        <Availability book={book} />
        <div className="details-actions">
          <Link className="button button-primary" to={`/issue?book=${encodeURIComponent(book.id)}`}><FiBookOpen aria-hidden="true" /> Loan book</Link>
          <a className="button button-outline" href={book.url} target="_blank" rel="noreferrer">Open source <FiArrowUpRight aria-hidden="true" /></a>
        </div>
        {account && <Favorite key={book.id} book={book} />}
        {account && <Link to={"/shelf/journal?book=" + book.id}>Update reading progress</Link>}
        <Link className="text-action" to="/search">Back to catalog</Link>
      </div>
    </section>
    <Reviews key={book.id + (account?.email ?? "")} account={account} book={book} />
    </>
  );
}
