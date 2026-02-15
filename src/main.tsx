import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { initTheme } from "./lib/theme";
import { initOneSignal } from "./services/oneSignalService";
import "./lib/pwa-utils"; // Initialize PWA debug utilities

initTheme();

// Initialize OneSignal
initOneSignal();

// VitePWA handles service worker registration automatically
// The update notification system in useServiceWorker.ts will handle updates

createRoot(document.getElementById("root")!).render(<App />);
