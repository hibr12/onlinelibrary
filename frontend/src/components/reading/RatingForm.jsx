export default function RatingForm({ state, book }) {
  const mine = state.data.reviews.find(r => r.mine);
  function publish(event) {
    event.preventDefault();
    const { rating, body } = Object.fromEntries(new FormData(event.currentTarget));
    state.submit("reviews/publish", { book: book.id, rating: Number(rating), body }, "Rating published.");
  }
  return <form key={mine?.updated ?? "new"} onSubmit={publish}>
    <label>Your rating
      <select required defaultValue={mine?.rating ?? ""} name="rating">
        <option value="">Choose a rating</option>
        {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} out of 5</option>)}
      </select>
    </label>
    <label>Public review (optional)
      <textarea name="body" maxLength={1000} rows="3" defaultValue={mine?.body} />
    </label>
    <button disabled={state.busy}>{mine ? "Update rating" : "Publish rating"}</button>
  </form>;
}
