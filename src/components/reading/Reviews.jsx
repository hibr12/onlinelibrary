import RatingForm from "./RatingForm";
import { Link } from "react-router-dom";
import { useResource } from "../../useResource";
import Feedback from "../Feedback";

export default function Reviews({ book, account }) {
  const state = useResource("reviews/book/" + book.id);
  const rows = state.data?.reviews;
  return <section className="workflow desk">
    <h2>Reader reviews</h2>
    {rows?.length > 0 && <p>{(rows.reduce((sum, r) => sum + r.rating, 0) / rows.length).toFixed(1)} out of 5 · {rows.length} ratings</p>}
    <Feedback state={state} />
    {rows?.length === 0 && <p>No ratings yet.</p>}
    {!account && <Link to="/login">Log in to review this book</Link>}
    {account && account.role !== "suspended" && rows && <RatingForm state={state} book={book} />}
    <ul className="desk-list">{rows?.map(row =>
      <li key={row.id}>
        <div><strong>{row.rating} / 5 {row.mine ? "· Your review" : ""}</strong>
          <p>{row.body}</p><small>{new Date(row.updated).toLocaleDateString()}</small></div>
        {Boolean(row.mine) && <button disabled={state.busy} onClick={() => {
          if (window.confirm("Delete your review and rating?")) state.submit("reviews/remove", { review: row.id }, "Review removed.");
        }}>Delete my review</button>}
      </li>)}</ul>
  </section>;
}
