import { Navigate, RouterProvider, createBrowserRouter } from "react-router-dom";
import { ProtectedRoute, PublicOnlyRoute } from "./ProtectedRoute";

// Each screen is its own chunk, loaded when first visited.
const page = (load) => () => load().then((m) => ({ Component: m.default }));

const router = createBrowserRouter([
  {
    path: "/",
    element: <ProtectedRoute />,
    children: [
      { index: true, element: <Navigate to="/admin-dashboard" replace /> },
      { path: "admin-dashboard", lazy: page(() => import("../pages/Dashboard")) },
      { path: "profile", lazy: page(() => import("../pages/Profile")) },
    ],
  },
  {
    element: <PublicOnlyRoute />,
    children: [{ path: "/login", lazy: page(() => import("../pages/Login")) }],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);

const Routes = () => <RouterProvider router={router} />;

export default Routes;