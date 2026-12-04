import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Pages from "./Pages";
import { isAuthenticated } from "./Utils/auth";
import { UnsavedChangesProvider } from "./Context/UnsavedChangesContext";

function RouteTitleManager() {
  const location = useLocation();

  useEffect(() => {
    const matched = Pages.find((page) => page.path === location.pathname);
    document.title = matched?.title
      ? `${matched.title} | PresenSys`
      : "PresenSys";
  }, [location.pathname]);

  return null;
}

function ProtectedRoute({ children }) {
  if (!isAuthenticated()) {
    return <Navigate to="/" replace />;
  }
  return children;
}

function App() {
  return (
    <UnsavedChangesProvider>
      <BrowserRouter>
        <RouteTitleManager />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              borderRadius: "0.5rem",
              fontSize: "0.9rem",
            },
          }}
        />
        <Routes>
          {Pages.map((page) => (
            <Route
              key={page.path}
              path={page.path}
              element={
                page.isPrivate ? (
                  <ProtectedRoute>{page.component}</ProtectedRoute>
                ) : (
                  page.component
                )
              }
            />
          ))}
        </Routes>
      </BrowserRouter>
    </UnsavedChangesProvider>
  );
}

export default App;
