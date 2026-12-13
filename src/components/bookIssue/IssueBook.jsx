import { useNavigate, useSearchParams } from "react-router-dom";
import { useCatalog } from "../../useCatalog";

export default function IssueBook() {
  const catalog = useCatalog();
  const [params] = useSearchParams();
  const navigate = useNavigate();

  function submit(event) {
    event.preventDefault();
    const book = new FormData(event.currentTarget).get("book");
    navigate(`/payment?book=${encodeURIComponent(book)}`);
  }

  return (
    <section className="workflow">
      <h1>Loan a book</h1>
      <form onSubmit={submit}>
        <div className="workflow-field">
          <label htmlFor="loan-book">Book</label>
          <select id="loan-book" name="book" key={params.get("book")} defaultValue={params.get("book") ?? ""} required>
            <option value="">Choose a book</option>
            {["Fiction", "Religious", "Academic"].map((category) => (
              <optgroup key={category} label={category}>
                {catalog.filter((book) => book.category === category).map((book) => (
                  <option key={book.id} value={book.id}>{book.title}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <button>Continue to checkout</button>
      </form>
    </section>
  );
}
