import Reserve from "../bookIssue/Reserve";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useCatalog } from "../../useCatalog";
import { libraryApi } from "../../libraryApi";

export default function PaymentPage() {
  const catalog = useCatalog();
  const [params] = useSearchParams();
  const book = catalog.find((entry) => entry.id === params.get("book"));
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      await libraryApi("loans", { ...data, book: book.id });
      navigate("/loans", { replace: true, state: { message: `Loan confirmed for ${book.title}.` } });
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="workflow">
      <h1>Demo checkout</h1>
      <p>Demo loans are free. No payment is collected.</p>
      {book ? (
        <form onSubmit={submit}>
          <h2>{book.title}</h2>
          <label>Return date <input type="date" name="return date" min={new Date().toISOString().slice(0, 10)} required /></label>
          {error && <p role="alert">{error}</p>}
          <button disabled={busy}>Confirm loan</button>
          <Link to={`/issue?book=${encodeURIComponent(book.id)}`}>Choose a different book</Link>
        </form>
      ) : <Link to="/issue">Choose a book to continue</Link>}
      {book?.copies != null && <Reserve book={book} />}
    </section>
  );
}
