import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";
import { useAuthStore } from "./stores/authStore";
import { Loader2 } from "lucide-react";

// Layouts
import MainLayout from "./layouts/MainLayout.tsx";
import AuthLayout from "./layouts/AuthLayout.tsx";

// Auth Pages
import Login from "./pages/auth/Login.tsx";
import Register from "./pages/auth/Register.tsx";
import MultiStepRegister from "./pages/auth/MultiStepRegister.tsx";

// Main Pages
import Dashboard from "./pages/Dashboard.tsx";
import Tasks from "./pages/Tasks.tsx";
import Blog from "./pages/Blog.tsx";
import Products from "./pages/Products.tsx";
import Cart from "./pages/Cart.tsx";
import Chat from "./pages/Chat.tsx";
import Events from "./pages/Events.tsx";
import FileManager from "./pages/FileManager.tsx";
import URLShortener from "./pages/URLShortener.tsx";
import NotFound from "./pages/NotFound.tsx";

// Redirect handler for short URLs
const RedirectHandler = () => {
  const [status, setStatus] = useState<"loading" | "error">("loading");

  useEffect(() => {
    const path = window.location.pathname;
    const redirect = async () => {
      try {
        // Call backend to get the original URL and redirect
        const response = await fetch(`http://localhost:5000${path}`, {
          method: "GET",
          redirect: "manual", // Don't follow redirects automatically
        });

        if (response.type === "opaqueredirect" || response.status === 0) {
          // Redirect happened successfully, let browser handle it
          window.location.href = `http://localhost:5000${path}`;
        } else {
          // For non-redirect responses, redirect to backend anyway
          window.location.href = `http://localhost:5000${path}`;
        }
      } catch (error) {
        console.error("Redirect error:", error);
        setStatus("error");
      }
    };

    redirect();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        {status === "loading" ? (
          <>
            <Loader2
              size={48}
              className="animate-spin text-primary-600 mx-auto mb-4"
            />
            <p className="text-gray-600">Redirecting...</p>
          </>
        ) : (
          <>
            <p className="text-red-600 font-bold mb-2">Redirect Failed</p>
            <p className="text-gray-600">
              Unable to redirect to the destination URL
            </p>
          </>
        )}
      </div>
    </div>
  );
};

function App() {
  const { isAuthenticated, checkAuth } = useAuthStore();
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      await checkAuth();
      setIsInitializing(false);
    };

    initAuth();
  }, [checkAuth]);

  // Show loading while checking authentication
  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2
            size={48}
            className="animate-spin text-primary-600 mx-auto mb-4"
          />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Router>
        <Routes>
          {/* Auth Routes */}
          <Route element={<AuthLayout />}>
            <Route
              path="/login"
              element={
                !isAuthenticated ? <Login /> : <Navigate to="/dashboard" />
              }
            />
            <Route
              path="/register"
              element={
                !isAuthenticated ? <Register /> : <Navigate to="/dashboard" />
              }
            />
            <Route
              path="/register-multistep"
              element={
                !isAuthenticated ? (
                  <MultiStepRegister />
                ) : (
                  <Navigate to="/dashboard" />
                )
              }
            />
          </Route>

          {/* Protected Routes */}
          <Route
            element={
              isAuthenticated ? <MainLayout /> : <Navigate to="/login" />
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/products" element={<Products />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/events" element={<Events />} />
            <Route path="/files" element={<FileManager />} />
            <Route path="/urls" element={<URLShortener />} />
          </Route>

          {/* Short URL Redirect Route */}
          <Route path="/s/:shortCode" element={<RedirectHandler />} />

          {/* Default Redirect */}
          <Route
            path="/"
            element={
              <Navigate to={isAuthenticated ? "/dashboard" : "/login"} />
            }
          />

          {/* 404 Not Found - Catch all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>

      <Toaster position="top-right" />
    </>
  );
}

export default App;
