import { useState } from "react";
import { useResource } from "../../useResource";
import Feedback from "../Feedback";

export default function Inventory() {
  const state = useResource("books");
  const [id, setId] = useState("");
  const book = state.data?.books.find(b => b.id === id);
  function save(event) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("copies");
    if (!value && book.waiting && !window.confirm("Unlimited copies will clear this queue. Continue?")) return;
    state.submit("staff/stock", { book: id, copies: value ? Number(value) : null }, "Stock updated.");
  }
  return <>
    <Feedback state={state} />
    <label>Choose a title<select value={id} onChange={e => setId(e.target.value)}>
      <option value="">Select a book</option>
      {state.data?.books.map(b => <option key={b.id} value={b.id}>{b.title} · {b.copies ?? "Unlimited"}</option>)}
    </select></label>
    {book && <form key={id} onSubmit={save}>
      <p>{book.borrowed} on loan · {book.waiting} waiting</p>
      <label>Total copies (blank for unlimited)
        <input type="number" min={book.borrowed} max={100000} name="copies" defaultValue={book.copies ?? ""} />
      </label>
      <button disabled={state.busy}>Update stock</button>
    </form>}
  </>;
}
