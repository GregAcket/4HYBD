import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import * as signalR from "@microsoft/signalr";
import ApiService from "@/services/api/ApiService";
import { API_BASE_URL } from "@/services/api/axiosInstance";
import useAuthStore from "@/store/useAuthStore";

const HUB_URL = `${API_BASE_URL}/hubs/chat`;

const SignalRContext = createContext<signalR.HubConnection | null>(null);

export const SignalRProvider = ({ children }: { children: ReactNode }) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [connection, setConnection] = useState<signalR.HubConnection | null>(
    null,
  );

  useEffect(() => {
    if (!isAuthenticated) return;

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL, {
        accessTokenFactory: () => ApiService.getToken() ?? "",
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    connection
      .start()
      .catch((err) => console.error("SignalR connection error:", err));
    setConnection(connection);

    return () => {
      connection.stop();
      setConnection(null);
    };
  }, [isAuthenticated]);

  return (
    <SignalRContext.Provider value={connection}>
      {children}
    </SignalRContext.Provider>
  );
};

//eslint-disable-next-line react-refresh/only-export-components
export const useSignalRConnection = () => useContext(SignalRContext);
