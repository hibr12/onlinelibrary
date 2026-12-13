import { useResource } from "../../useResource";
import Feedback from "../Feedback";

export default function Queue() {
  const state = useResource("staff/queue");
  return <>
    <Feedback state={state} />
    {!state.data?.reservations.length && state.data && <p>No reservations.</p>}
    <ul className="desk-list">{state.data?.reservations.map(r =>
      <li key={r.id}><div><strong>{r.title}</strong><p>{r.name} · {r.email}</p></div>
        <time dateTime={r.placed}>{new Date(r.placed).toLocaleString()}</time></li>)}</ul>
  </>;
}
