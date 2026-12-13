import { useState } from "react";
import { useResource } from "../../useResource";
import Feedback from "../Feedback";

export default function Members() {
  const state = useResource("staff/members");
  const [query, setQuery] = useState("");
  const members = state.data?.members.filter(member =>
    (member.name + " " + member.email).toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <label>Find a member<input type="search" value={query} onChange={e => setQuery(e.target.value)} /></label>
    <Feedback state={state} />
    {members?.length === 0 && <p>No matching members.</p>}
    <ul className="desk-list">{members?.map(member => (
      <li key={member.id}>
        <div><strong>{member.name}</strong><p>{member.email}</p>
          <p>{member.role} · {member.active} active loans</p></div>
        {member.role === "reader" && <button disabled={state.busy} onClick={() => {
          if (window.confirm("Cancel holds and suspend borrowing for " + member.email + "?")) {
            state.submit("staff/suspend", { member: member.id }, "Borrowing suspended.");
          }
        }}>Suspend borrowing</button>}
        {member.role === "suspended" && <button disabled={state.busy} onClick={() =>
          state.submit("staff/restore", { member: member.id }, "Borrowing restored.")}>Restore access</button>}
      </li>
    ))}</ul>
  </>;
}
