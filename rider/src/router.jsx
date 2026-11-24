import { Navigate, Outlet, createBrowserRouter, useLocation } from "react-router-dom";
import { useAuth } from "@/features/auth/AuthProvider";
import { ShiftProvider, useShift } from "@/features/shift/ShiftProvider";
import { AppShell } from "@/components/AppShell";
import { Splash } from "@/components/Splash";
import { LoginPage } from "@/pages/LoginPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { HomePage } from "@/pages/HomePage";
import { DeliveryPage } from "@/pages/DeliveryPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { VerificationPage } from "@/pages/VerificationPage";
import { RouteError } from "@/pages/RouteError";

function RequireRider() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  if (isLoading) return <Splash />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return (
    <ShiftProvider>
      <Outlet />
    </ShiftProvider>
  );
}

/** Riders under review (or rejected) only see their status and profile. */
function RequireApproved() {
  const { profileQuery, approved } = useShift();
  if (profileQuery.isPending) return <Splash />;
  if (profileQuery.isError) return <VerificationPage error={profileQuery.error} />;
  if (!approved) return <VerificationPage />;
  return <AppShell />;
}

function GuestOnly() {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <Splash />;
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <Outlet />;
}

export const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    children: [
      {
        element: <GuestOnly />,
        children: [
          { path: "/login", element: <LoginPage /> },
          { path: "/register", element: <RegisterPage /> },
        ],
      },
      {
        element: <RequireRider />,
        children: [
          {
            element: <RequireApproved />,
            children: [
              { path: "/", element: <HomePage /> },
              { path: "/delivery", element: <DeliveryPage /> },
              { path: "/profile", element: <ProfilePage /> },
            ],
          },
        ],
      },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);
