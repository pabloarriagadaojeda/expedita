import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { ExpeditaProvider } from "./state.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ExpeditaProvider>
      <App />
    </ExpeditaProvider>
  </StrictMode>,
);
