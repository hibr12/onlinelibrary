import { Link } from "react-router-dom";
import { useResource } from "../../useResource";
import Feedback from "../Feedback";

export default function Reservations() {
  const state = useResource("reservations");
  return <section className="workflow">
    <h1>My reservations</h1>
    <Feedback state={state} />
    {state.data?.reservations.length === 0 && <p>You have no pending reservations.</p>}
    <ul className="desk-list">{state.data?.reservations.map(r =>
      <li key={r.bookId}>
        <div><strong>{r.title}</strong><p>Position {r.rank}</p>
          {r.available >= r.rank && <Link to={"/payment?book=" + r.bookId}>Borrow now</Link>}</div>
        <button disabled={state.busy} onClick={() =>
          state.submit("reservations/cancel", { book: r.bookId }, "Reservation cancelled.")}>Cancel</button>
      </li>)}</ul>
    <Link to="/loans">Back to my loans</Link>
  </section>;
}
