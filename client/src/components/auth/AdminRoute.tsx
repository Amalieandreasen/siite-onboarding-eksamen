import { Navigate, Outlet } from "react-router";
import { useMeQuery } from "../../api/queries/auth/useMeQuery";

// skjuler admin-sider for medarbejdere. Det er kun for brugerfladen:
// den rigtige beskyttelse er requireAdmin på serveren
export default function AdminRoute() {
  const { data: user } = useMeQuery();
  if (user?.role !== "admin") return <Navigate to="/" replace />;
  return <Outlet />;
}
