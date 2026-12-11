import { Link } from "react-router-dom";
import { FiBookOpen } from "react-icons/fi";

export default function Brand() {
  return <Link className="brand" to="/"><span className="brand-mark"><FiBookOpen aria-hidden="true" /></span> Hibr Library</Link>;
}
