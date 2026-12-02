import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource-variable/inter/index.css";
import "./index.css";
import App from "./App.tsx";
import { TemaDoSistema } from "./services/TemaDoSistema";

// Aplica logo e cores antes de desenhar a primeira tela.
TemaDoSistema.iniciar();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
