import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import QuickCallButton from "./QuickCallButton";

const Layout = ({ children }: { children: ReactNode }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-50">
      <header className="border-b border-slate-700 bg-slate-950/90 backdrop-blur sticky top-0 z-20">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div>
            <p className="font-semibold text-primary text-2xl">Dardir Pharmacy</p>
            <p className="text-sm text-slate-400">
              VIP platform
            </p>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-400 hidden sm:inline">
                  {user.fullName}
                </span>
                <button
                  onClick={logout}
                  className="rounded-md bg-primary px-3 py-2 text-sm text-white hover:bg-blue-700"
                >
                  Logout
                </button>
              </div>
            ) : location.pathname !== "/login" ? (
              <Link
                to="/login"
                className="rounded-md bg-primary px-3 py-2 text-sm text-white hover:bg-blue-700"
              >
                Login
              </Link>
            ) : null}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {user && location.pathname !== "/login" && (
          <nav className="mb-6 grid gap-3 rounded-2xl border border-slate-700 bg-slate-900/80 p-4 shadow-sm sm:grid-cols-3">
            <Link
              to={
                user.role === "OWNER"
                  ? "/admin"
                  : user.role === "STAFF"
                    ? "/staff"
                    : "/vip"
              }
              className="rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white shadow-sm"
            >
              Dashboard
            </Link>
            {user.role === "VIP_CLIENT" && (
              <Link
                to="/vip"
                className="rounded-xl bg-slate-800 px-4 py-3 text-sm text-slate-100"
              >
                VIP Portal
              </Link>
            )}
            {(user.role === "OWNER" || user.role === "STAFF") && (
              <Link
                to="/staff"
                className="rounded-xl bg-slate-800 px-4 py-3 text-sm text-slate-100"
              >
                Order Queue
              </Link>
            )}
          </nav>
        )}
        {children}
      </main>
      <QuickCallButton />
    </div>
  );
};

export default Layout;
