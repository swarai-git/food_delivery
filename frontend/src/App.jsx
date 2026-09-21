// src/App.jsx
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import AppRoutes from "./routes/AppRoutes";
import AuthInitializer from "./components/layout/AuthInitializer";
import SocketInitializer from "./components/layout/SocketInitializer";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
});

import useAuthStore from "./store/authStore";

const AppContent = () => {
  const isInitialized = useAuthStore((state) => state.isInitialized);

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <>
      <SocketInitializer />
      <AppRoutes />
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <AuthInitializer />
      <AppContent />
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: "#1f2937",
            color: "#f9fafb",
            fontFamily: "Inter, sans-serif",
            fontSize: "14px",
            fontWeight: "500",
            borderRadius: "12px",
            padding: "12px 16px",
          },
          success: { iconTheme: { primary: "#10b981", secondary: "#f9fafb" } },
          error:   { iconTheme: { primary: "#E8334A", secondary: "#f9fafb" } },
        }}
      />
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;