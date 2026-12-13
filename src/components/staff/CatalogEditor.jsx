import { useState } from "react";
import { useCatalog } from "../../useCatalog";
import { libraryApi } from "../../libraryApi";

export default function CatalogEditor() {
  const books = useCatalog();
  const [id, setId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const book = books.find(item => item.id === id);
  async function save(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      const result = await libraryApi(id ? "staff/edit" : "staff/create", { ...values, book: id });
      window.location.assign("/books/" + result.id);
    } catch (error) {
      setError(error.message);
      setBusy(false);
    }
  }

  return <>
    <label>Catalog entry
      <select value={id} onChange={e => { setId(e.target.value); setError(""); }}>
        <option value="">Add a new title</option>
        {books.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select>
    </label>
    <form key={id} onSubmit={save}>
      <label>Title<input name="title" required maxLength={200} defaultValue={book?.title} /></label>
      <label>Author<input name="author" maxLength={150} defaultValue={book?.author ?? ""} /></label>
      <label>Collection<select name="category" defaultValue={book?.category}>
        <option>Fiction</option><option>Religious</option><option>Academic</option>
      </select></label>
      <label>HTTPS source<input name="url" type="url" required maxLength={1500} defaultValue={book?.url} /></label>
      <label>Cover filename or HTTPS image
        <input name="cover" required maxLength={500} placeholder="/cover.jpg" defaultValue={book?.cover} />
      </label>
      {error && <p role="alert">{error}</p>}
      <button disabled={busy}>{book ? "Save changes" : "Publish title"}</button>
    </form>
  </>;
}
