import React from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import ApiService from "@/services/api/ApiService";
import queryClient from "@/lib/queryClient";
import { SignalRProvider } from "@/hooks/messaging/SignalRProvider";
import "./main.css";

(async () => {
  await ApiService.init();

  const root = createRoot(document.getElementById("root")!);
  root.render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <SignalRProvider>
          <App />
        </SignalRProvider>
      </QueryClientProvider>
    </React.StrictMode>,
  );
})();
