import { Navigate, Outlet, useLocation } from "react-router-dom";

export default function PrivateRoute({ account }) {
  const location = useLocation();
  if (account === undefined) return <p role="status">Checking your session…</p>;
  if (!account) return <Navigate to="/login" state={{ next: location.pathname + location.search }} replace />;
  return <Outlet />;
}
