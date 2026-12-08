import { Outlet } from "react-router";
import { useMeQuery } from "./api/queries/auth/useMeQuery";
import Header from "./components/layout/Header";
import Sidebar from "./components/layout/Sidebar";

// Rodkomponenten: den fælles ramme om alle sider. <Outlet /> viser den side, der matcher ruten.
export default function App() {
  const { data: user } = useMeQuery();
  if (!user) return null;

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 text-neutral-900">
      <Header user={user} />
      <div className="flex flex-1">
        <Sidebar role={user.role} />
        <main className="min-w-0 flex-1 px-8 py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
