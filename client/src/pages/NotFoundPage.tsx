import { Link } from "react-router-dom";

const NotFoundPage = () => (
  <div className="mx-auto max-w-2xl rounded-3xl bg-[#1e293b] p-10 text-center shadow-lg">
    <h1 className="text-4xl font-semibold text-slate-100">
      Page not found
    </h1>
    <p className="mt-4 text-slate-400">
      The page you are looking for does not exist.
    </p>
    <Link
      to="/login"
      className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-white hover:bg-blue-700"
    >
      Return to Login
    </Link>
  </div>
);

export default NotFoundPage;
