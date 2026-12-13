import { useSearchParams } from "react-router-dom";
import { useCatalog } from "../../useCatalog";
import { useResource } from "../../useResource";
import Feedback from "../Feedback";

export default function Journal() {
  const state = useResource("reading/journal");
  const books = useCatalog();
  const [params, setParams] = useSearchParams();
  const book = params.get("book");
  const entries = state.data?.journal;
  const entry = entries?.find(row => row.bookId === book);
  function save(event) {
    event.preventDefault();
    const { progress, note } = Object.fromEntries(new FormData(event.currentTarget));
    state.submit("reading/record", { book, progress: Number(progress), note }, "Journal saved.");
  }
  return <>
    <Feedback state={state} />
    <label>Book<select value={book ?? ""} onChange={e => setParams({ book: e.target.value })}>
      <option value="">Select a book</option>
      {books.map(b => <option key={b.id} value={b.id}>{b.title}</option>)}
    </select></label>
    {entries && books.some(b => b.id === book) && <form key={book + entry?.updated} onSubmit={save}>
      <label>Percent read<input name="progress" type="number" min="0" max="100" required defaultValue={entry?.progress ?? 0} /></label>
      <label>Private notes<textarea rows="5" maxLength={1000} name="note" defaultValue={entry?.note} /></label>
      <button disabled={state.busy}>Save progress</button>
      {entry && <button disabled={state.busy} type="button" onClick={() => {
        if (window.confirm("Erase notes and progress for this book?")) {
          state.submit("reading/erase", { book }, "Entry erased.");
        }
      }}>Erase entry</button>}
    </form>}
    <ul className="desk-list">{entries?.map(row =>
      <li key={row.bookId}><div>{row.title} · {row.progress}%</div>
        <button onClick={() => setParams({ book: row.bookId })}>Edit entry</button></li>)}</ul>
  </>;
}
