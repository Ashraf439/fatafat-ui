import { createRoot } from "react-dom/client";
import { ToastContainer } from "react-toastify";
import { AuthProvider } from "./context/AuthContext";
import Routes from "./routes";

// Self-hosted font: no render-blocking request to Google Fonts before text can paint.
import "@fontsource-variable/plus-jakarta-sans";
import "./index.css";

createRoot(document.getElementById("root")).render(
    <AuthProvider>
        <Routes />
        {}
        <ToastContainer position="top-right" autoClose={4000} newestOnTop closeOnClick />
    </AuthProvider>
);