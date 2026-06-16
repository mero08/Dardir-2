import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const profile = await login(username, password);
      if (profile.role === "OWNER") navigate("/admin");
      else if (profile.role === "STAFF") navigate("/staff");
      else navigate("/vip");
    } catch (err: any) {
      // قمنا بتحسين التقاط الخطأ ليعرض السبب الحقيقي بدلاً من الاقتصار على جملة روتينية موحدة
      setError(err?.response?.data?.message || err?.message || "Unable to login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-bg flex min-h-screen w-full items-center justify-center p-4">
      <div className="login-card w-full max-w-md">
        <h1 className="text-3xl font-semibold text-slate-100">
          Welcome to Dardir VIP
        </h1>
        <p className="mt-2 text-slate-400">
          Access your pharmacy dashboard securely.
        </p>
        {error && (
          <div className="mt-4 rounded-2xl bg-rose-950/50 px-4 py-3 text-sm text-rose-400">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-slate-300">
              Username
            </span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-2 w-full rounded-3xl px-4 py-3"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-300">
              Password
            </span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full rounded-3xl px-4 py-3"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-3xl bg-blue-600 px-4 py-3 text-white transition hover:bg-blue-700 disabled:opacity-50 font-medium shadow-md hover:shadow-lg"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;