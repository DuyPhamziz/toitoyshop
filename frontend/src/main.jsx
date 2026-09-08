import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { AppProvider } from "./app/providers/AppContext";
import { initWebVitals } from "./monitoring/webVitals";
import "./index.css";

// Initialize Web Vitals monitoring early
initWebVitals({
  // Note: Only report metrics if backend endpoint is configured
  endpoint: import.meta.env.VITE_METRICS_ENDPOINT,
  projectId: "toytoishop",
  debug: import.meta.env.VITE_WEB_VITALS_DEBUG === "true",
});

// Global error handler for unhandled promise rejections
window.addEventListener("unhandledrejection", (event) => {
  console.error("Unhandled promise rejection:", event.reason);
  // Note: Send to error tracking service (Sentry, etc.)
});

// Global error handler for runtime errors
window.addEventListener("error", (event) => {
  console.error("Runtime error:", event.error);
  // Note: Send to error tracking service (Sentry, etc.)
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </React.StrictMode>
);
