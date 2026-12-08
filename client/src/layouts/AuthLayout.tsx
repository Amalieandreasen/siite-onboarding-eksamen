import { Outlet } from "react-router";
import logo from "../assets/siite-logo.svg";
import clouds from "../assets/login-clouds.webp";

export default function AuthLayout() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-linear-to-b from-primary-100 to-primary-700">
      <img
        src={clouds}
        alt=""
        className="pointer-events-none absolute bottom-0 left-1/2 w-[150%] max-w-none -translate-x-1/2"
      />
      <img
        src={logo}
        alt="Siite"
        className="absolute left-12 top-10 h-12.5 w-auto"
      />
      <main className="relative flex min-h-screen items-center justify-center px-6 py-24">
        <div className="w-full max-w-130 rounded-md bg-neutral-0 p-14 shadow-modal">
          <p className="text-h3 font-bold text-neutral-900">Siite onboarding</p>
          <div className="mt-10">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
