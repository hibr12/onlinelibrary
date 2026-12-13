import { useResource } from "../../useResource";
import Feedback from "../Feedback";

export default function Favorite({ book }) {
  const state = useResource("reading/favorites");
  const saved = state.data?.favorites.some(row => row.bookId === book.id);
  return <>
    <Feedback state={state} />
    <button className="button button-outline" disabled={state.busy || !state.data} aria-pressed={saved}
      onClick={() => state.submit(saved ? "reading/unsave" : "reading/save", { book: book.id },
        saved ? "Removed from favorites." : "Added to favorites.")}>
      {saved ? "Remove from favorites" : "Save to favorites"}
    </button>
  </>;
}
