import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { initTheme } from "./lib/theme";
import { initOneSignal } from "./services/oneSignalService";

initTheme();

// Initialize OneSignal
initOneSignal();

// OneSignal manages its own service worker registration via index.html.
// Registering another SW here can take over the scope and break OneSignal.

createRoot(document.getElementById("root")!).render(<App />);
