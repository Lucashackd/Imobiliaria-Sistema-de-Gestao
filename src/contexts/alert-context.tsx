/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, type ReactNode } from "react";

interface AlertContextType {
  showAlert: (
    message: string,
    type?: "info" | "success" | "warning" | "error"
  ) => void;
  hideAlert: () => void;
  alert: {
    message: string;
    type: "info" | "success" | "warning" | "error";
    visible: boolean;
  } | null;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export function AlertProvider({ children }: { children: ReactNode }) {
  const [alert, setAlert] = useState<{
    message: string;
    type: "info" | "success" | "warning" | "error";
    visible: boolean;
  } | null>(null);

  const showAlert = (
    message: string,
    type: "info" | "success" | "warning" | "error" = "info"
  ) => {
    setAlert({
      message,
      type,
      visible: true,
    });

    // Auto-hide after 5 seconds for success/info messages
    if (type === "success" || type === "info") {
      setTimeout(() => {
        hideAlert();
      }, 5000);
    }
  };

  const hideAlert = () => {
    setAlert(null);
  };

  const value = {
    showAlert,
    hideAlert,
    alert,
  };

  return (
    <AlertContext.Provider value={value}>{children}</AlertContext.Provider>
  );
}

export function useAlert() {
  const context = useContext(AlertContext);
  if (context === undefined) {
    throw new Error("useAlert deve ser usado dentro de AlertProvider");
  }
  return context;
}
