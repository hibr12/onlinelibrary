import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { libraryApi } from "../../libraryApi";

export default function Reserve({ book }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function reserve() {
    setBusy(true);
    try {
      await libraryApi("reservations", { book: book.id });
      navigate("/reservations");
    } catch (error) {
      setError(error.message);
      setBusy(false);
    }
  }
  return <>
    <p>If all copies are taken, join the queue. If your copy is ready, confirm the loan above.</p>
    <button disabled={busy} onClick={reserve}>Reserve a copy</button>
    {error && <p role="alert">{error}</p>}
    <Link to="/reservations">Check my position</Link>
  </>;
}
