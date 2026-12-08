import { Navigate } from "react-router";
import { useMeQuery } from "../../api/queries/auth/useMeQuery";
import MyPlanPage from "../../pages/employee/MyPlanPage";

export default function HomeRedirect() {
  const { data: user } = useMeQuery();
  if (user?.role === "admin") return <Navigate to="/employees" replace />;
  return <MyPlanPage />;
}
