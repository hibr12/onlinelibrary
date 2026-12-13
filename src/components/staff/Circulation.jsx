import { useState } from "react";
import { useResource } from "../../useResource";
import Feedback from "../Feedback";

export default function Circulation() {
  const state = useResource("staff/loans");
  const [overdue, setOverdue] = useState(false);
  const today = new Date().toISOString().slice(0, 10);
  const loans = state.data?.loans.filter(loan => !overdue || loan.dueDate < today);
  return <>
    <button aria-pressed={overdue} onClick={() => setOverdue(!overdue)}>
      {overdue ? "Show all loans" : "Show overdue only"}
    </button>
    <Feedback state={state} />
    {loans?.length === 0 && <p>No matching loans.</p>}
    <ul className="desk-list">{loans?.map(loan => (
      <li key={loan.id}>
        <div><strong>{loan.title}</strong><p>{loan.name} · {loan.email}</p>
          Due <time className={loan.dueDate < today ? "late" : ""}>{loan.dueDate}</time></div>
      </li>
    ))}</ul>
  </>;
}
