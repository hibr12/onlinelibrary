import Reports from "./Reports";
import Queue from "./Queue";
import Inventory from "./Inventory";
import CatalogEditor from "./CatalogEditor";
import Circulation from "./Circulation";
import Members from "./Members";
import { Link, useParams } from "react-router-dom";
import { useResource } from "../../useResource";
import Feedback from "../Feedback";
import NotFound from "../pages/NotFound";

function Summary() {
  const state = useResource("staff/summary");
  return <>
    <Feedback state={state} />
    {state.data && <dl className="metrics">
      {Object.entries({ members: "Members", books: "Titles", active: "Active loans", overdue: "Overdue" })
        .map(([key, label]) => <div key={key}><dt>{label}</dt><dd>{state.data[key]}</dd></div>)}
    </dl>}
  </>;
}

const sections = {
  loans: ["Circulation", Circulation],
  members: ["Members", Members],
  summary: ["Overview", Summary],
  catalog: ["Manage titles", CatalogEditor],
  inventory: ["Inventory", Inventory],
  queue: ["Queue", Queue],
  reports: ["Reports", Reports],
};

export default function Staff({ account }) {
  const { page = "summary" } = useParams();
  if (account.role !== "librarian") return <p role="alert">Librarian access required.</p>;
  if (!Object.hasOwn(sections, page)) return <NotFound />;
  const Panel = sections[page][1];
  return <section className="workflow desk">
    <h1>Library desk</h1>
    <nav className="nav" aria-label="Library desk">
      {Object.entries(sections).map(([key, [label]]) =>
        <Link key={key} className={page === key ? "active" : ""} to={"/staff/" + key}>{label}</Link>)}
    </nav>
    <Panel />
  </section>;
}
