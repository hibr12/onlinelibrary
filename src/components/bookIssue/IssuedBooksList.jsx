import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useCatalog } from "../../useCatalog";
import { libraryApi } from "../../libraryApi";

export default function IssuedBooksList({ returning = false }) {
  const catalog = useCatalog();
  const [loans, setLoans] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { state } = useLocation();
  const [message, setMessage] = useState(state?.message ?? "");

  useEffect(() => {
    let current = true;
    libraryApi("loans").then(({ loans }) => {
      if (current) setLoans(loans);
    }).catch((error) => {
      if (current) setError(error.message);
    });
    return () => { current = false; };
  }, []);

  async function returnBook(loan, title) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await libraryApi(`loans/${loan.id}/return`, {});
      setLoans((current) => current.filter((entry) => entry.id !== loan.id));
      setMessage(`Returned ${title}.`);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="workflow">
      <h1>{returning ? "Return a book" : "My loans"}</h1>
      <Link to="/reservations">My reservations</Link>
      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
      {!loans && !error && <p role="status">Loading loans…</p>}
      {loans?.length === 0 && <p>You have no active loans.</p>}
      {loans?.length > 0 && (
        <ul className="loan-list">
          {loans.map((loan) => {
            const book = catalog.find((entry) => entry.id === loan.bookId);
            const title = book?.title ?? loan.bookId;
            return (
              <li key={loan.id}>
                {book ? <Link to={`/books/${book.id}`}>{title}</Link> : title}
                <p>Due <time dateTime={loan.dueDate}>{loan.dueDate}</time></p>
                <button disabled={busy} onClick={() => returnBook(loan, title)}>Return {title}</button>
              </li>
            );
          })}
        </ul>
      )}
      <Link to="/issue">Loan another book</Link>
    </section>
  );
}
