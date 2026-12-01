import { createRoot } from "react-dom/client";
import { AuthProvider } from "./context/AuthContext";
import Routes from "./routes/Index";

import "@fontsource-variable/plus-jakarta-sans";
import "./index.css";

createRoot(document.getElementById("root")).render(
    <AuthProvider>
        <Routes />
    </AuthProvider>
);