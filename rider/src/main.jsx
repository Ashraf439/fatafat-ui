import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Self-hosted font: no render-blocking request to Google Fonts before text can paint.
import "@fontsource-variable/plus-jakarta-sans";
import "./index.css";
import App from "./App";
import { registerServiceWorker } from "./pwa/registerServiceWorker";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

registerServiceWorker();
