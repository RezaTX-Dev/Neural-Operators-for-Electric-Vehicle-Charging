import { createRoot } from "react-dom/client";
import { Router } from "wouter";
import App from "./App";
import "./index.css";

const root = document.getElementById("root");
if (!root) throw new Error("Website root element is missing");
createRoot(root).render(
  <Router base={import.meta.env.BASE_URL}>
    <App />
  </Router>
);
