
import { useEffect, useState } from "react";
import { AuthContext } from "./auth-context";
import { authService } from "../services/auth.service";



export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState(null);

  useEffect(() => {
    let active = true;

    const initializeAuth = async () => {
      try {
        const response = await authService.getMe();

        if (active) {
          setUser(response.data);
        }
      } catch (error) {
        if (active) {
          setUser(null);

          if (error.response?.status !== 401) {
            setSessionError(
              "Unable to connect to the server. Please refresh and try again."
            );
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    return () => {
      active = false;
    };
  }, []);

  const login = async (credentials) => {
    const response = await authService.login(credentials);

    setUser(response.data);
    setSessionError(null);

    return response;
  };

  const register = async (data) => {
    return await authService.register(data);
  };

  const logout = async () => {
    const response = await authService.logout();

    setUser(null);

    return response;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        sessionError,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
