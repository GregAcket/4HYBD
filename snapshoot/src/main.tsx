import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import ApiService from "@/services/api/ApiService";
import "./main.css";

await ApiService.init();

const root = createRoot(document.getElementById("root")!);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
