import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { initTheme } from "./lib/theme";
import { initOneSignal } from "./services/oneSignalService";

initTheme();

// Initialize OneSignal
initOneSignal();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => console.log("✅ Service Worker registered", reg.scope))
      .catch((error) => console.error("❌ SW registration failed:", error));
  });
}

createRoot(document.getElementById("root")!).render(<App />);
