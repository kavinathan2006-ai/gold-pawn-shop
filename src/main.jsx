import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { PawnProvider } from "./context/PawnContext";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <PawnProvider>
      <App />
    </PawnProvider>
  </StrictMode>
);