import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function FullScreenSpinner() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <span className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  );
}

/** Only signed-in admins get through; everyone else is sent to /login. */
export const ProtectedRoute = () => {
  const { account, initializing } = useAuth();

  if (initializing) return <FullScreenSpinner />;
  if (!account) return <Navigate to="/login" replace />;
  return <Outlet />;
};

/** Pages like /login that a signed-in admin should skip straight past. */
export const PublicOnlyRoute = () => {
  const { account, initializing } = useAuth();

  if (initializing) return <FullScreenSpinner />;
  if (account) return <Navigate to="/admin-dashboard" replace />;
  return <Outlet />;
};