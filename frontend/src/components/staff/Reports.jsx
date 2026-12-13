import { useResource } from "../../useResource";
import Feedback from "../Feedback";

export default function Reports() {
  const state = useResource("staff/reports");
  return <>
    <Feedback state={state} />
    {state.data?.reports.length === 0 && <p>No open reports.</p>}
    <ul className="desk-list">{state.data?.reports.map((row, index) =>
      <li key={row.id + "-" + index}>
        <div><strong>{row.title} · {row.rating} / 5</strong><p>{row.body}</p>
          <p>Reported for {row.reason}</p></div>
        <button disabled={state.busy} onClick={() =>
          state.submit("staff/dismiss", { review: row.id }, "Reports dismissed.")}>Dismiss reports</button>
        <button disabled={state.busy} onClick={() => {
          if (window.confirm("Remove this rating and review permanently?")) {
            state.submit("staff/moderate", { review: row.id }, "Review removed.");
          }
        }}>Remove review</button>
      </li>)}</ul>
  </>;
}
