import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import LoginPage from "./pages/LoginPage";
import VipPortal from "./pages/VipPortal";
import CheckoutPage from "./pages/CheckoutPage";
import AdminDashboard from "./pages/AdminDashboard";
import StaffDashboard from "./pages/StaffDashboard";
import NotFoundPage from "./pages/NotFoundPage";
import Layout from "./components/Layout";

function ProtectedRoute({
  children,
  roles,
}: {
  children: JSX.Element;
  roles: string[];
}) {
  const { user, loading } = useAuth();
  const canAccess = user && roles.includes(user.role);
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f172a] text-slate-50">
        Loading...
      </div>
    );
  }
  if (!canAccess) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

const App = () => {
  return (
    <AuthProvider>
      <CartProvider>
        <Layout>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/vip"
              element={
                <ProtectedRoute roles={["VIP_CLIENT"]}>
                  <VipPortal />
                </ProtectedRoute>
              }
            />
            <Route
              path="/checkout"
              element={
                <ProtectedRoute roles={["VIP_CLIENT"]}>
                  <CheckoutPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={["OWNER"]}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/staff"
              element={
                <ProtectedRoute roles={["OWNER", "STAFF"]}>
                  <StaffDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Layout>
      </CartProvider>
    </AuthProvider>
  );
};

export default App;
