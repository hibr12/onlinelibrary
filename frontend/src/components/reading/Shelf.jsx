import Journal from "./Journal";
import { Link, useParams } from "react-router-dom";
import { useResource } from "../../useResource";
import Feedback from "../Feedback";
import NotFound from "../pages/NotFound";

const sections = {
  favorites: "Favorites",
  history: "Returned books",
  journal: "Reading journal",
  reviews: "My reviews",
  picks: "For you",
};

function Collection({ tab }) {
  const state = useResource(tab === "reviews" ? "reviews/mine" : "reading/" + tab);
  const rows = state.data?.[tab];
  return <>
    <Feedback state={state} />
    {rows?.length === 0 && <p>Nothing here yet. <Link to="/search">Browse the catalog</Link></p>}
    <ul className="desk-list">{rows?.map(row =>
      <li key={row.id ?? row.bookId}>
        <div><Link to={"/books/" + row.bookId}>{row.title}</Link>
          {row.returnedAt && <p>Returned {new Date(row.returnedAt).toLocaleDateString()}</p>}
          {row.category && <p>{row.category}</p>}
          {row.rating && <p>{row.rating} / 5 · {row.body}</p>}
        </div>
        {tab === "favorites" && <button disabled={state.busy} onClick={() =>
          state.submit("reading/unsave", { book: row.bookId }, "Removed from favorites.")}>Remove</button>}
      </li>)}</ul>
  </>;
}

export default function Shelf() {
  const { tab = "favorites" } = useParams();
  if (!Object.hasOwn(sections, tab)) return <NotFound />;
  return <section className="workflow desk">
    <h1>My shelf</h1>
    <nav className="nav" aria-label="My shelf">
      {Object.entries(sections).map(([key, title]) =>
        <Link key={key} to={"/shelf/" + key} className={tab === key ? "active" : ""}>{title}</Link>)}
      <Link to="/loans">Loans</Link>
      <Link to="/reservations">Reservations</Link>
    </nav>
    {tab === "picks" && <p>Available books from collections you save or borrow most, plus other titles to explore.</p>}
    {tab === "journal" ? <Journal /> : <Collection key={tab} tab={tab} />}
  </section>;
}
