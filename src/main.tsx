import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Supprimer les warnings recharts defaultProps pour nettoyer la console
const originalWarn = console.warn;
console.warn = (...args) => {
  const message = args[0];
  if (
    typeof message === "string" &&
    message.includes(
      "Support for defaultProps will be removed from function components",
    ) &&
    (message.includes("XAxis") || message.includes("YAxis"))
  ) {
    return; // Ignorer ces warnings spécifiques de recharts
  }
  originalWarn.apply(console, args);
};

createRoot(document.getElementById("root")!).render(<App />);
